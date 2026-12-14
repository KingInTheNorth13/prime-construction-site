/* ============================================================
   PRIME CONSTRUCTION — SITE CONFIG
   Everything a non-developer needs to change lives here.
   Values marked PLACEHOLDER must be confirmed with the client.
   ============================================================ */
window.PRIME_CONFIG = {
  business: {
    name: "Prime Construction",
    tradeName: "Prime Interiors",
    tagline: "Construction & Interiors",
    phoneDisplay: "+91 00000 00000",        // PLACEHOLDER
    phoneE164: "+910000000000",             // PLACEHOLDER (used for tel: links)
    whatsapp: "910000000000",               // PLACEHOLDER (country code + number, no +)
    email: "hello@theprimeconstructions.in", // PLACEHOLDER mailbox
    street: "Hosaline Road",
    city: "Hassan",
    state: "Karnataka",
    pincode: "573201",                      // PLACEHOLDER, confirm exact PIN
    geo: { lat: 13.0072, lng: 76.0962 },    // approximate, replace with Google Business Profile pin
    hours: "Mon to Sat, 9:30 AM to 7:00 PM", // PLACEHOLDER
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Prime+Interiors+Hosaline+Road+Hassan",
    reviewUrl: "",   // Google "write a review" link from the Business Profile
    instagram: "",
    facebook: "",
    showPlaceholderTags: true // set false once real details are filled in
  },

  /* Ads & analytics. Leave blank to disable. Nothing loads until an ID is set. */
  tracking: {
    gtmId: "",               // e.g. "GTM-XXXXXXX" (recommended: manage everything in GTM)
    ga4Id: "",               // e.g. "G-XXXXXXXXXX" (only if not using GTM)
    googleAdsId: "",         // e.g. "AW-123456789"
    googleAdsLeadLabel: "",  // conversion label for the lead form
    metaPixelId: ""          // e.g. "123456789012345"
  },

  /* Where leads go. Any endpoint that accepts a JSON POST:
     Google Apps Script web app (writes to a Google Sheet), Formspree, Make/Zapier webhook, or your CRM.
     Leave blank and the form falls back to opening WhatsApp with the enquiry pre-filled. */
  forms: { endpoint: "" },

  /* Budget estimator rates in ₹ per sq.ft. PLACEHOLDERS until Prime confirms their price bands. */
  estimator: {
    rates: {
      construction: { standard: 1850, premium: 2350, luxury: 3100 },
      interiors:    { standard: 950,  premium: 1500, luxury: 2400 },
      renovation:   { standard: 750,  premium: 1150, luxury: 1750 }
    },
    split: {
      construction: [["Structure & civil", .52], ["Finishes & flooring", .22], ["Electrical & plumbing", .16], ["Design & approvals", .10]],
      interiors:    [["Modular kitchen & wardrobes", .42], ["Furniture & panelling", .26], ["Ceiling, lighting & electrical", .20], ["Design & site supervision", .12]],
      renovation:   [["Demolition & civil", .30], ["Finishes & flooring", .34], ["Electrical & plumbing", .24], ["Design & supervision", .12]]
    },
    spread: 0.12
  }
};
