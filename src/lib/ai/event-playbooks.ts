// src/lib/ai/event-playbooks.ts
// ─────────────────────────────────────────────────────────────
// Production Event Playbooks & Situational Matchmaking Matrix
// Pure client/server shared module with zero database dependencies.
// ─────────────────────────────────────────────────────────────

export interface EventPlaybook {
  id: string;
  name: string;
  keywords: RegExp;
  primaryRole: string;
  secondaryRole: string;
  programmeFlow: string;
  strategicRationale: string;
}

export const EVENT_PRODUCTION_PLAYBOOKS: EventPlaybook[] = [
  {
    id: "tween-kids-party",
    name: "Kids & Tween Birthday Celebration",
    keywords: /\b(niece|nephew|turning\s*(1[0-3]|[4-9])|12th\s*(bday|birthday)?|7th\s*(bday|birthday)?|kids?\s*party|children'?s?\s*party|tween|kid|kids|school\s*party)\b/i,
    primaryRole: "Youth Party Host / Emcee",
    secondaryRole: "Hype Dancers / Performer",
    programmeFlow: "High-Energy Icebreakers & Crowd Hype → Interactive Party Games & Tween Dance Challenges → Cake Ceremony & Group Cheers → Fun Photo Moments.",
    strategicRationale: "Kids and tweens need someone young, vibrant, approachable, and high-energy who can lead fun interactive games, keep the programme lively, and make the celebrant and their guests genuinely smile.",
  },
  {
    id: "soothing-acoustic",
    name: "Intimate Acoustic Serenade",
    keywords: /\b(soothing\s*voice|soft\s*voice|sweet\s*voice|calm\s*voice|angelic\s*voice|relaxing|chill\s*music|serenade|acoustic\s*ballad|gentle\s*voice|acoustic\s*vocals)\b/i,
    primaryRole: "Acoustic Singer / Vocalist",
    secondaryRole: "Solo Guitarist / Pianist",
    programmeFlow: "Warm Acoustic Welcome → Romantic & Soulful Ballad Sets → Requested Favorites & Serenade.",
    strategicRationale: "A soothing acoustic vocalist creates a warm, sophisticated ambiance that serenades guests effortlessly without overpowering conversation.",
  },
  {
    id: "guest-entertainment",
    name: "Live Guest Entertainment Showcase",
    keywords: /\b(entertain(\s*my)?\s*guests?|entertainment|entertainer|live\s*performance|stage\s*performance|showcase|live\s*show|entertain\s*the\s*crowd)\b/i,
    primaryRole: "Live Singer / Vocalist or Dancer",
    secondaryRole: "Interactive Performer / Showband",
    programmeFlow: "Opening Showcase Set → Interactive Guest Engagement → Climax Performance → Celebratory Outro.",
    strategicRationale: "Guest entertainment relies on captivating live performance—either dynamic vocal showcases or stage choreography that commands guest attention and elevates celebration energy.",
  },
  {
    id: "luxury-fashion-shoot",
    name: "High-Fashion & Commercial Shoot",
    keywords: /\b(lookbook|fashion\s*shoot|photoshoot|photo\s*shoot|fashion\s*week|haute\s*couture|runway\s*model|commercial\s*shoot|editorial\s*shoot|brand\s*campaign\s*shoot|model\s*shoot)\b/i,
    primaryRole: "Runway & Commercial Model",
    secondaryRole: "Glam Team (Hair & Makeup)",
    programmeFlow: "Call Time & Styling Briefing → Hair & Makeup Prep → Set Lighting & Wardrobe Test → Key Look Execution.",
    strategicRationale: "Editorial and commercial shoots require verified models with exceptional camera poise, haute couture presence, and high-fashion editorial versatility.",
  },
  {
    id: "debut-18th",
    name: "18th Grand Debut Celebration",
    keywords: /\b(debut|18th\s*birthday|turning\s*18|cotillion)\b/i,
    primaryRole: "Executive Emcee / Host",
    secondaryRole: "Acoustic Soloist or DJ",
    programmeFlow: "Grand Entrance → 18 Roses (Father & Escort) → 18 Candles / Treasures → 18 Shots / Blue Bills → Dinner Acoustic Interlude → DJ Open Dance Floor.",
    strategicRationale: "A debut requires a host with impeccable timing to conduct formal traditions (roses, candles, cotillion) gracefully before energizing the young crowd for the after-party.",
  },
  {
    id: "milestone-birthday",
    name: "Milestone Birthday Party (30th, 40th, 50th, 60th)",
    keywords: /\b(birthday|bday|turning\s*(30|40|50|60|70)|milestone\s*birthday)\b/i,
    primaryRole: "Charismatic Party Host / Emcee",
    secondaryRole: "Party DJ or Showband",
    programmeFlow: "Guest Arrival & Mingling → Welcoming Remarks → Interactive Table Trivia / Icebreaker Games → Birthday Video Presentation → Cake Cutting & Grand Birthday Toast → Dance Floor Open.",
    strategicRationale: "Adult milestone birthdays succeed when a charismatic host breaks the ice between different friend groups, commands guest attention, and conducts the birthday toast with high energy.",
  },
  {
    id: "kids-birthday",
    name: "Children's Birthday Party",
    keywords: /\b(kids?\s*party|children'?s?\s*party|1st\s*birthday|toddler\s*party)\b/i,
    primaryRole: "Interactive Children's Party Host",
    secondaryRole: "Magician or Hype Dancers",
    programmeFlow: "High-Energy Kid Games → Interactive Magic / Puppet Segment → Mascot / Dance Showdown → Singing of Happy Birthday & Candle Blowing → Loot Bag Distribution.",
    strategicRationale: "Children's parties require an animated host with rapid comedic pacing who can hold short attention spans and keep both kids and parents thoroughly entertained.",
  },
  {
    id: "wedding-ceremony",
    name: "Solemn Wedding Ceremony",
    keywords: /\b(wedding\s*ceremony|church\s*wedding|garden\s*ceremony|nuptial\s*mass|matrimonial)\b/i,
    primaryRole: "Acoustic Vocalist & Guitarist",
    secondaryRole: "Classical String Ensemble / Violinist",
    programmeFlow: "Guest Prelude Music → Entourage Processional → Bridal March (Canon in D or Signature Love Ballad) → Vow Exchange & Ring Blessing Underscore → Recessional Song.",
    strategicRationale: "A live acoustic vocalist provides intimate, tear-jerking musical nuance that recorded tracks cannot replicate, adapting live to the exact walking pace of the bride down the aisle.",
  },
  {
    id: "wedding-reception",
    name: "Grand Wedding Reception",
    keywords: /\b(wedding\s*reception|wedding\s*dinner|wedding\s*party|bridal\s*reception)\b/i,
    primaryRole: "Master of Ceremonies (Wedding Emcee)",
    secondaryRole: "Live Wedding Band / DJ",
    programmeFlow: "Cocktail Hour → Grand Entourage & Couple Entrance → First Dance → Cake Cutting & Champagne Toast → Speeches & Dinner Entertainment → Bouquet / Garter Toss → Party.",
    strategicRationale: "The reception emcee is the emotional anchor of the evening, orchestrating protocols seamlessly so the newlyweds and their families can relax completely.",
  },
  {
    id: "acoustic-dinner",
    name: "Intimate Acoustic Dinner & Wine Night",
    keywords: /\b(acoustic\s*dinner|candlelight\s*dinner|dinner\s*party|wine\s*night|intimate\s*dinner)\b/i,
    primaryRole: "Acoustic Singer / Songwriter",
    secondaryRole: "Jazz Saxophonist or Pianist",
    programmeFlow: "Background Lounge Set (Bossa Nova / Jazz Standards) → Main Course Acoustic Ballads → Dessert & Wine Chill Pop Covers.",
    strategicRationale: "Acoustic vocals create a sophisticated, soulful atmosphere that fills private dining rooms without ever overpowering personal conversation.",
  },
  {
    id: "anniversary-date",
    name: "Romantic Anniversary Celebration",
    keywords: /\b(anniversary|romantic\s*dinner|couple'?s?\s*celebration|date\s*night)\b/i,
    primaryRole: "Solo Violinist or Acoustic Serenader",
    secondaryRole: "Acoustic Duo",
    programmeFlow: "Surprise Walk-In Serenade → Couple's Signature Song Performance → Romantic Background Set over Dinner.",
    strategicRationale: "Live bespoke strings or vocal serenades deliver an unforgettable, movie-like surprise that turns a dinner into a timeless memory.",
  },
  {
    id: "corporate-launch",
    name: "Corporate Product Launch & Brand Reveal",
    keywords: /\b(product\s*launch|brand\s*reveal|press\s*launch|unveiling|brand\s*activation)\b/i,
    primaryRole: "Tech-Savvy Executive Emcee",
    secondaryRole: "Runway Brand Models",
    programmeFlow: "Media Registration → Executive Welcome Address → Product Reveal Keynote & Video Drop → Live Model Demonstration → Q&A Session → Networking & Cocktails.",
    strategicRationale: "Product launches need an articulate, tech-literate emcee who commands media presence and represents corporate leadership with polish and precision.",
  },
  {
    id: "corporate-gala",
    name: "Corporate Annual Gala & Awards Night",
    keywords: /\b(corporate\s*gala|annual\s*gala|awards\s*night|recognition\s*night|company\s*anniversary)\b/i,
    primaryRole: "Bilingual Executive Emcee",
    secondaryRole: "Live Big Showband or DJ",
    programmeFlow: "Red Carpet Photos → Grand Presidential Welcome → Award Categories Presentation → CEO Keynote → Live Band Showcase → Open Dance & Networking.",
    strategicRationale: "Corporate galas demand an emcee adept with formal protocols, teleprompters, VIP executive acknowledgments, and tight schedule discipline.",
  },
  {
    id: "tech-summit",
    name: "Tech Summit, Conference & Symposium",
    keywords: /\b(summit|conference|symposium|convention|tech\s*forum|seminar)\b/i,
    primaryRole: "Professional Conference Moderator / Emcee",
    secondaryRole: "Ambient Lounge DJ",
    programmeFlow: "Opening Remarks & Ground Rules → Keynote Introductions → Panel Discussion Moderation → Fireside Chat Q&A → Sponsor Acknowledgments & Closing.",
    strategicRationale: "A seasoned conference moderator controls panel timing, extracts sharp answers from guest speakers, and ensures strict adherence to the conference agenda.",
  },
  {
    id: "pageant-coronation",
    name: "Pageant & Grand Coronation Night",
    keywords: /\b(pageant|coronation|beauty\s*pageant|mr\s*and\s*ms|search\s*for)\b/i,
    primaryRole: "Pageant Master of Ceremonies",
    secondaryRole: "Guest Vocalist / Performer",
    programmeFlow: "Production Number → Swimwear / Activewear Round → Evening Gown / Formal Wear Segment → Top Finalists Announcement → Casual & Final Q&A → Crown Turnover & Proclamation.",
    strategicRationale: "Pageants require voice authority, dramatic pause pacing, nerve-calming Q&A delivery, and flawless real-time coordination with board tabulators.",
  },
  {
    id: "lookbook-shoot",
    name: "Fashion Brand Lookbook & Editorial Shoot",
    keywords: /\b(lookbook|fashion\s*shoot|editorial\s*shoot|campaign\s*shoot|photoshoot)\b/i,
    primaryRole: "Runway & Editorial Fashion Model",
    secondaryRole: "Commercial Talent",
    programmeFlow: "Moodboard Briefing & Hair/Makeup → Studio Lighting Test → Outfit Set 1 to Set 6 Execution → High-Concept Editorial Angles → Wrap & Review.",
    strategicRationale: "Professional editorial models bring striking bone structure, dynamic body lines, and garment awareness, cutting production time in half.",
  },
  {
    id: "commercial-shoot",
    name: "Commercial Video & TVC Campaign",
    keywords: /\b(commercial\s*shoot|tvc|video\s*ad|advertising\s*shoot|brand\s*campaign)\b/i,
    primaryRole: "Commercial Actor / On-Camera Model",
    secondaryRole: "Voiceover Talent",
    programmeFlow: "Director's Call Time → Wardrobe Fit → Rehearsal & Blocking → Action Takes across Multiple Angles → Close-Up Expressions → Wrap.",
    strategicRationale: "Commercial models understand micro-expressions, brand alignment, and director instructions, delivering authentic takes with zero camera fatigue.",
  },
  {
    id: "music-festival",
    name: "Music Festival & Stadium Concert",
    keywords: /\b(festival|music\s*festival|concert|stadium|arena\s*gig)\b/i,
    primaryRole: "Festival DJ / Live Rock Band",
    secondaryRole: "Hype Emcee",
    programmeFlow: "Sunset Opening Act → Prime-Time Beat Elevation → Headline Festival Drop Set → Pyro / Confetti Climax.",
    strategicRationale: "Festival crowds require masters of sonic momentum and crowd manipulation who build explosive energy drops synchronized with visual production.",
  },
  {
    id: "club-night",
    name: "High-Energy Club Night & Rave",
    keywords: /\b(club\s*night|rave|dj\s*party|nightclub|electronic\s*night)\b/i,
    primaryRole: "High-Energy Club DJ",
    secondaryRole: "Hype Dancers",
    programmeFlow: "Warm-Up Grooves → Peak Hour (12:00 AM - 2:00 AM) Banger Hits → Closing Deep Tech / House Settle.",
    strategicRationale: "A premier club DJ reads the room in real time, keeping the dance floor packed and driving bar beverage velocity.",
  },
  {
    id: "brand-popup",
    name: "Brand Pop-Up Store & Mall Activation",
    keywords: /\b(pop-?up|mall\s*activation|experiential\s*booth|promotional\s*event)\b/i,
    primaryRole: "Promotional Brand Host",
    secondaryRole: "Acoustic Duo",
    programmeFlow: "Passing Crowd Engagement → Hourly Mini-Games & Freebie Giveaways → Influencer Photo Opportunities → Product Sampling.",
    strategicRationale: "Brand hosts turn passive pedestrian foot traffic into engaged shoppers through contagious enthusiasm and crisp brand storytelling.",
  },
  {
    id: "christmas-party",
    name: "Company Christmas & Holiday Party",
    keywords: /\b(christmas\s*party|holiday\s*party|yearend\s*party|year-end\s*celebration)\b/i,
    primaryRole: "High-Spirited Party Host",
    secondaryRole: "Party Band / DJ",
    programmeFlow: "Cocktail Welcoming → Department Dance Contest → Major Raffle Draw (Round 1 & 2) → Executive Holiday Toast → Open Dance Band Set.",
    strategicRationale: "Holiday parties require an emcee who excels at raffle hype, team dance competitions, and creating genuine holiday camaraderie among colleagues.",
  },
  {
    id: "nye-countdown",
    name: "New Year's Eve Countdown Gala",
    keywords: /\b(nye|new\s*year'?s?\s*eve|countdown\s*party|december\s*31)\b/i,
    primaryRole: "Master Emcee & Countdown Host",
    secondaryRole: "Headline Countdown DJ",
    programmeFlow: "Dinner Acoustic Sets → 11:00 PM Hype Buildup → 11:50 PM Year-in-Review → 10-Second Midnight Countdown → Grand Pyro & Champagne Climax.",
    strategicRationale: "The midnight countdown cannot be late by even 1 second. It requires a veteran host with split-second time sync and vocal power.",
  },
  {
    id: "bridal-shower",
    name: "Bridal Shower & Bachelorette Soiree",
    keywords: /\b(bridal\s*shower|bachelorette|hen\s*party|girls?\s*night\s*out)\b/i,
    primaryRole: "Fun & Playful Party Emcee",
    secondaryRole: "Acoustic Serenader",
    programmeFlow: "Cocktail Arrivals → Naughty / Sweet Bridal Trivia → Bride-to-Be Quiz → Gift Unwrapping Roast → Photo Shoot & Cocktails.",
    strategicRationale: "A fun emcee ensures clean or cheeky party games flow naturally without awkwardness, keeping the spotlight 100% on the bride-to-be.",
  },
  {
    id: "house-concert",
    name: "Intimate House Concert & Living Room Gig",
    keywords: /\b(house\s*concert|living\s*room\s*gig|private\s*recital|backyard\s*concert)\b/i,
    primaryRole: "Indie Singer-Songwriter",
    secondaryRole: "Cellist or Guitar Duo",
    programmeFlow: "Acoustic Storytelling Set 1 → Intermission & Refreshments → Fan-Requested Acoustic Set 2 → Q&A & Photos.",
    strategicRationale: "Living room gigs require an authentic storyteller whose voice sounds breathtaking up close without complex soundboards.",
  },
  {
    id: "charity-gala",
    name: "Charity Gala & Benefit Auction",
    keywords: /\b(charity|benefit\s*gala|fundraiser|auction|foundation\s*dinner)\b/i,
    primaryRole: "Persuasive Philanthropic Emcee",
    secondaryRole: "Classical Soloist",
    programmeFlow: "Silent Auction Viewing → Beneficiary Video Spotlight → Live Auction Paddle Calls → Pledging Surge → Musical Thanksgiving Showcase.",
    strategicRationale: "Charity galas need an emcee with emotional intelligence and auctioneering stamina who can inspire donors to open their hearts and checkbooks.",
  },
  {
    id: "sports-fest",
    name: "Sports Fest & Marathon Pep Rally",
    keywords: /\b(sports\s*fest|pep\s*rally|fun\s*run|marathon|intramurals)\b/i,
    primaryRole: "High-Energy Sports & Cheer Emcee",
    secondaryRole: "Drumline or Dance Troupe",
    programmeFlow: "Athlete Assembly & Parade → Lighting of Torch → Warmup Aerobics → Match Countdown Calls → Awarding Ceremony.",
    strategicRationale: "A sports emcee must project booming vocal energy across open fields, keeping athletic morale soaring throughout grueling matches.",
  },
  {
    id: "pool-party",
    name: "Pool Party & Beach Club Soiree",
    keywords: /\b(pool\s*party|beach\s*club|resort\s*event|dayclub|summer\s*party)\b/i,
    primaryRole: "Tropical & House DJ",
    secondaryRole: "Live Percussionist",
    programmeFlow: "Sunny Chillhouse Grooves → Midday Upbeat Tropical Beats → Golden Hour Sunset Anthems → Evening Pool Lights House Set.",
    strategicRationale: "Dayclub beats require seamless, sunshine-ready rhythms that complement poolside lounging and cocktail sipping.",
  },
  {
    id: "cocktail-social",
    name: "Cocktail Social & Networking Mixer",
    keywords: /\b(cocktail\s*social|networking\s*mixer|business\s*mixer|afterwork\s*drinks)\b/i,
    primaryRole: "Smooth Jazz Vocal Trio",
    secondaryRole: "Solo Saxophonist",
    programmeFlow: "Smooth Standard Jazz Background → Mid-Evening Bossanova Sets → Warm Pop Jazz Reinterpretations.",
    strategicRationale: "Networking demands music with sophisticated acoustic texture that elevates the venue without raising ambient decibels.",
  },
  {
    id: "art-exhibition",
    name: "Art Exhibition & Gallery Opening",
    keywords: /\b(art\s*exhibition|gallery\s*opening|vernissage|museum\s*gala)\b/i,
    primaryRole: "Minimalist Ambient Musician / Cellist",
    secondaryRole: "Harpist",
    programmeFlow: "Ambient Acoustic Soundscape → Curator's Welcome → Artist Walkthrough Underscore → Contemplative Closing Set.",
    strategicRationale: "Fine art events require contemplative, non-intrusive soundscapes that enhance visual contemplation without stealing focus from the art.",
  },
];

export function matchEventPlaybook(query: string): EventPlaybook | null {
  for (const playbook of EVENT_PRODUCTION_PLAYBOOKS) {
    if (playbook.keywords.test(query)) {
      return playbook;
    }
  }
  return null;
}

