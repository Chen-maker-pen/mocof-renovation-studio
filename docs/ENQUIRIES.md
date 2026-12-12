# Receiving customer enquiries

The website's quotation form sends enquiries two ways:

1. **WhatsApp.** After submitting, the customer gets a button that opens WhatsApp with their details prefilled. Set your business number in `static/business.js` (`whatsapp: '60123456789'`). A floating WhatsApp button also appears on every page once the number is set.
2. **Webhook (recommended).** The server posts each enquiry as JSON to a URL you choose, so every lead is recorded even if the customer never presses Send in WhatsApp.

On Vercel there is no permanent database, so **without a webhook the form cannot save enquiries** and customers are sent to WhatsApp instead. Running locally (`python3 server.py`), enquiries are also stored in the `enquiries` table of `studio.sqlite3`.

## Option A: Google Sheet + email alert (free, about 10 minutes)

1. Create a Google Sheet named "Website enquiries". In row 1 add the headers:
   `Received, Reference, Name, Phone, Email, Location, Property, Work, Budget, Start, Estimate, Design, Details`
2. In the sheet, open **Extensions → Apps Script**, replace the code with the script below, and set `SECRET` and `NOTIFY` (the email that should get alerts).
3. **Deploy → New deployment → Web app**. Execute as: *Me*. Who has access: *Anyone*. Copy the web app URL.
4. In Vercel, open the project → **Settings → Environment Variables** and add:
   - `LEAD_WEBHOOK_URL` = the web app URL
   - `LEAD_WEBHOOK_SECRET` = the same value as `SECRET`
5. Redeploy. Check `https://<your-site>/api/health` shows `"enquiries": "webhook"`, then send a test enquiry.

```javascript
const SECRET = 'change-me-to-a-long-random-string';
const NOTIFY = 'you@yourcompany.com.my';

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput('forbidden');
  const est = d.estimate ? `RM${d.estimate.low} – RM${d.estimate.high} (${d.estimate.scope}, ${d.estimate.size_sqft} sq ft)` : '';
  const design = d.design ? `${d.design.project_name} · ${d.design.items.length} items` : '';
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
    d.received_at, d.reference, d.name, "'" + d.phone, d.email, d.location, d.property_type, d.scope,
    d.budget, d.timeline, est, design, d.message
  ]);
  MailApp.sendEmail(NOTIFY, `New enquiry ${d.reference}: ${d.name} (${d.location})`,
    d.text + `\n\nWhatsApp: https://wa.me/${d.phone.replace(/\D/g, '')}`);
  return ContentService.createTextOutput('ok');
}
```

## Option B: Any automation service

Make, Zapier, n8n, Slack and Discord incoming webhooks all accept the same JSON. Each enquiry includes:

| Field | Example |
| --- | --- |
| `reference` | `ENQ-261212-4F2A` |
| `received_at` | `2026-12-12T10:45:08+08:00` (Malaysia time) |
| `name`, `phone`, `email` | `+60123456789` (phone normalised) |
| `location`, `property_type`, `scope`, `budget`, `timeline`, `message` | free text and chosen options |
| `estimate` | budget range from the cost estimator, if sent |
| `design` | room size and item list from the design studio, if sent |
| `reference_design` | a project from the gallery the customer liked |
| `text` | a ready-to-read plain-text summary |
| `secret` | your `LEAD_WEBHOOK_SECRET`, also sent as the `X-Lead-Secret` header |

## Spam protection

The form has a hidden honeypot field, server-side validation of Malaysian phone numbers and every field, a 100 KB size limit, a same-origin check and a limit of 5 enquiries per IP address per 10 minutes.
