// Public business website layer: homepage sections, cost estimator, enquiries and WhatsApp handoff.
// All company details come from business.js; empty fields are hidden rather than shown as placeholders.
(() => {
const B = window.BUSINESS || {};
const $id = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rm = n => (B.currency || 'RM') + Math.round(n).toLocaleString('en-MY');
const roundTo = (n, step) => Math.round(n / step) * step;
const waLink = text => B.whatsapp ? `https://wa.me/${B.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : '';

// Place the homepage directly after the hero so it shares the welcome screen.
const home = $id('site-home'), hero = document.querySelector('.welcome-hero');
if (hero && home) hero.after(home);
const footer = document.querySelector('.site-footer');
document.body.append(footer);

// Company details.
document.querySelectorAll('[data-biz="name"]').forEach(n => n.textContent = B.name || 'MOCOF');
document.querySelectorAll('[data-biz="tagline"]').forEach(n => n.textContent = [B.tagline, B.region].filter(Boolean).join(' · '));
document.querySelectorAll('[data-biz="legal"]').forEach(n => n.textContent = B.legalName || B.name || '');
$id('year').textContent = new Date().getFullYear();
$id('footer-legal').textContent = [B.ssm && 'SSM ' + B.ssm, B.cidb].filter(Boolean).join(' · ');
$id('footer-areas').textContent = (B.serviceAreas || []).join(', ');
const contacts = [
  B.whatsapp && ['WhatsApp', `<a href="${waLink('Hi, I would like to ask about a renovation.')}" target="_blank" rel="noopener">${esc(B.phone || '+' + B.whatsapp)}</a>`],
  B.phone && ['Phone', `<a href="tel:${esc(B.phone.replace(/[^\d+]/g, ''))}">${esc(B.phone)}</a>`],
  B.email && ['Email', `<a href="mailto:${esc(B.email)}">${esc(B.email)}</a>`],
  B.address && ['Showroom', esc(B.address)],
  B.hours && ['Hours', esc(B.hours)]
].filter(Boolean);
$id('contact-list').innerHTML = contacts.map(([k, v]) => `<li><span>${k}</span>${v}</li>`).join('');
$id('footer-contact').innerHTML = contacts.map(([k, v]) => `<p><span class="fine">${k}</span><br>${v}</p>`).join('');
const socials = Object.entries(B.socials || {}).filter(([, url]) => url);
if (socials.length) $id('footer-contact').insertAdjacentHTML('beforeend', `<p>${socials.map(([n, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(n[0].toUpperCase() + n.slice(1))}</a>`).join(' · ')}</p>`);
if (B.whatsapp) { const f = $id('wa-float'); f.href = waLink('Hi, I would like to ask about a renovation.'); f.hidden = false; }

// Homepage content.
$id('trust-list').innerHTML = (B.promise || []).slice(0, 4).map(([t]) => `<li>${esc(t)}</li>`).join('');
$id('service-grid').innerHTML = (B.services || []).map(([t, d]) => `<article class="info-card"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('');
$id('package-grid').innerHTML = (B.packages || []).map(p => `<article class="package${p.highlight ? ' featured' : ''}">${p.highlight ? '<span class="badge">Most requested</span>' : ''}<h3>${esc(p.name)}</h3><p class="price"><small>from</small> ${rm(p.from)}${p.unit ? ` <small class="unit">${esc(p.unit)}</small>` : ''}</p><p>${esc(p.note)}</p><button data-enquire data-scope="${esc(p.name)}">Get a quote</button></article>`).join('')
  + `<aside class="why"><h3>Every project includes</h3><ul>${(B.promise || []).map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('')}</ul>${B.warrantyMonths ? `<p class="fine">Workmanship warranty: ${B.warrantyMonths} months from handover.</p>` : ''}</aside>`;
$id('process-list').innerHTML = (B.process || []).map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');
$id('faq-list').innerHTML = (B.faq || []).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');

// Featured projects from the existing design collection.
let collection = [];
const cleanTitle = d => d.type === 'completed' ? d.title : d.title.replace(/^.*?[-–]\s*/, '').trim();
fetch('gallery.json').then(r => r.json()).then(rows => {
  collection = rows;
  const featured = [...rows.filter(d => d.type === 'completed').slice(0, 3), ...rows.filter(d => d.type === 'concept').slice(0, 3)];
  $id('project-grid').innerHTML = featured.map(d => `<button class="project-card" data-project="${esc(d.id)}"><img src="${esc(d.images[0]?.preview_url)}" alt="${esc(cleanTitle(d))}" loading="lazy" width="480" height="360"><span><small>${d.type === 'completed' ? 'Completed renovation' : 'Design concept'}</small>${esc(cleanTitle(d))}</span></button>`).join('');
}).catch(() => { $id('our-work').hidden = true; });
$id('project-grid').addEventListener('click', e => {
  const card = e.target.closest('[data-project]'); if (!card) return;
  const d = collection.find(x => x.id === card.dataset.project); if (!d) return;
  $id('project-dialog-title').textContent = cleanTitle(d);
  $id('project-photos').innerHTML = d.images.map((img, i) => `<img src="${esc(img.preview_url)}" alt="${esc(cleanTitle(d))} photo ${i + 1}" loading="lazy">`).join('');
  $id('project-dialog').dataset.design = cleanTitle(d);
  $id('project-dialog').showModal();
});
$id('project-close').onclick = () => $id('project-dialog').close();

// Cost estimator.
const E = B.estimator || {propertyTypes: [], scopes: []};
$id('est-type').innerHTML = E.propertyTypes.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
$id('est-scope').innerHTML = E.scopes.map(([v, l, d], i) => `<label class="scope-option"><input type="radio" name="est-scope" value="${v}"${i === 1 ? ' checked' : ''}><span><strong>${esc(l)}</strong><small>${esc(d)}</small></span></label>`).join('');
let estimate = null;
function calculate() {
  const type = E.propertyTypes.find(t => t.at(0) === $id('est-type').value) || E.propertyTypes[0];
  const scope = E.scopes.find(s => s[0] === document.querySelector('[name="est-scope"]:checked')?.value) || E.scopes[0];
  const size = Math.min(20000, Math.max(0, +$id('est-size').value || 0));
  const kitchens = Math.min(3, Math.max(0, Math.round(+$id('est-kitchen').value || 0)));
  const baths = Math.min(8, Math.max(0, Math.round(+$id('est-bath').value || 0)));
  if (size < 100) { estimate = null; $id('est-result').innerHTML = '<p>Enter an area of at least 100 sq ft.</p>'; return; }
  // A refresh does not include kitchen or bathroom rebuilds; other scopes add them as separate lines.
  const extras = scope[0] === 'refresh' ? [0, 0] : [kitchens * E.kitchen[0] + baths * E.bathroom[0], kitchens * E.kitchen[1] + baths * E.bathroom[1]];
  const low = roundTo(size * scope[3] * type[2] + extras[0], 1000), high = roundTo(size * scope[4] * type[2] + extras[1], 1000);
  estimate = {property_type: type[1], scope: scope[1], size_sqft: size, kitchens, bathrooms: baths, low, high};
  $id('est-result').innerHTML = `<small>Estimated budget</small><strong>${rm(low)} – ${rm(high)}</strong><span>${esc(scope[1])} · ${size.toLocaleString('en-MY')} sq ft · ${esc(type[1])}${scope[0] === 'refresh' ? '' : ` · ${kitchens} kitchen, ${baths} bathroom${baths === 1 ? '' : 's'}`}</span>`;
}
$id('estimator').addEventListener('input', calculate);
$id('estimator').addEventListener('submit', e => e.preventDefault());
calculate();

// Enquiry form: one form, shown on the homepage or in a dialog inside the design studio.
const form = $id('enquiry-form'), dialog = $id('enquiry-dialog');
let attachment = {};
function setAttachment(next) {
  attachment = next || {};
  const parts = [];
  if (attachment.estimate) parts.push(`Budget estimate ${rm(attachment.estimate.low)} – ${rm(attachment.estimate.high)}`);
  if (attachment.design) parts.push(`Design "${attachment.design.project_name}" (${attachment.design.items.length} item${attachment.design.items.length === 1 ? '' : 's'}, ${attachment.design.room.width} × ${attachment.design.room.depth} m)`);
  if (attachment.reference) parts.push(`Design reference: ${attachment.reference}`);
  $id('enquiry-attached').hidden = !parts.length;
  $id('enquiry-attached').textContent = parts.length ? 'Included with your enquiry: ' + parts.join(' · ') : '';
}
const inWelcome = () => document.body.classList.contains('welcome-mode');
function openEnquiry(extra = {}) {
  const done = $id('enquiry-done'); if (!done.hidden) { done.hidden = true; form.reset(); }
  setAttachment(extra);
  if (extra.scope) { const opt = [...form.scope.options].find(o => extra.scope.toLowerCase().includes(o.text.split(' ')[0].toLowerCase())); if (opt) form.scope.value = opt.value; }
  if (inWelcome()) {
    $id('enquiry-slot').append(form);
    if (dialog.open) dialog.close();
    $id('enquire').scrollIntoView({behavior: 'smooth', block: 'start'});
    setTimeout(() => form.name.focus({preventScroll: true}), 500);
  } else {
    $id('enquiry-dialog-slot').append(form);
    dialog.showModal();
    form.name.focus();
  }
}
$id('enquiry-slot').append(form);
$id('enquiry-close').onclick = () => dialog.close();
dialog.addEventListener('close', () => $id('enquiry-slot').append(form));
document.addEventListener('click', e => {
  const trigger = e.target.closest('[data-enquire]'); if (!trigger) return;
  e.preventDefault();
  const pd = $id('project-dialog');
  const reference = pd.open ? pd.dataset.design : undefined;
  if (pd.open) pd.close();
  openEnquiry({scope: trigger.dataset.scope, reference});
});
$id('est-send').onclick = () => { calculate(); if (estimate) { openEnquiry({estimate, scope: estimate.scope}); if (!form.property_type.value) form.property_type.value = estimate.property_type; } };

function designSummary() {
  if (typeof project === 'undefined' || !project.items?.length) return null;
  return {
    project_name: project.name, style: $id('design-style')?.value, palette: $id('palette')?.value,
    room: {width: +project.room.width.toFixed(2), depth: +project.room.depth.toFixed(2), measured: !!project.room.confirmed},
    items: project.items.slice(0, 200).map(i => ({name: i.name, width: i.width, depth: i.depth, model: i.model || i.catalog_id || undefined}))
  };
}
// Customers send their design from the review step.
const quoteBtn = $id('quote');
if (quoteBtn) {
  const send = document.createElement('button'); send.className = 'primary wide'; send.id = 'send-design';
  send.textContent = 'Send my design for a free quotation →';
  quoteBtn.before(send);
  send.onclick = () => { const design = designSummary(); if (!design) return notify('Add at least one item to your design first.'); openEnquiry({design, scope: 'Full renovation'}); };
}

function whatsappText(data, ref) {
  const lines = [`Hi ${B.name || ''}, I would like a renovation quotation.`, ref && `Reference: ${ref}`, `Name: ${data.name}`, `Location: ${data.location}`, `Property: ${data.property_type}`, `Work: ${data.scope}`,
    data.budget && `Budget: ${data.budget}`, data.timeline && `Start: ${data.timeline}`, data.message && `Details: ${data.message}`,
    attachment.estimate && `Estimate: ${rm(attachment.estimate.low)} – ${rm(attachment.estimate.high)} (${attachment.estimate.scope}, ${attachment.estimate.size_sqft} sq ft)`,
    attachment.design && `Design: ${attachment.design.project_name}, ${attachment.design.items.length} items, ${attachment.design.room.width} × ${attachment.design.room.depth} m`,
    attachment.reference && `Design reference: ${attachment.reference}`];
  return lines.filter(Boolean).join('\n');
}
const MY_PHONE = /^(\+?6?0)1\d{8,9}$|^(\+?6?0)[3-9]\d{7,8}$/;
form.addEventListener('submit', async e => {
  e.preventDefault();
  const err = $id('enquiry-error'); err.textContent = '';
  const data = Object.fromEntries(new FormData(form));
  const phone = (data.phone || '').replace(/[\s-]/g, '');
  const problems = [];
  if ((data.name || '').trim().length < 2) problems.push('your name');
  if (!MY_PHONE.test(phone)) problems.push('a Malaysian mobile or landline number');
  if (!data.location?.trim()) problems.push('the property location');
  if (!data.property_type) problems.push('the property type');
  if (!data.scope) problems.push('the work needed');
  if (data.email && !form.email.checkValidity()) problems.push('a valid email or leave it empty');
  if (!form.consent.checked) problems.push('your consent to be contacted');
  if (problems.length) { err.textContent = 'Please add ' + problems.join(', ') + '.'; return; }
  const button = form.querySelector('[type="submit"]'); button.disabled = true; button.textContent = 'Sending…';
  const payload = {...data, phone, consent: true, page: location.pathname, estimate: attachment.estimate, design: attachment.design, reference: attachment.reference};
  let ref = '', saved = false;
  try {
    const res = await fetch('/api/enquiry', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)});
    const body = await res.json().catch(() => ({}));
    if (res.ok) { ref = body.reference; saved = true; }
    else if (res.status === 400) { err.textContent = body.error || 'Please check your details.'; return; }
  } catch { /* Offline or server unavailable: fall back to WhatsApp below. */ }
  finally { button.disabled = false; button.textContent = 'Request free quotation'; }
  const wa = waLink(whatsappText(data, ref));
  if (!saved && !wa) {
    err.textContent = B.phone || B.email ? `We could not send your enquiry. Please contact us directly${B.phone ? ' at ' + B.phone : ''}${B.email ? (B.phone ? ' or ' : ' at ') + B.email : ''}.` : 'We could not send your enquiry right now. Please try again shortly.';
    return;
  }
  const done = $id('enquiry-done');
  done.innerHTML = `<h3>${saved ? 'Thank you, ' + esc(data.name.split(' ')[0]) + '.' : 'One more step'}</h3>`
    + (saved ? `<p>Your enquiry has been received${ref ? ` (reference <strong>${esc(ref)}</strong>)` : ''}. We will contact you within one working day.</p>` : '<p>Please send your enquiry to us on WhatsApp to complete it.</p>')
    + (wa ? `<a class="wa-button" href="${wa}" target="_blank" rel="noopener">${saved ? 'Also message us on WhatsApp' : 'Send on WhatsApp'}</a>` : '');
  done.hidden = false;
  [...form.children].forEach(c => { if (c !== done) c.hidden = true; });
  done.querySelector('h3').setAttribute('tabindex', '-1'); done.querySelector('h3').focus();
  if (window.gtag) gtag('event', 'generate_lead', {currency: 'MYR'});
});
form.addEventListener('reset', () => { [...form.children].forEach(c => { if (c.id !== 'enquiry-done' && c.id !== 'enquiry-attached') c.hidden = false; }); });

// Navigation: from the design studio, section links bring the homepage back.
function goHome(hash) {
  if (!inWelcome()) document.body.classList.add('welcome-mode');
  const t = document.querySelector(hash); if (t) setTimeout(() => t.scrollIntoView({behavior: 'smooth'}), 30);
}
document.querySelectorAll('.site-nav a, .footer-grid a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goHome(a.getAttribute('href')); history.replaceState(null, '', a.getAttribute('href')); }));
const enterStudio = () => $id('begin-design')?.click();
$id('cta-studio').onclick = enterStudio;
$id('projects-studio').onclick = () => { enterStudio(); setTimeout(() => typeof showStep === 'function' && showStep(1), 50); };
if (location.hash && location.hash !== '#' && document.querySelector(location.hash)?.closest('#site-home')) setTimeout(() => document.querySelector(location.hash).scrollIntoView(), 300);

// Structured data for search engines.
const ld = {'@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: B.legalName || B.name, description: 'Interior design and renovation for homes and offices in ' + (B.region || 'Malaysia') + '.',
  url: B.website, image: (B.website || '') + '/mocof-living-room.png', priceRange: 'RM', currenciesAccepted: 'MYR',
  areaServed: (B.serviceAreas || []).map(name => ({'@type': 'City', name})),
  telephone: B.phone || undefined, email: B.email || undefined,
  address: B.address ? {'@type': 'PostalAddress', streetAddress: B.address, addressCountry: 'MY'} : {'@type': 'PostalAddress', addressRegion: 'Kuala Lumpur', addressCountry: 'MY'},
  sameAs: socials.map(([, u]) => u)};
const faqLd = {'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: (B.faq || []).map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: a}}))};
for (const obj of [ld, faqLd]) { const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(obj); document.head.append(s); }
})();
