"""Customer enquiry (lead) handling: validation, spam protection and delivery.

Delivery options, configured with environment variables:
  LEAD_WEBHOOK_URL     POST each enquiry as JSON to this URL (Google Apps Script, Make, Zapier, Slack...).
  LEAD_WEBHOOK_SECRET  Optional shared secret, sent as the X-Lead-Secret header and as "secret" in the body.
Locally, enquiries are also stored in the SQLite database. On Vercel the database lives in /tmp and is
discarded, so a webhook is required there; without one the API answers 503 and the website falls
back to WhatsApp.
"""
import json
import os
import re
import secrets
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

MYT = timezone(timedelta(hours=8))
PROPERTY_TYPES = {'Condominium / apartment', 'Terrace / townhouse', 'Semi-D / bungalow', 'Office / shop'}
SCOPES = {'Full renovation', 'Kitchen', 'Bathroom', 'Built-in carpentry', 'Electrical / plumbing',
          'Office / retail fit-out', 'Other'}
BUDGETS = {'', 'Below RM30k', 'RM30k – RM60k', 'RM60k – RM100k', 'RM100k – RM200k', 'Above RM200k'}
TIMELINES = {'', 'Within 1 month', '1–3 months', '3–6 months', 'Keys not collected yet'}
PHONE = re.compile(r'^(\+?6?0)(1\d{8,9}|[3-9]\d{7,8})$')
EMAIL = re.compile(r'^[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}$')
LIMIT, WINDOW = 5, 600  # enquiries per IP address per 10 minutes
_recent = {}
_lock = threading.Lock()


class EnquiryError(ValueError):
    """Invalid input that the customer can correct (HTTP 400)."""


class DeliveryUnavailable(RuntimeError):
    """No durable place to deliver enquiries (HTTP 503)."""


def _text(data, key, limit, required=False):
    value = data.get(key, '')
    if not isinstance(value, str):
        raise EnquiryError(f'Invalid {key}.')
    value = ' '.join(value.split()) if key != 'message' else value.strip()
    if required and not value:
        raise EnquiryError(f'Please provide {key.replace("_", " ")}.')
    if len(value) > limit:
        raise EnquiryError(f'{key.replace("_", " ").capitalize()} is too long.')
    return value


def _choice(data, key, allowed, required=False):
    value = _text(data, key, 60, required)
    if value not in allowed:
        raise EnquiryError(f'Please choose a valid {key.replace("_", " ")}.')
    return value


def clean(data):
    """Validate and normalise an enquiry. Returns the cleaned record or raises EnquiryError."""
    if not isinstance(data, dict):
        raise EnquiryError('Invalid enquiry.')
    if data.get('company_website'):
        raise EnquiryError('Invalid enquiry.')  # Honeypot field filled in: almost certainly a bot.
    if data.get('consent') is not True:
        raise EnquiryError('Please agree to be contacted about your enquiry.')
    name = _text(data, 'name', 80, True)
    if len(name) < 2:
        raise EnquiryError('Please provide your name.')
    phone = re.sub(r'[\s\-()]', '', _text(data, 'phone', 20, True))
    if not PHONE.match(phone):
        raise EnquiryError('Please provide a valid Malaysian phone number.')
    if not phone.startswith('+'):
        phone = '+6' + phone[phone.index('0'):] if not phone.startswith('6') else '+' + phone
    email = _text(data, 'email', 120)
    if email and not EMAIL.match(email):
        raise EnquiryError('Please provide a valid email address or leave it empty.')
    record = {
        'name': name, 'phone': phone, 'email': email,
        'location': _text(data, 'location', 80, True),
        'property_type': _choice(data, 'property_type', PROPERTY_TYPES, True),
        'scope': _choice(data, 'scope', SCOPES, True),
        'budget': _choice(data, 'budget', BUDGETS),
        'timeline': _choice(data, 'timeline', TIMELINES),
        'message': _text(data, 'message', 2000),
        'reference_design': _text(data, 'reference', 120),
    }
    estimate = data.get('estimate')
    if isinstance(estimate, dict):
        try:
            record['estimate'] = {k: estimate[k] for k in ('property_type', 'scope', 'size_sqft', 'kitchens', 'bathrooms', 'low', 'high')}
            if not all(isinstance(record['estimate'][k], (int, float)) for k in ('size_sqft', 'low', 'high')):
                raise KeyError
        except KeyError:
            raise EnquiryError('Invalid estimate.') from None
    design = data.get('design')
    if isinstance(design, dict):
        items = design.get('items') if isinstance(design.get('items'), list) else []
        record['design'] = {
            'project_name': str(design.get('project_name', ''))[:120],
            'style': str(design.get('style', ''))[:40], 'palette': str(design.get('palette', ''))[:40],
            'room': design.get('room') if isinstance(design.get('room'), dict) else {},
            'items': [{k: i.get(k) for k in ('name', 'width', 'depth', 'model')} for i in items[:200] if isinstance(i, dict)],
        }
    if len(json.dumps(record, ensure_ascii=False)) > 60_000:
        raise EnquiryError('Enquiry is too large.')
    return record


def rate_limited(ip, now=None):
    now = now or time.time()
    with _lock:
        hits = [t for t in _recent.get(ip, []) if now - t < WINDOW]
        if len(hits) >= LIMIT:
            _recent[ip] = hits
            return True
        hits.append(now)
        _recent[ip] = hits
        if len(_recent) > 10_000:
            _recent.clear()
        return False


def reference_number(now=None):
    now = now or datetime.now(MYT)
    return f'ENQ-{now:%y%m%d}-{secrets.token_hex(2).upper()}'


def summary(record):
    """Plain-text summary for email or chat notifications."""
    lines = [f'New enquiry {record["reference"]}', f'{record["name"]} · {record["phone"]}' + (f' · {record["email"]}' if record['email'] else ''),
             f'{record["property_type"]} in {record["location"]}', f'Work: {record["scope"]}']
    if record['budget']:
        lines.append(f'Budget: {record["budget"]}')
    if record['timeline']:
        lines.append(f'Start: {record["timeline"]}')
    if record.get('estimate'):
        e = record['estimate']
        lines.append(f'Estimate: RM{e["low"]:,} – RM{e["high"]:,} ({e["scope"]}, {e["size_sqft"]} sq ft)')
    if record.get('design'):
        d = record['design']
        lines.append(f'Design: {d["project_name"]} · {len(d["items"])} items')
    if record['reference_design']:
        lines.append(f'Liked design: {record["reference_design"]}')
    if record['message']:
        lines.append(f'Details: {record["message"]}')
    return '\n'.join(lines)


def deliver(record, store=None):
    """Send to the webhook and/or local store. Raises DeliveryUnavailable when nothing durable accepted it."""
    url = os.environ.get('LEAD_WEBHOOK_URL', '').strip()
    delivered = False
    if url:
        body = dict(record, text=summary(record))
        secret = os.environ.get('LEAD_WEBHOOK_SECRET', '')
        headers = {'Content-Type': 'application/json', 'User-Agent': 'renovation-studio-enquiries'}
        if secret:
            headers['X-Lead-Secret'] = secret
            body['secret'] = secret
        request = urllib.request.Request(url, json.dumps(body, ensure_ascii=False).encode(), headers, method='POST')
        try:
            with urllib.request.urlopen(request, timeout=10) as response:
                delivered = 200 <= response.status < 400
        except (urllib.error.URLError, TimeoutError, OSError):
            delivered = False
    if store and not os.environ.get('VERCEL'):
        store(record)
        delivered = True
    if not delivered:
        raise DeliveryUnavailable('Online enquiries are temporarily unavailable.')
    return record


def submit(data, ip='unknown', store=None):
    record = clean(data)
    if rate_limited(ip):
        raise EnquiryError('Too many enquiries from this connection. Please try again later or contact us on WhatsApp.')
    record['reference'] = reference_number()
    record['received_at'] = datetime.now(MYT).isoformat(timespec='seconds')
    record['source'] = 'website'
    return deliver(record, store)
