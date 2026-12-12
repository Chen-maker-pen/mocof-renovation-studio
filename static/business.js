// Business settings for the public website. Edit this one file to change company details,
// packages, estimator rates and FAQ. Empty contact fields are hidden on the site, so the page
// never shows a placeholder phone number or address to customers.
window.BUSINESS = {
  name: 'MOCOF',
  legalName: '',            // e.g. 'MOCOF Interior Sdn. Bhd.'
  ssm: '',                  // SSM registration number, e.g. '202301012345 (1234567-X)'
  cidb: '',                 // CIDB grade/registration, e.g. 'CIDB G4'
  tagline: 'Interior design & renovation',
  region: 'Kuala Lumpur & Klang Valley',
  // Digits only, with country code and no '+', e.g. '60123456789'. Leave empty to hide WhatsApp buttons.
  whatsapp: '',
  phone: '',                // Display format, e.g. '+60 12-345 6789'
  email: '',                // e.g. 'hello@yourcompany.com.my'
  address: '',              // Showroom or office address
  hours: 'Mon–Sat, 9:30am–6:30pm',
  website: 'https://mocof-renovation-studio.vercel.app',
  socials: {facebook: '', instagram: '', xiaohongshu: '', tiktok: ''},
  serviceAreas: ['Kuala Lumpur', 'Petaling Jaya', 'Subang Jaya', 'Shah Alam', 'Cheras', 'Puchong', 'Cyberjaya & Putrajaya', 'Klang'],
  warrantyMonths: 12,
  currency: 'RM',

  promise: [
    ['Free site measurement', 'We measure on site within our service area before any final quotation, so prices are based on your real space.'],
    ['3D design before work starts', 'See your layout, cabinetry and finishes in 2D and 3D, and approve them before anything is built.'],
    ['Itemised quotation in RM', 'Every line is listed by item, material and quantity. No lump sums and no surprise add-ons.'],
    ['Permits and approvals handled', 'We prepare the drawings and paperwork for your management office (MC/JMB) and local council where needed.'],
    ['Milestone payments', 'You pay in stages tied to completed work, as set out in your written quotation and contract.'],
    ['Workmanship warranty', 'Our workmanship is covered after handover, with a named contact for any defects.']
  ],

  services: [
    ['Full home renovation', 'Condominiums, apartments and landed homes, from hacking and wet works to handover-ready interiors.'],
    ['Kitchen design & cabinetry', 'Built-in kitchen cabinets, quartz or sintered stone tops, appliances and lighting planned around how you cook.'],
    ['Bathroom upgrade', 'Waterproofing, tiling, sanitary ware, vanity and glass shower screens with a proper water test.'],
    ['Built-in carpentry', 'Wardrobes, TV feature walls, shoe cabinets, study and storage made to measure.'],
    ['Electrical, plumbing & lighting', 'Rewiring, additional points, ceiling and cove lighting by qualified tradespeople.'],
    ['Office & retail fit-out', 'Offices, showrooms and shops designed for your brand and completed to your opening date.']
  ],

  // Indicative starting prices shown on the homepage. Final prices come from the site quotation.
  packages: [
    {name: 'Kitchen makeover', from: 18000, unit: '', note: 'Top & bottom cabinets up to 10 ft, solid surface top, sink & hob installation', highlight: false},
    {name: 'Bathroom upgrade', from: 9000, unit: 'per bathroom', note: 'Hacking, waterproofing, floor & wall tiles, sanitary ware installation', highlight: false},
    {name: 'Condo interior', from: 45000, unit: '', note: 'Kitchen, wardrobes, TV feature wall, lighting and painting for a 2–3 bedroom unit', highlight: true},
    {name: 'Landed home renovation', from: 95000, unit: '', note: 'Full renovation for terrace and semi-D homes, including wet works and rewiring', highlight: false}
  ],

  process: [
    ['Consultation', 'Tell us about your home, budget and timeline by WhatsApp, phone or the form below.'],
    ['Site measurement', 'We visit, measure and check the existing conditions, wiring and plumbing.'],
    ['Design & 3D', 'You review the layout and 3D design, choose materials and finishes, and request changes.'],
    ['Quotation & contract', 'You receive an itemised RM quotation, schedule and payment milestones in writing.'],
    ['Build', 'Our team manages trades and site protection, with regular photo updates in your project group.'],
    ['Handover & warranty', 'Joint inspection, defect touch-ups, cleaning and handover of your warranty.']
  ],

  // Cost estimator. Rates are RM per square foot of the area being renovated.
  estimator: {
    propertyTypes: [
      ['condo', 'Condominium / apartment', 1],
      ['terrace', 'Terrace / townhouse', 1.08],
      ['semid', 'Semi-D / bungalow', 1.2],
      ['commercial', 'Office / shop', 1.05]
    ],
    scopes: [
      ['refresh', 'Refresh', 'Painting, lighting, flooring overlay and minor carpentry', 25, 50],
      ['standard', 'Standard', 'Wardrobes, feature walls, ceiling, lighting and painting', 55, 100],
      ['full', 'Full renovation', 'Hacking, wet works, rewiring, plumbing, full carpentry and finishes', 90, 160]
    ],
    kitchen: [12000, 30000],   // per kitchen rebuilt (cabinets, top, wet works)
    bathroom: [6000, 15000]   // per bathroom rebuilt
  },

  faq: [
    ['How much does a renovation cost in Malaysia?', 'It depends on scope, size and materials. As a guide, a refresh starts around RM25–50 per sq ft, an interior with built-in carpentry around RM55–100 per sq ft, and a full renovation with wet works around RM90–160 per sq ft, plus each kitchen and bathroom rebuilt. Use the estimator above for a range, then we confirm the price after site measurement.'],
    ['Do you charge for site measurement and design?', 'Site measurement within our service area is free. Detailed design and 3D work are explained in your proposal before you commit.'],
    ['How long will my renovation take?', 'A kitchen or bathroom usually takes 2–4 weeks. A condo interior takes about 6–10 weeks and a landed home renovation 3–5 months, depending on approvals and scope.'],
    ['Do I need approval from management or the council?', 'Most condominiums require written approval from the management office (MC/JMB) and a renovation deposit. Structural changes, extensions and some façade work need local council approval. We prepare the drawings and help you apply.'],
    ['How do payments work?', 'Payments are made in stages linked to completed work. The exact schedule is written in your quotation and contract before work starts.'],
    ['Is there a warranty?', 'Yes. Workmanship is covered after handover. Appliances and fittings also carry their manufacturers\' warranties.'],
    ['Can I plan my own layout first?', 'Yes. Use the free design studio to sketch your floor plan and furniture in 2D and 3D, then send it to us with your enquiry.']
  ]
};
