// src/lib/rag/knowledge-store.ts
// ─────────────────────────────────────────────────────────────
// Static agency knowledge base for RAG retrieval.
// Each document is a self-contained knowledge chunk that can be
// matched via keyword search or semantic (embedding) similarity.
// ─────────────────────────────────────────────────────────────

export type KnowledgeDocument = {
  id: string;
  category: string;
  title: string;
  content: string;
};

export const AGENCY_KNOWLEDGE_DOCUMENTS: KnowledgeDocument[] = [
  // ══════════════════════════════════════════════════════════
  //  BOOKING POLICIES
  // ══════════════════════════════════════════════════════════
  {
    id: "policy-deposit",
    category: "Booking Policies",
    title: "Deposit & Payment Schedule",
    content:
      "A 50% deposit is required upon booking confirmation. The remaining balance is due 48 hours before the event call-time. " +
      "Failure to settle the balance on time may result in the booking being released.",
  },
  {
    id: "policy-lead-time",
    category: "Booking Policies",
    title: "Minimum Booking Lead Time",
    content:
      "Minimum booking lead time is 72 hours (3 days) for regular talents. " +
      "Premium and high-demand talents require at least 1 week (7 days) advance booking. " +
      "Rush bookings may be accommodated on a case-by-case basis with a 15% rush fee.",
  },
  {
    id: "policy-cancellation",
    category: "Booking Policies",
    title: "Cancellation Policy",
    content:
      "Cancellation with 7 or more days' notice: full refund. " +
      "Cancellation with 3-6 days' notice: 50% refund. " +
      "Cancellation with less than 3 days' notice: no refund. " +
      "Force majeure events (natural disasters, government-mandated cancellations) are handled on a case-by-case basis.",
  },
  {
    id: "policy-reschedule",
    category: "Booking Policies",
    title: "Rescheduling Policy",
    content:
      "Rescheduling is free with 5 or more days' notice, subject to talent availability. " +
      "Rescheduling with less than 5 days' notice incurs a ₱1,500 rescheduling fee. " +
      "Each booking may be rescheduled a maximum of 2 times. " +
      "If the talent is unavailable on the new date, a replacement talent of equal caliber will be offered.",
  },
  {
    id: "policy-payment-methods",
    category: "Booking Policies",
    title: "Accepted Payment Methods",
    content:
      "We accept the following payment methods: Bank Transfer (BDO, BPI, UnionBank), GCash, Maya (formerly PayMaya), and Credit Card (Visa, Mastercard). " +
      "International clients may pay via PayPal or wire transfer. " +
      "All payments are confirmed within 24 hours of receipt.",
  },

  // ══════════════════════════════════════════════════════════
  //  TECHNICAL RIDERS & REQUIREMENTS
  // ══════════════════════════════════════════════════════════
  {
    id: "rider-singers",
    category: "Technical Riders",
    title: "Singer Technical Requirements",
    content:
      "Singers require a professional sound system with at least one wireless microphone (Shure or Sennheiser preferred), " +
      "one monitor speaker (floor wedge or IEM), and a backing track playback device (laptop/tablet with 3.5mm or XLR output). " +
      "A sound check of at least 30 minutes before the event is required. " +
      "Dressing room or private area for preparation must be provided.",
  },
  {
    id: "rider-bands",
    category: "Technical Riders",
    title: "Band / Live Musicians Technical Requirements",
    content:
      "Bands and live musicians require a full PA system with mixing console, a drum riser (minimum 2x2m), " +
      "instrument DI boxes (at least 4), and a minimum stage size of 4x3 meters. " +
      "Adequate power supply (at least 4 dedicated 220V outlets on separate circuits) must be available. " +
      "A 60-minute sound check is required. Backline (amps, drum kit) is provided by the band unless otherwise arranged.",
  },
  {
    id: "rider-djs",
    category: "Technical Riders",
    title: "DJ Technical Requirements",
    content:
      "DJs require a CDJ or controller setup area (sturdy table, minimum 1.5x0.8m), at least 2 dedicated power outlets, " +
      "a DJ monitor speaker, and a minimum set duration of 2 hours. " +
      "The DJ booth should be positioned with a clear line of sight to the dance floor. " +
      "Lighting control access is preferred but not mandatory.",
  },
  {
    id: "rider-hosts",
    category: "Technical Riders",
    title: "Host / Emcee Technical Requirements",
    content:
      "Hosts and emcees require a wireless lapel microphone AND a wireless handheld microphone (backup). " +
      "A teleprompter is optional but recommended for scripted corporate events. " +
      "Cue cards or printed run-of-show should be provided at least 24 hours before the event. " +
      "A briefing call with the event organizer is included in all host bookings.",
  },
  {
    id: "rider-dancers",
    category: "Technical Riders",
    title: "Dancer Technical Requirements",
    content:
      "Dancers require a minimum stage size of 5x5 meters with smooth, non-slip flooring (no grass or gravel). " +
      "A dedicated changing area with mirrors and adequate lighting must be provided. " +
      "Music playback should be coordinated with the sound engineer at least 1 hour before the performance. " +
      "Bottled water and towels should be available backstage.",
  },

  // ══════════════════════════════════════════════════════════
  //  EVENT CURATION & MATCHMAKING
  // ══════════════════════════════════════════════════════════
  {
    id: "curation-corporate",
    category: "Event Curation",
    title: "Corporate Gala / Summit Talent Recommendations",
    content:
      "For corporate galas and summits, we recommend a Host/Emcee paired with a Singer or Live Band. " +
      "Formal or semi-formal attire is standard. Program duration is typically 3-4 hours. " +
      "Add-ons: Acoustic welcome set during cocktails, LED dance performance for grand entrance. " +
      "The host should be experienced in corporate settings, comfortable with teleprompters and bilingual scripting.",
  },
  {
    id: "curation-wedding",
    category: "Event Curation",
    title: "Wedding Reception Talent Recommendations",
    content:
      "For wedding receptions, we recommend a Singer + DJ + Host combo package for the best romantic-to-party flow. " +
      "The singer handles ceremony music and first dance; the DJ takes over for the party segment. " +
      "A dedicated host ensures smooth transitions between program segments (cake cutting, bouquet toss, games). " +
      "String quartet or solo acoustic set can be added for the ceremony or cocktail hour.",
  },
  {
    id: "curation-birthday",
    category: "Event Curation",
    title: "Birthday / Debut Talent Recommendations",
    content:
      "For birthdays and debuts (18th birthday celebrations), we recommend a DJ + Dancer + Host combination. " +
      "High-energy performances and request-driven setlists work best. " +
      "The traditional 18 Roses / 18 Candles segment should be coordinated with the host and DJ. " +
      "LED dancers or fire performers can be added as a surprise element.",
  },
  {
    id: "curation-product-launch",
    category: "Event Curation",
    title: "Product Launch Talent Recommendations",
    content:
      "For product launches, a Host + Live Band or DJ is recommended. " +
      "Talent image and branding should align with the product identity. " +
      "The host should be comfortable with brand messaging, product demonstrations, and audience interaction. " +
      "Background music during networking segments should be curated to match brand energy.",
  },
  {
    id: "curation-club-festival",
    category: "Event Curation",
    title: "Club Night / Festival Talent Recommendations",
    content:
      "For club nights and festivals, DJ + Dancers provide high-energy continuous performance. " +
      "Sets should be planned with peak-time builds, and transitions between DJs should be seamless. " +
      "Go-go dancers or LED performers elevate the visual experience. " +
      "Minimum DJ set: 2 hours; recommended: 3-4 hours for headline slots.",
  },
  {
    id: "curation-intimate",
    category: "Event Curation",
    title: "Intimate Event Talent Recommendations",
    content:
      "For intimate events such as proposals, anniversaries, and romantic dinners, a solo acoustic singer or " +
      "string quartet creates the perfect ambiance. " +
      "Setlist should be coordinated with the client in advance for personalized song selections. " +
      "Setup is minimal and unobtrusive. Surprise performances can be arranged with advance coordination.",
  },

  // ══════════════════════════════════════════════════════════
  //  PRICING & PACKAGES
  // ══════════════════════════════════════════════════════════
  {
    id: "pricing-solo-rates",
    category: "Pricing",
    title: "Solo Act Base Rates",
    content:
      "Solo act base rates range from ₱3,000 to ₱15,000 depending on talent category and demand level. " +
      "Acoustic singers: ₱3,000 - ₱8,000. Professional vocalists: ₱5,000 - ₱12,000. " +
      "DJs: ₱5,000 - ₱15,000. Hosts/Emcees: ₱4,000 - ₱10,000. " +
      "Dancers (solo): ₱3,000 - ₱6,000. Rates are per event/set and may vary based on the specific talent's experience and rating.",
  },
  {
    id: "pricing-packages",
    category: "Pricing",
    title: "Multi-Talent Package Discounts",
    content:
      "Multi-talent package discounts: 10% off total when booking 2 talents, 15% off when booking 3 or more talents. " +
      "Package discounts are applied to the base rate total before surcharges. " +
      "Custom packages can be assembled with any combination of talent categories. " +
      "Package pricing is provided as a single quote for client convenience.",
  },
  {
    id: "pricing-surcharges",
    category: "Pricing",
    title: "Premium & Holiday Surcharges",
    content:
      "A 25% premium surcharge applies during peak seasons: December 15 - January 5, Valentine's Week (Feb 10-14), " +
      "and Holy Week (varies yearly). " +
      "Surcharges are applied on top of base rates after any package discounts. " +
      "Clients who book peak-season events 30+ days in advance receive a 5% early-bird discount on the surcharge.",
  },
  {
    id: "pricing-overtime",
    category: "Pricing",
    title: "Overtime Rates",
    content:
      "Overtime is charged at 50% of the talent's hourly rate per additional hour beyond the contracted set duration. " +
      "Overtime must be requested and confirmed at least 1 hour before the contracted end time. " +
      "Maximum overtime extension is 2 hours per booking.",
  },
  {
    id: "pricing-travel",
    category: "Pricing",
    title: "Travel & Provincial Fees",
    content:
      "A travel fee applies for venues outside Metro Manila. " +
      "Nearby provinces (Cavite, Laguna, Bulacan, Rizal, Pampanga): ₱1,500 - ₱3,000 travel fee. " +
      "Distant provinces: ₱3,000 - ₱8,000 depending on distance, plus accommodation if overnight. " +
      "International bookings are quoted separately with travel, accommodation, and per diem included.",
  },

  // ══════════════════════════════════════════════════════════
  //  FAQ / COMMON QUESTIONS
  // ══════════════════════════════════════════════════════════
  {
    id: "faq-confirmation-time",
    category: "FAQ",
    title: "How Long Does Booking Confirmation Take?",
    content:
      "Booking confirmation typically takes 2-4 hours during business hours (9 AM - 6 PM, Monday-Saturday). " +
      "Requests submitted after hours or on Sundays are processed the next business day. " +
      "You will receive a confirmation email and SMS once the talent has accepted the booking.",
  },
  {
    id: "faq-song-requests",
    category: "FAQ",
    title: "Can I Request Specific Songs?",
    content:
      "Yes! Up to 5 song requests are included in every singer or band booking at no extra charge. " +
      "Additional song requests beyond the first 5 are ₱500 each. " +
      "Song requests should be submitted at least 48 hours before the event to allow the talent to prepare. " +
      "We cannot guarantee songs that require special licensing or are outside the talent's vocal range.",
  },
  {
    id: "faq-sound-equipment",
    category: "FAQ",
    title: "Do You Provide Sound Equipment?",
    content:
      "Sound equipment availability depends on the package booked. " +
      "Basic packages are talent-only — the client is responsible for sound and staging. " +
      "Premium packages include a professional sound system, lighting, and a sound engineer. " +
      "Equipment rental can be added to any package starting at ₱5,000 for a basic PA system.",
  },
  {
    id: "faq-talent-cancels",
    category: "FAQ",
    title: "What If the Talent Cancels?",
    content:
      "If a talent cancels, the client will be offered a full refund or a free replacement talent of equal caliber. " +
      "We maintain a roster of backup talents for every booking to minimize disruption. " +
      "The client will be notified immediately and given replacement options within 2 hours.",
  },
  {
    id: "faq-meet-talent",
    category: "FAQ",
    title: "Can I Meet the Talent Before the Event?",
    content:
      "Virtual meet-and-greet sessions are available for bookings valued at ₱10,000 and above. " +
      "The session is a 15-20 minute video call to discuss event details, setlist, and expectations. " +
      "In-person meetings can be arranged for premium bookings (₱20,000+) upon request.",
  },
  {
    id: "faq-what-is-alm",
    category: "FAQ",
    title: "What Is ALM Talent?",
    content:
      "ALM Talent is a full-service talent booking and management agency. " +
      "We connect clients with professional singers, bands, DJs, hosts, dancers, and other performers " +
      "for all types of events — corporate, weddings, parties, product launches, and more. " +
      "Our roster includes both emerging and established talents across the Philippines.",
  },
  {
    id: "faq-how-to-book",
    category: "FAQ",
    title: "How Do I Book a Talent?",
    content:
      "To book a talent: 1) Browse our talent roster on the website and choose your preferred performer. " +
      "2) Submit a booking request with your event date, location, and details. " +
      "3) We confirm availability and send you a quote. " +
      "4) Pay the 50% deposit to confirm. " +
      "5) Settle the remaining balance 48 hours before the event. " +
      "You can also chat with our AI concierge for personalized recommendations!",
  },
];
