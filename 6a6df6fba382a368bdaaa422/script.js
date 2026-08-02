'use strict';

/* ============================================================
   PackWise — client-side travel packing planner
   Weather + geocoding by Open-Meteo (no API key required)
   ============================================================ */

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

/* ============================================================
   Activity catalog — canonical activities, their aliases
   (so users can type activities in their own words), and
   the packing items each one adds.
   ============================================================ */
const ACTIVITY_CATALOG = [
  {
    id: 'hiking', label: 'Hiking', icon: '🥾',
    aliases: ['hike','hiking','trek','trekking','hill walking','hillwalk','hillwalking','rambling','trail','trail walking','mountain walking','backpacking hike'],
    items: [['Hiking boots', 1], ['Moisture-wicking hiking clothes', 1], ['Trail hat', 1], ['Trail map / GPS', 1], ['Hiking socks', 2]],
  },
  {
    id: 'swimming', label: 'Swimming', icon: '🏊',
    aliases: ['swim','swimming','pool','swimming pool','laps','swimming laps'],
    items: [['Swimwear', 2], ['Goggles', 1], ['Swim cap', 1], ['Towel', 1]],
  },
  {
    id: 'beach', label: 'Beach', icon: '🏖️',
    aliases: ['beach','beaches','sunbathing','sunbath','sun bathing','seaside','shore','seaside trip'],
    items: [['Swimwear', 2], ['Beach towel', 1], ['Flip-flops', 1], ['Beach bag', 1], ['Reef-safe sunscreen', 1]],
  },
  {
    id: 'sightseeing', label: 'Sightseeing', icon: '📷',
    aliases: ['sightseeing','sight seeing','sight-seeing','tourism','tourist','city tour','walking tour','exploring','explore','city walk','wandering'],
    items: [['Comfortable walking shoes', 1], ['Day bag', 1], ['Camera + batteries', 1], ['Portable water bottle', 1]],
  },
  {
    id: 'dining', label: 'Dining out', icon: '🍽️',
    aliases: ['dining','dining out','dine out','restaurant','restaurants','food tour','food','eating out','fine dining','gastronomy','foodie','culinary'],
    items: [['Smart-casual outfit', 1], ['Reservation confirmations (offline)', 1]],
  },
  {
    id: 'skiing', label: 'Skiing / Snowboarding', icon: '⛷️',
    aliases: ['ski','skiing','ski trip','snowboard','snowboarding','snow sports','winter sports'],
    items: [['Ski jacket + pants', 1], ['Goggles', 1], ['Waterproof gloves', 1], ['Helmet', 1], ['Thermal base layers', 2], ['Neck gaiter / balaclava', 1]],
  },
  {
    id: 'cycling', label: 'Cycling', icon: '🚴',
    aliases: ['cycle','cycling','bike','biking','bicycling','bicycle','mountain biking','mtb','road cycling'],
    items: [['Padded cycling shorts', 1], ['Helmet', 1], ['Cycling gloves', 1], ['Bike lights', 1], ['Repair / puncture kit', 1]],
  },
  {
    id: 'photography', label: 'Photography', icon: '📸',
    aliases: ['photography','photo','photos','photograph','photographer','camera','photoshoot','astrophotography'],
    items: [['Camera + lenses', 1], ['Spare batteries + SD cards', 1], ['Lens cleaning kit', 1], ['Tripod', 1], ['Power bank', 1]],
  },
  {
    id: 'workout', label: 'Workout / Gym', icon: '🏋️',
    aliases: ['workout','work out','gym','fitness','exercise','crossfit','training','strength training','cardio'],
    items: [['Workout clothes', 2], ['Running shoes', 1], ['Resistance band', 1], ['Refillable water bottle', 1]],
  },
  {
    id: 'running', label: 'Running', icon: '🏃',
    aliases: ['run','running','jog','jogging','marathon','half marathon','10k','5k','trail running'],
    items: [['Running shoes', 1], ['Moisture-wicking running clothes', 2], ['Running belt / armband', 1], ['Reflective gear', 1]],
  },
  {
    id: 'yoga', label: 'Yoga / Wellness', icon: '🧘',
    aliases: ['yoga','pilates','meditation','mindfulness','wellness retreat','retreat','tai chi'],
    items: [['Yoga mat (travel)', 1], ['Stretchy / breathable clothes', 2], ['Yoga strap', 1]],
  },
  {
    id: 'camping', label: 'Camping', icon: '🏕️',
    aliases: ['camp','camping','tent','backcountry camp','wild camping','car camping'],
    items: [['Tent / shelter', 1], ['Sleeping bag', 1], ['Sleeping pad', 1], ['Headlamp + spare batteries', 1], ['Camping stove + fuel', 1], ['Multi-tool', 1], ['Insect repellent', 1]],
  },
  {
    id: 'surfing', label: 'Surfing', icon: '🏄',
    aliases: ['surf','surfing','surfboard','surf session'],
    items: [['Swimwear / wetsuit', 1], ['Surf wax', 1], ['Rash guard', 1], ['Reef-safe sunscreen', 1]],
  },
  {
    id: 'diving', label: 'Diving / Snorkeling', icon: '🤿',
    aliases: ['dive','diving','scuba','scuba diving','snorkel','snorkeling','snorkelling','free diving','freediving'],
    items: [['Swimwear', 2], ['Mask + snorkel', 1], ['Fins', 1], ['Rash guard', 1], ['Reef-safe sunscreen', 1], ['Dry bag', 1]],
  },
  {
    id: 'fishing', label: 'Fishing', icon: '🎣',
    aliases: ['fish','fishing','angling','fly fishing','sport fishing'],
    items: [['Fishing rod + reel', 1], ['Tackle box', 1], ['Fishing license', 1], ['Polarized sunglasses', 1], ['Hat', 1]],
  },
  {
    id: 'golf', label: 'Golf', icon: '⛳',
    aliases: ['golf','golfing','golf trip','golf course'],
    items: [['Golf attire (collared shirt)', 1], ['Golf shoes', 1], ['Golf glove', 1], ['Cap / visor', 1]],
  },
  {
    id: 'tennis', label: 'Tennis', icon: '🎾',
    aliases: ['tennis','tennis match'],
    items: [['Tennis attire', 1], ['Tennis shoes', 1], ['Tennis racket', 1], ['Extra grips', 1]],
  },
  {
    id: 'nightlife', label: 'Nightlife', icon: '🌃',
    aliases: ['nightlife','night life','clubbing','club','clubs','bar','bars','pub','pubs','party','partying','drinks','going out'],
    items: [['Smart-casual / going-out outfit', 1], ['Dress shoes', 1], ['ID / passport (for entry)', 1], ['Small evening bag', 1]],
  },
  {
    id: 'concerts', label: 'Concerts & Events', icon: '🎤',
    aliases: ['concert','concerts','gig','gigs','live music','music festival','festival','festivals','show','events','event'],
    items: [['Earplugs', 1], ['Portable phone charger', 1], ['Cross-body bag (venue-friendly)', 1], ['Tickets (digital + offline)', 1]],
  },
  {
    id: 'shopping', label: 'Shopping', icon: '🛍️',
    aliases: ['shop','shopping','mall','shopping spree','souvenir','souvenirs','souvenir shopping','market','markets','bargain hunting'],
    items: [['Foldable shopping bag', 1], ['Comfortable walking shoes', 1], ['Extra luggage space / bubble wrap', 1]],
  },
  {
    id: 'museums', label: 'Museums & Culture', icon: '🏛️',
    aliases: ['museum','museums','art','gallery','galleries','exhibition','exhibitions','culture','cultural','heritage','history','cathedral'],
    items: [['Comfortable walking shoes', 1], ['Light layer (AC indoors)', 1], ['Notebook / sketchpad', 1]],
  },
  {
    id: 'climbing', label: 'Climbing', icon: '🧗',
    aliases: ['climb','climbing','rock climbing','bouldering','boulder','climbing gym'],
    items: [['Climbing shoes', 1], ['Harness', 1], ['Chalk bag + chalk', 1], ['Climbing gloves', 1]],
  },
  {
    id: 'paddling', label: 'Kayaking / Paddle Sports', icon: '🛶',
    aliases: ['kayak','kayaking','canoe','canoeing','raft','rafting','paddleboard','paddleboarding','sup','stand up paddle'],
    items: [['Quick-dry clothes', 2], ['Waterproof dry bag', 1], ['Water shoes', 1], ['Polarized sunglasses with strap', 1]],
  },
  {
    id: 'spa', label: 'Spa & Hot Springs', icon: '💆',
    aliases: ['spa','massage','sauna','hot spring','hot springs','onsen','wellness','hammam'],
    items: [['Swimwear', 1], ['Flip-flops', 1], ['Light robe', 1]],
  },
  {
    id: 'religious', label: 'Temple / Religious Visits', icon: '🛕',
    aliases: ['temple','temples','church','churches','mosque','cathedral','shrine','pilgrimage','religious site','monastery'],
    items: [['Modest clothing (covers shoulders/knees)', 1], ['Scarf / shawl', 1], ['Easy-to-remove shoes', 1]],
  },
  {
    id: 'team-sports', label: 'Team Sports', icon: '⚽',
    aliases: ['soccer','football','football match','basketball','volleyball','beach volleyball','rugby','cricket','team sport'],
    items: [['Sportswear', 2], ['Cleats / sport shoes', 1], ['Team kit / jersey', 1], ['Shin guards (if applicable)', 1]],
  },
  {
    id: 'horseback', label: 'Horseback Riding', icon: '🐎',
    aliases: ['horse','horseback','horse riding','riding','equestrian','trail ride'],
    items: [['Long pants (no shorts)', 1], ['Closed-toe boots with heel', 1], ['Helmet', 1]],
  },
  {
    id: 'business-work', label: 'Work / Meetings', icon: '💼',
    aliases: ['work','working','meeting','meetings','conference','remote work','coworking','business trip work'],
    items: [['Laptop + charger', 1], ['Notebook + pens', 1], ['Business cards', 1]],
  },
];

/* ----- DOM helpers ----- */
const $ = (id) => document.getElementById(id);
const el = {
  form: $('tripForm'),
  city: $('city'),
  suggestions: $('citySuggestions'),
  nationality: $('nationality'),
  days: $('days'),
  purpose: $('purpose'),
  activities: $('activities'),
  submitBtn: $('submitBtn'),
  spinner: document.querySelector('#submitBtn .spinner'),
  btnLabel: document.querySelector('#submitBtn .btn-label'),
  results: $('results'),
  errorCard: $('errorCard'),
  errorMessage: $('errorMessage'),
  locationName: $('locationName'),
  tripMeta: $('tripMeta'),
  wnTemp: $('wnTemp'),
  wnIcon: $('wnIcon'),
  wnDesc: $('wnDesc'),
  weatherStats: $('weatherStats'),
  forecast: $('forecast'),
  travelInfoCard: $('travelInfoCard'),
  powerInfoContent: $('powerInfoContent'),
  visaInfoContent: $('visaInfoContent'),
  packingGroups: $('packingGroups'),
  packingSummary: $('packingSummary'),
  btnCopy: $('btnCopy'),
  btnShare: $('btnShare'),
  btnPrint: $('btnPrint'),
};

/* ============================================================
   Country info — plug types (IEC 60884), voltage, frequency
   Keyed by ISO 3166-1 alpha-2 country_code (as returned by Open-Meteo).
   Sources: IEC, national standards bodies, Wikidata. Best-effort coverage.
   ============================================================ */
const COUNTRY_INFO = {
  // North America
  US: { name: 'United States', plugs: ['A','B'], voltage: 120, freq: 60 },
  CA: { name: 'Canada', plugs: ['A','B'], voltage: 120, freq: 60 },
  MX: { name: 'Mexico', plugs: ['A','B'], voltage: 127, freq: 60 },
  // South America
  BR: { name: 'Brazil', plugs: ['C','N'], voltage: 127, freq: 60 },
  AR: { name: 'Argentina', plugs: ['C','I'], voltage: 220, freq: 50 },
  CL: { name: 'Chile', plugs: ['C','L'], voltage: 220, freq: 50 },
  CO: { name: 'Colombia', plugs: ['A','B'], voltage: 110, freq: 60 },
  PE: { name: 'Peru', plugs: ['A','C'], voltage: 220, freq: 60 },
  VE: { name: 'Venezuela', plugs: ['A','B'], voltage: 120, freq: 60 },
  EC: { name: 'Ecuador', plugs: ['A','B'], voltage: 120, freq: 60 },
  UY: { name: 'Uruguay', plugs: ['C','F','I','L'], voltage: 220, freq: 50 },
  BO: { name: 'Bolivia', plugs: ['A','C'], voltage: 230, freq: 50 },
  PY: { name: 'Paraguay', plugs: ['C'], voltage: 220, freq: 50 },
  // Europe
  GB: { name: 'United Kingdom', plugs: ['G'], voltage: 230, freq: 50 },
  IE: { name: 'Ireland', plugs: ['G'], voltage: 230, freq: 50 },
  FR: { name: 'France', plugs: ['C','E'], voltage: 230, freq: 50 },
  DE: { name: 'Germany', plugs: ['C','F'], voltage: 230, freq: 50 },
  IT: { name: 'Italy', plugs: ['C','F','L'], voltage: 230, freq: 50 },
  ES: { name: 'Spain', plugs: ['C','F'], voltage: 230, freq: 50 },
  PT: { name: 'Portugal', plugs: ['C','F'], voltage: 230, freq: 50 },
  NL: { name: 'Netherlands', plugs: ['C','F'], voltage: 230, freq: 50 },
  BE: { name: 'Belgium', plugs: ['C','E'], voltage: 230, freq: 50 },
  AT: { name: 'Austria', plugs: ['C','F'], voltage: 230, freq: 50 },
  CH: { name: 'Switzerland', plugs: ['C','J'], voltage: 230, freq: 50 },
  SE: { name: 'Sweden', plugs: ['C','F'], voltage: 230, freq: 50 },
  NO: { name: 'Norway', plugs: ['C','F'], voltage: 230, freq: 50 },
  DK: { name: 'Denmark', plugs: ['C','F','K'], voltage: 230, freq: 50 },
  FI: { name: 'Finland', plugs: ['C','F'], voltage: 230, freq: 50 },
  IS: { name: 'Iceland', plugs: ['C','F'], voltage: 230, freq: 50 },
  PL: { name: 'Poland', plugs: ['C','E'], voltage: 230, freq: 50 },
  CZ: { name: 'Czechia', plugs: ['C','E'], voltage: 230, freq: 50 },
  HU: { name: 'Hungary', plugs: ['C','F'], voltage: 230, freq: 50 },
  SK: { name: 'Slovakia', plugs: ['C','E'], voltage: 230, freq: 50 },
  RO: { name: 'Romania', plugs: ['C','F'], voltage: 230, freq: 50 },
  BG: { name: 'Bulgaria', plugs: ['C','F'], voltage: 230, freq: 50 },
  HR: { name: 'Croatia', plugs: ['C','F'], voltage: 230, freq: 50 },
  RS: { name: 'Serbia', plugs: ['C','F'], voltage: 230, freq: 50 },
  SI: { name: 'Slovenia', plugs: ['C','F'], voltage: 230, freq: 50 },
  BA: { name: 'Bosnia and Herzegovina', plugs: ['C','F'], voltage: 230, freq: 50 },
  MK: { name: 'North Macedonia', plugs: ['C','F'], voltage: 230, freq: 50 },
  AL: { name: 'Albania', plugs: ['C','F'], voltage: 230, freq: 50 },
  MT: { name: 'Malta', plugs: ['G'], voltage: 230, freq: 50 },
  CY: { name: 'Cyprus', plugs: ['G'], voltage: 230, freq: 50 },
  GR: { name: 'Greece', plugs: ['C','F'], voltage: 230, freq: 50 },
  TR: { name: 'Turkey', plugs: ['C','F'], voltage: 230, freq: 50 },
  LU: { name: 'Luxembourg', plugs: ['C','F'], voltage: 230, freq: 50 },
  MC: { name: 'Monaco', plugs: ['C','D','E'], voltage: 230, freq: 50 },
  AD: { name: 'Andorra', plugs: ['C','F'], voltage: 230, freq: 50 },
  LI: { name: 'Liechtenstein', plugs: ['C','J'], voltage: 230, freq: 50 },
  SM: { name: 'San Marino', plugs: ['C','F','L'], voltage: 230, freq: 50 },
  VA: { name: 'Vatican City', plugs: ['C','F','L'], voltage: 230, freq: 50 },
  EE: { name: 'Estonia', plugs: ['C','F'], voltage: 230, freq: 50 },
  LV: { name: 'Latvia', plugs: ['C','F'], voltage: 230, freq: 50 },
  LT: { name: 'Lithuania', plugs: ['C','F'], voltage: 230, freq: 50 },
  BY: { name: 'Belarus', plugs: ['C','F'], voltage: 220, freq: 50 },
  UA: { name: 'Ukraine', plugs: ['C','F'], voltage: 230, freq: 50 },
  MD: { name: 'Moldova', plugs: ['C','F'], voltage: 230, freq: 50 },
  RU: { name: 'Russia', plugs: ['C','F'], voltage: 220, freq: 50 },
  // East Asia
  CN: { name: 'China', plugs: ['A','C','I'], voltage: 220, freq: 50 },
  HK: { name: 'Hong Kong', plugs: ['G','D','M'], voltage: 220, freq: 50 },
  TW: { name: 'Taiwan', plugs: ['A','B'], voltage: 110, freq: 60 },
  JP: { name: 'Japan', plugs: ['A','B'], voltage: 100, freq: 50 },
  KR: { name: 'South Korea', plugs: ['C','F'], voltage: 220, freq: 60 },
  KP: { name: 'North Korea', plugs: ['C','F'], voltage: 220, freq: 60 },
  MN: { name: 'Mongolia', plugs: ['C','E'], voltage: 230, freq: 50 },
  MO: { name: 'Macau', plugs: ['D','F','M','G'], voltage: 220, freq: 50 },
  // Southeast Asia
  TH: { name: 'Thailand', plugs: ['A','B','C','F','O'], voltage: 220, freq: 50 },
  VN: { name: 'Vietnam', plugs: ['A','B','C','D'], voltage: 220, freq: 50 },
  KH: { name: 'Cambodia', plugs: ['A','C','G'], voltage: 230, freq: 50 },
  LA: { name: 'Laos', plugs: ['A','B','C','E','F'], voltage: 230, freq: 50 },
  MM: { name: 'Myanmar', plugs: ['C','D','F','G'], voltage: 230, freq: 50 },
  MY: { name: 'Malaysia', plugs: ['G','M'], voltage: 240, freq: 50 },
  SG: { name: 'Singapore', plugs: ['G','M'], voltage: 230, freq: 50 },
  ID: { name: 'Indonesia', plugs: ['C','F'], voltage: 230, freq: 50 },
  PH: { name: 'Philippines', plugs: ['A','B','C'], voltage: 220, freq: 60 },
  BN: { name: 'Brunei', plugs: ['G','M'], voltage: 240, freq: 50 },
  TL: { name: 'Timor-Leste', plugs: ['C','E','F','I'], voltage: 220, freq: 50 },
  // South Asia
  IN: { name: 'India', plugs: ['C','D','M'], voltage: 230, freq: 50 },
  PK: { name: 'Pakistan', plugs: ['C','D','G','M'], voltage: 230, freq: 50 },
  BD: { name: 'Bangladesh', plugs: ['C','D','G','K'], voltage: 220, freq: 50 },
  LK: { name: 'Sri Lanka', plugs: ['D','G','M'], voltage: 230, freq: 50 },
  NP: { name: 'Nepal', plugs: ['C','D','M'], voltage: 230, freq: 50 },
  BT: { name: 'Bhutan', plugs: ['C','D','G','M'], voltage: 230, freq: 50 },
  MV: { name: 'Maldives', plugs: ['C','D','G','J','K','L'], voltage: 230, freq: 50 },
  // Middle East
  AE: { name: 'United Arab Emirates', plugs: ['G'], voltage: 220, freq: 50 },
  SA: { name: 'Saudi Arabia', plugs: ['G'], voltage: 220, freq: 60 },
  QA: { name: 'Qatar', plugs: ['G'], voltage: 240, freq: 50 },
  KW: { name: 'Kuwait', plugs: ['G'], voltage: 240, freq: 50 },
  BH: { name: 'Bahrain', plugs: ['G'], voltage: 230, freq: 50 },
  OM: { name: 'Oman', plugs: ['G','C'], voltage: 240, freq: 50 },
  IR: { name: 'Iran', plugs: ['C','F'], voltage: 230, freq: 50 },
  IQ: { name: 'Iraq', plugs: ['C','D','G'], voltage: 230, freq: 50 },
  IL: { name: 'Israel', plugs: ['C','H','M'], voltage: 230, freq: 50 },
  PS: { name: 'Palestine', plugs: ['C','H','D','G'], voltage: 230, freq: 50 },
  JO: { name: 'Jordan', plugs: ['C','D','F','G','J'], voltage: 230, freq: 50 },
  LB: { name: 'Lebanon', plugs: ['A','B','C','D','G'], voltage: 220, freq: 50 },
  SY: { name: 'Syria', plugs: ['C','E','L'], voltage: 220, freq: 50 },
  YE: { name: 'Yemen', plugs: ['A','D','G'], voltage: 230, freq: 50 },
  // Africa
  EG: { name: 'Egypt', plugs: ['C','F'], voltage: 220, freq: 50 },
  MA: { name: 'Morocco', plugs: ['C','E'], voltage: 220, freq: 50 },
  TN: { name: 'Tunisia', plugs: ['C','E'], voltage: 230, freq: 50 },
  DZ: { name: 'Algeria', plugs: ['C','F'], voltage: 230, freq: 50 },
  LY: { name: 'Libya', plugs: ['C','F','L'], voltage: 230, freq: 50 },
  SD: { name: 'Sudan', plugs: ['C','D'], voltage: 230, freq: 50 },
  ET: { name: 'Ethiopia', plugs: ['C','E','F','L'], voltage: 220, freq: 50 },
  KE: { name: 'Kenya', plugs: ['G'], voltage: 240, freq: 50 },
  UG: { name: 'Uganda', plugs: ['G'], voltage: 240, freq: 50 },
  TZ: { name: 'Tanzania', plugs: ['D','G'], voltage: 230, freq: 50 },
  RW: { name: 'Rwanda', plugs: ['C','J'], voltage: 230, freq: 50 },
  BI: { name: 'Burundi', plugs: ['C','E'], voltage: 220, freq: 50 },
  ZW: { name: 'Zimbabwe', plugs: ['D','G'], voltage: 240, freq: 50 },
  ZM: { name: 'Zambia', plugs: ['C','D','G'], voltage: 230, freq: 50 },
  MW: { name: 'Malawi', plugs: ['G'], voltage: 230, freq: 50 },
  MZ: { name: 'Mozambique', plugs: ['C','F','M'], voltage: 220, freq: 50 },
  BW: { name: 'Botswana', plugs: ['D','G','M'], voltage: 230, freq: 50 },
  NA: { name: 'Namibia', plugs: ['D','M'], voltage: 220, freq: 50 },
  ZA: { name: 'South Africa', plugs: ['M','N'], voltage: 230, freq: 50 },
  LS: { name: 'Lesotho', plugs: ['M'], voltage: 220, freq: 50 },
  SZ: { name: 'Eswatini', plugs: ['M'], voltage: 230, freq: 50 },
  AO: { name: 'Angola', plugs: ['C'], voltage: 220, freq: 50 },
  GH: { name: 'Ghana', plugs: ['D','G'], voltage: 230, freq: 50 },
  NG: { name: 'Nigeria', plugs: ['D','G'], voltage: 230, freq: 50 },
  SN: { name: 'Senegal', plugs: ['C','D','E','K'], voltage: 230, freq: 50 },
  CI: { name: "Côte d'Ivoire", plugs: ['C','E'], voltage: 230, freq: 50 },
  CM: { name: 'Cameroon', plugs: ['C','E'], voltage: 220, freq: 50 },
  CG: { name: 'Republic of the Congo', plugs: ['C','E'], voltage: 230, freq: 50 },
  CD: { name: 'DR Congo', plugs: ['C','D','E'], voltage: 220, freq: 50 },
  MG: { name: 'Madagascar', plugs: ['C','D','E','J','K'], voltage: 220, freq: 50 },
  MU: { name: 'Mauritius', plugs: ['C','G'], voltage: 230, freq: 50 },
  // Oceania
  AU: { name: 'Australia', plugs: ['I'], voltage: 230, freq: 50 },
  NZ: { name: 'New Zealand', plugs: ['I'], voltage: 230, freq: 50 },
  PG: { name: 'Papua New Guinea', plugs: ['I'], voltage: 240, freq: 50 },
  FJ: { name: 'Fiji', plugs: ['I'], voltage: 240, freq: 50 },
  // Caribbean
  CU: { name: 'Cuba', plugs: ['A','B','C','L'], voltage: 110, freq: 60 },
  DO: { name: 'Dominican Republic', plugs: ['A','B'], voltage: 110, freq: 60 },
  HT: { name: 'Haiti', plugs: ['A','B'], voltage: 110, freq: 60 },
  JM: { name: 'Jamaica', plugs: ['A','B'], voltage: 110, freq: 50 },
  BS: { name: 'Bahamas', plugs: ['A','B'], voltage: 120, freq: 60 },
  TT: { name: 'Trinidad and Tobago', plugs: ['A','B'], voltage: 115, freq: 60 },
  BB: { name: 'Barbados', plugs: ['A','B'], voltage: 115, freq: 50 },
  // Central Asia
  KZ: { name: 'Kazakhstan', plugs: ['C','F'], voltage: 220, freq: 50 },
  UZ: { name: 'Uzbekistan', plugs: ['C','F'], voltage: 220, freq: 50 },
  TM: { name: 'Turkmenistan', plugs: ['B','C','F'], voltage: 220, freq: 50 },
  KG: { name: 'Kyrgyzstan', plugs: ['C','F'], voltage: 220, freq: 50 },
  TJ: { name: 'Tajikistan', plugs: ['C','F','I'], voltage: 220, freq: 50 },
};

/* Plug type → short human description */
const PLUG_DESCRIPTIONS = {
  A: 'two flat pins (Type A, US/Japan)',
  B: 'two flat pins + ground (Type B, US/Japan)',
  C: 'two round pins, ungrounded (Type C, Europlug)',
  D: 'three round pins in triangle (Type D, India)',
  E: 'two round pins + side ground (Type E, France)',
  F: 'two round pins + side contacts (Type F, Schuko, Europe)',
  G: 'three rectangular blades (Type G, UK)',
  H: 'three round pins in line (Type H, Israel)',
  I: 'two angled pins + ground (Type I, AU/NZ/CN)',
  J: 'three round pins (Type J, Switzerland)',
  K: 'three round pins + side ground (Type K, Denmark)',
  L: 'three round pins in line (Type L, Italy)',
  M: 'large three round pins (Type M, South Africa)',
  N: 'two round pins + ground (Type N, Brazil)',
  O: 'three round pins (Type O, Thailand)',
};

/* Visa status constants for our small curated pairs */
const VISA_KNOWN = {
  // key format: "FROM_CC->TO_CC"
  // status: 'free' (visa-free / visa-waiver), 'eta' (eTA/eVisa waiver),
  //         'visa' (visa required), 'special' (special admin region w/ different rules)
  'US->JP': 'free', 'US->KR': 'free', 'US->GB': 'free', 'US->FR': 'free',
  'US->DE': 'free', 'US->ES': 'free', 'US->IT': 'free', 'US->NL': 'free',
  'US->PT': 'free', 'US->CH': 'free', 'US->IE': 'free', 'US->GR': 'free',
  'US->AT': 'free', 'US->BE': 'free', 'US->DK': 'free', 'US->FI': 'free',
  'US->IS': 'free', 'US->NO': 'free', 'US->SE': 'free', 'US->PL': 'free',
  'US->CZ': 'free', 'US->HU': 'free', 'US->SK': 'free', 'US->SI': 'free',
  'US->HR': 'free', 'US->BG': 'free', 'US->RO': 'free', 'US->EE': 'free',
  'US->LV': 'free', 'US->LT': 'free', 'US->LU': 'free', 'US->MT': 'free',
  'US->CY': 'free', 'US->AU': 'eta', 'US->CA': 'free',
  'US->CN': 'visa', 'US->RU': 'visa', 'US->IN': 'eta', 'US->BR': 'visa',
  'US->AR': 'free', 'US->CL': 'free', 'US->PE': 'free', 'US->CO': 'free',
  'US->MX': 'free', 'US->TH': 'free', 'US->VN': 'visa', 'US->PH': 'free',
  'US->ID': 'free', 'US->MY': 'free', 'US->SG': 'free', 'US->TW': 'free',
  'US->HK': 'free', 'US->TR': 'visa', 'US->AE': 'eta', 'US->SA': 'visa',
  'US->EG': 'visa', 'US->MA': 'free', 'US->ZA': 'free', 'US->KE': 'eta',
  'US->NZ': 'eta',

  'GB->JP': 'free', 'GB->KR': 'free', 'GB->US': 'eta', 'GB->FR': 'free',
  'GB->DE': 'free', 'GB->ES': 'free', 'GB->IT': 'free', 'GB->NL': 'free',
  'GB->PT': 'free', 'GB->CH': 'free', 'GB->IE': 'free', 'GB->AU': 'eta',
  'GB->CA': 'eta', 'GB->CN': 'visa', 'GB->RU': 'visa', 'GB->IN': 'eta',
  'GB->BR': 'visa', 'GB->AR': 'free', 'GB->CL': 'free', 'GB->PE': 'free',
  'GB->CO': 'free', 'GB->MX': 'free', 'GB->TH': 'free', 'GB->VN': 'visa',
  'GB->PH': 'free', 'GB->ID': 'free', 'GB->MY': 'free', 'GB->SG': 'free',
  'GB->TW': 'free', 'GB->HK': 'free', 'GB->TR': 'visa', 'GB->AE': 'eta',
  'GB->SA': 'visa', 'GB->EG': 'visa', 'GB->MA': 'free', 'GB->ZA': 'free',
  'GB->KE': 'eta', 'GB->NZ': 'eta',

  'CN->JP': 'visa', 'CN->KR': 'visa', 'CN->US': 'visa', 'CN->GB': 'visa',
  'CN->FR': 'visa', 'CN->DE': 'visa', 'CN->ES': 'visa', 'CN->IT': 'visa',
  'CN->NL': 'visa', 'CN->PT': 'visa', 'CN->CH': 'visa', 'CN->IE': 'visa',
  'CN->AU': 'visa', 'CN->CA': 'visa', 'CN->RU': 'free', 'CN->IN': 'visa',
  'CN->BR': 'visa', 'CN->AR': 'visa', 'CN->CL': 'visa', 'CN->PE': 'visa',
  'CN->CO': 'visa', 'CN->MX': 'visa', 'CN->TH': 'visa', 'CN->VN': 'free',
  'CN->PH': 'visa', 'CN->ID': 'free', 'CN->MY': 'free', 'CN->SG': 'free',
  'CN->TW': 'special', 'CN->HK': 'special', 'CN->MO': 'special',
  'CN->TR': 'visa', 'CN->AE': 'free', 'CN->SA': 'visa', 'CN->EG': 'visa',
  'CN->MA': 'visa', 'CN->ZA': 'visa', 'CN->KE': 'visa', 'CN->NZ': 'visa',

  'JP->US': 'free', 'JP->GB': 'free', 'JP->FR': 'free', 'JP->DE': 'free',
  'JP->ES': 'free', 'JP->IT': 'free', 'JP->NL': 'free', 'JP->PT': 'free',
  'JP->CH': 'free', 'JP->IE': 'free', 'JP->AU': 'eta', 'JP->CA': 'free',
  'JP->CN': 'visa', 'JP->KR': 'free', 'JP->RU': 'visa', 'JP->IN': 'eta',
  'JP->BR': 'visa', 'JP->AR': 'free', 'JP->CL': 'free', 'JP->PE': 'free',
  'JP->CO': 'free', 'JP->MX': 'free', 'JP->TH': 'free', 'JP->VN': 'free',
  'JP->PH': 'free', 'JP->ID': 'free', 'JP->MY': 'free', 'JP->SG': 'free',
  'JP->TW': 'free', 'JP->HK': 'free', 'JP->TR': 'visa', 'JP->AE': 'free',
  'JP->SA': 'visa', 'JP->EG': 'visa', 'JP->MA': 'free', 'JP->ZA': 'free',
  'JP->KE': 'eta', 'JP->NZ': 'eta',
};

/* Friendly label for each visa status */
const VISA_LABELS = {
  free: { label: 'Visa-free / visa-waiver', tone: 'good',
    detail: 'Most travelers from your country can enter for short tourist stays without a visa. Always double-check length of stay & conditions.' },
  eta: { label: 'eTA / eVisa waiver', tone: 'good',
    detail: 'You need a quick online authorization (Electronic Travel Authorization or eVisa), usually approved within hours. Apply before flying.' },
  visa: { label: 'Visa required', tone: 'warn',
    detail: 'You must obtain a visa before traveling. Apply at the destination embassy/consulate or via their official eVisa portal.' },
  special: { label: 'Special rules apply', tone: 'warn',
    detail: 'This route has special administrative rules (e.g. HK/Macau/Taiwan for mainland China passport holders). Confirm the latest entry policy.' },
};

/* ============================================================
   1. City autocomplete (Open-Meteo geocoding)
   A reusable factory so both the destination and departure city
   fields get the same behaviour with independent state.
   ============================================================ */
function attachCityAutocomplete(inputEl, suggestionsEl) {
  let debounceTimer = null;
  let activeIndex = -1;
  let lastResults = [];
  let picking = false;

  /* Clear cached lat/lon/metadata from the input's dataset. */
  function clearStoredCoords() {
    delete inputEl.dataset.lat;
    delete inputEl.dataset.lon;
    delete inputEl.dataset.country;
    delete inputEl.dataset.countryCode;
    delete inputEl.dataset.admin;
    delete inputEl.dataset.timezone;
    delete inputEl.dataset.savedName;
  }

  /* Store lat/lon/metadata along with the city name that produced them. */
  function storeCoords(r, saveAs) {
    if (!r) return;
    inputEl.dataset.lat = r.latitude;
    inputEl.dataset.lon = r.longitude;
    inputEl.dataset.country = r.country || '';
    inputEl.dataset.countryCode = r.country_code || '';
    inputEl.dataset.admin = r.admin1 || '';
    inputEl.dataset.timezone = r.timezone || '';
    inputEl.dataset.savedName = (saveAs || r.name || '').toLowerCase().trim();
  }

  function hideSuggestions() {
    suggestionsEl.hidden = true;
    suggestionsEl.innerHTML = '';
    activeIndex = -1;
  }

  function renderSuggestions(results) {
    if (!results.length) {
      suggestionsEl.innerHTML = `<li class="no-match">No matching cities. Try adding the country, e.g. "Springfield, US".</li>`;
      suggestionsEl.hidden = false;
      activeIndex = -1;
      return;
    }
    suggestionsEl.innerHTML = results.map((r, i) => `
      <li data-i="${i}">
        ${escapeHtml(r.name)}
        <small>${escapeHtml([r.admin1, r.country].filter(Boolean).join(', '))}</small>
      </li>`).join('');
    suggestionsEl.hidden = false;
    activeIndex = -1;
  }

  function updateActiveSuggestion() {
    [...suggestionsEl.children].forEach((li, i) =>
      li.classList.toggle('active', i === activeIndex));
  }

  function pickSuggestion(i) {
    const r = lastResults[i];
    if (!r) return;
    picking = true;
    inputEl.value = r.name;
    storeCoords(r, r.name);
    hideSuggestions();
    setTimeout(() => { picking = false; }, 180);
  }

  async function fetchCitySuggestions(query) {
    try {
      const url = `${GEO_URL}?name=${encodeURIComponent(query)}&count=15&language=en&format=json`;
      const res = await fetch(url);
      const data = await res.json();
      let results = data.results || [];
      results = rankCitySuggestions(results, query).slice(0, 6);
      lastResults = results;
      renderSuggestions(lastResults);
    } catch {
      hideSuggestions();
    }
  }

  // --- Event wiring ---
  inputEl.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = inputEl.value.trim();
    clearStoredCoords();
    if (q.length < 2) { hideSuggestions(); return; }
    debounceTimer = setTimeout(() => fetchCitySuggestions(q), 250);
  });

  suggestionsEl.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li || li.classList.contains('no-match')) return;
    pickSuggestion(Number(li.dataset.i));
  });

  inputEl.addEventListener('blur', () => {
    setTimeout(() => {
      if (inputEl.dataset.lat != null || picking) return;
      if (!lastResults.length) return;
      const valueNow = inputEl.value.trim().toLowerCase().split(',')[0].trim();
      if (!valueNow) return;
      const best = lastResults[0];
      if (best && (best.name || '').toLowerCase().startsWith(valueNow)) {
        storeCoords(best, best.name);
      }
    }, 150);
  });

  inputEl.addEventListener('keydown', (e) => {
    if (suggestionsEl.hidden || !lastResults.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % lastResults.length;
      updateActiveSuggestion();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + lastResults.length) % lastResults.length;
      updateActiveSuggestion();
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      pickSuggestion(activeIndex);
    } else if (e.key === 'Escape') {
      hideSuggestions();
    }
  });

  // Close suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!suggestionsEl.contains(e.target) && e.target !== inputEl) hideSuggestions();
  });

  return {
    clearStoredCoords,
    storeCoords,
    hideSuggestions,
    hasResults: () => lastResults.length > 0,
    topResult: () => lastResults[0] || null,
  };
}

/* Re-sort city suggestions so the most likely / most significant match is first. */
function rankCitySuggestions(results, rawQuery) {
  if (!results || !results.length) return [];
  const query = rawQuery.toLowerCase().trim();
  let countryHint = '';
  let nameOnly = query;
  const commaIdx = query.lastIndexOf(',');
  if (commaIdx > 0) {
    nameOnly = query.slice(0, commaIdx).trim();
    countryHint = query.slice(commaIdx + 1).trim();
  }

  const CAPITALS = new Set([
    'paris,fr','london,gb','tokyo,jp','rome,it','berlin,de','madrid,es',
    'new delhi,in','beijing,cn','seoul,kr','bangkok,th','sydney,au',
    'dubai,ae','toronto,ca','washington,us','amsterdam,nl','vienna,at',
    'lisbon,pt','athens,gr','brussels,be','oslo,no','stockholm,se',
    'copenhagen,dk','helsinki,fi','dublin,ie','prague,cz','budapest,hu',
    'warsaw,pl','istanbul,tr','moscow,ru','mexico city,mx','buenos aires,ar',
    'santiago,cl','lima,pe','cairo,eg','johannesburg,za','singapore,sg',
    'kuala lumpur,my','jakarta,id','manila,ph','reykjavik,is','zurich,ch',
    'geneva,ch','nairobi,ke','cape town,za','hong kong,hk','shanghai,cn',
    'taipei,tw','hanoi,vn','riyadh,sa','tehran,ir','baghdad,iq',
  ]);

  const score = (r, origIdx) => {
    let s = 0;
    const cc = (r.country_code || '').toLowerCase();
    const name = (r.name || '').toLowerCase();
    const admin = (r.admin1 || '').toLowerCase();
    const pop = typeof r.population === 'number' ? r.population : 0;

    if (r.capital === 'primary' || r.feature_code === 'PPLC') s += 1200;
    else if (CAPITALS.has(`${name},${cc}`) || CAPITALS.has(`${admin},${cc}`)) s += 1100;
    else if (r.capital && r.capital !== 'no') s += 350;

    if (pop >= 5_000_000) s += 500;
    else if (pop >= 1_000_000) s += 350;
    else if (pop >= 300_000) s += 220;
    else if (pop >= 100_000) s += 120;
    else if (pop >= 20_000) s += 40;

    const qName = nameOnly || query;
    if (name === qName) s += 300;
    else if (name.startsWith(qName)) s += 160;
    else if (name.includes(qName) || qName.includes(name)) s += 70;

    if (countryHint) {
      const ch = countryHint;
      const country = (r.country || '').toLowerCase();
      if (ch === cc || ch === country || country.startsWith(ch)
          || ch.startsWith(country.slice(0, 5))) s += 900;
    }

    s += Math.max(0, 24 - origIdx);
    return s;
  };

  return results
    .map((r, i) => ({ r, score: score(r, i), origIdx: i }))
    .sort((a, b) => b.score - a.score || a.origIdx - b.origIdx)
    .map((o) => o.r);
}

// Instantiate autocomplete on the destination city field
const destAutocomplete = attachCityAutocomplete(el.city, el.suggestions);

/* Populate the passport nationality dropdown from the COUNTRY_INFO map,
   sorted alphabetically by country name. */
(function populateNationality() {
  const entries = Object.entries(COUNTRY_INFO)
    .map(([cc, info]) => ({ cc, name: info.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const frag = document.createDocumentFragment();
  for (const { cc, name } of entries) {
    const opt = document.createElement('option');
    opt.value = cc;
    opt.textContent = name;
    frag.appendChild(opt);
  }
  el.nationality.appendChild(frag);
})();

/* ============================================================
   2. Form submission
   ============================================================ */
/* Wipe any previously-rendered results so they can't leak across submissions
   (e.g. the user submits Beijing, then a gibberish city — Beijing results must
   disappear). */
function clearResults() {
  el.results.hidden = true;
  el.locationName.textContent = '—';
  el.tripMeta.textContent = '—';
  el.wnTemp.textContent = '—';
  el.wnIcon.textContent = '⏳';
  el.wnDesc.textContent = 'Loading weather…';
  el.weatherStats.innerHTML = '';
  el.forecast.innerHTML = '';
  el.travelInfoCard.hidden = true;
  el.packingGroups.innerHTML = '';
  el.packingSummary.textContent = '—';
}

/* Validate that an input's cached coords still match its current text.
   Returns true if the dataset is fresh and can be used directly. */
function cachedCoordsValid(inputEl) {
  const savedName = inputEl.dataset.savedName;
  const nameNow = inputEl.value.trim().toLowerCase().split(',')[0].trim();
  return (
    inputEl.dataset.lat != null &&
    inputEl.dataset.lon != null &&
    savedName &&
    (savedName === nameNow || savedName.startsWith(nameNow) || nameNow.startsWith(savedName))
  );
}

el.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError();
  clearResults();

  const city = el.city.value.trim();
  const nationalityCC = el.nationality.value.trim().toUpperCase();
  const days = Math.min(30, Math.max(1, parseInt(el.days.value, 10) || 1));
  const purpose = el.purpose.value;
  const activitiesRaw = el.activities.value.trim();

  if (!city) return showError('Please enter a destination city.');

  setLoading(true);

  // --- Resolve destination coords ---
  const destCached = cachedCoordsValid(el.city);
  let coords = destCached
    ? { lat: el.city.dataset.lat, lon: el.city.dataset.lon }
    : { lat: undefined, lon: undefined };

  let place = {
    name: city,
    admin: destCached ? (el.city.dataset.admin || '') : '',
    country: destCached ? (el.city.dataset.country || '') : '',
    countryCode: destCached ? (el.city.dataset.countryCode || '') : '',
    timezone: destCached ? (el.city.dataset.timezone || '') : '',
  };

  if (!coords.lat || !coords.lon) {
    try {
      const geocoded = await geocodeCity(city);
      if (!geocoded) {
        setLoading(false);
        return showError(cityNotFoundMessage(city));
      }
      coords = { lat: geocoded.latitude, lon: geocoded.longitude };
      place = {
        name: geocoded.name,
        admin: geocoded.admin1 || '',
        country: geocoded.country || '',
        countryCode: geocoded.country_code || '',
        timezone: geocoded.timezone || '',
      };
      destAutocomplete.storeCoords(geocoded, geocoded.name);
    } catch (err) {
      setLoading(false);
      return showError('Could not look up the city. Check your connection and try again.');
    }
  }

  // --- Resolve nationality info (synchronous — straight from the dropdown) ---
  const fromInfo = resolveNationality(nationalityCC);

  try {
    const weather = await fetchWeather(coords.lat, coords.lon, days, place.timezone);
    renderWeather(place, weather, days, purpose, activitiesRaw);
    renderTravelInfo(place, fromInfo);
    renderPackingList(weather, days, purpose, activitiesRaw);
    el.results.hidden = false;
    el.results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    console.error(err);
    clearResults();
    showError('Could not fetch the weather forecast. Please try again shortly.');
  } finally {
    setLoading(false);
  }
});

/* Look up nationality info directly from the COUNTRY_INFO map.
   No geocoding needed — the dropdown's option value is the ISO country code. */
function resolveNationality(cc) {
  if (!cc) return null;
  const info = COUNTRY_INFO[cc];
  if (!info) return null;
  return {
    name: info.name,
    country: info.name,
    countryCode: cc,
  };
}

async function geocodeCity(query) {
  // Always pull a pool of candidates and re-rank so "Paris, France" beats the
  // US Paris towns even when the API returns the US ones first.
  const url = `${GEO_URL}?name=${encodeURIComponent(query)}&count=15&language=en&format=json`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.results || !data.results.length) return null;
  const ranked = rankCitySuggestions(data.results, query);
  return ranked[0] || null;
}

/* ============================================================
   3. Weather fetch (Open-Meteo)
   ============================================================ */
async function fetchWeather(lat, lon, days, timezone) {
  const today = new Date();
  const end = new Date();
  end.setDate(today.getDate() + Math.max(0, days - 1));
  const fmt = (d) => d.toISOString().slice(0, 10);

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    daily: [
      'weather_code', 'temperature_2m_max', 'temperature_2m_min',
      'precipitation_sum', 'precipitation_probability_max',
      'wind_speed_10m_max', 'uv_index_max', 'sunrise', 'sunset',
    ].join(','),
    current: ['temperature_2m', 'weather_code', 'relative_humidity_2m'].join(','),
    timezone: timezone || 'auto',
    start_date: fmt(today),
    end_date: fmt(end),
    wind_speed_unit: 'kmh',
  });

  const res = await fetch(`${FORECAST_URL}?${params}`);
  if (!res.ok) throw new Error(`Forecast request failed: ${res.status}`);
  return res.json();
}

/* ============================================================
   4. Render weather
   ============================================================ */
function renderWeather(place, weather, days, purpose, activities) {
  const d = weather.daily;
  const c = weather.current;

  const fullName = [place.name, place.admin, place.country].filter(Boolean).join(', ');
  el.locationName.textContent = fullName;

  const purposeLabel = el.purpose.options[el.purpose.selectedIndex].text;
  el.tripMeta.textContent = `${days} day${days > 1 ? 's' : ''} · ${purposeLabel}`;

  // Current
  el.wnTemp.textContent = `${Math.round(c.temperature_2m)}°`;
  el.wnIcon.textContent = weatherIcon(c.weather_code);
  el.wnDesc.textContent = weatherDescription(c.weather_code) + ` · ${Math.round(c.relative_humidity_2m)}% humidity`;

  // Aggregates over the trip
  const maxTemps = d.temperature_2m_max;
  const minTemps = d.temperature_2m_min;
  const avgHigh = avg(maxTemps);
  const avgLow = avg(minTemps);
  const rainDays = d.precipitation_sum.filter((p) => p >= 1).length;
  const maxUV = Math.max(...d.uv_index_max.map((v) => (v == null ? 0 : v)));
  const maxWind = Math.max(...d.wind_speed_10m_max);
  const totalRain = d.precipitation_sum.reduce((a, b) => a + (b || 0), 0);

  el.weatherStats.innerHTML = [
    stat('Avg high', `${Math.round(avgHigh)}°C`),
    stat('Avg low', `${Math.round(avgLow)}°C`),
    stat('Rainy days', `${rainDays} / ${days}`),
    stat('Total rain', `${totalRain.toFixed(0)} mm`),
    stat('Max UV', `${maxUV.toFixed(1)} ${uvLabel(maxUV)}`),
    stat('Max wind', `${Math.round(maxWind)} km/h`),
  ].join('');

  // Forecast strip
  el.forecast.innerHTML = d.time.map((t, i) => `
    <div class="day">
      <div class="d-name">${shortDay(t)}</div>
      <div class="d-icon">${weatherIcon(d.weather_code[i])}</div>
      <div class="d-hi">${Math.round(d.temperature_2m_max[i])}°</div>
      <div class="d-lo">${Math.round(d.temperature_2m_min[i])}°</div>
      <div class="d-rain">${Math.round(d.precipitation_probability_max[i] || 0)}% 💧</div>
    </div>`).join('');
}

const stat = (label, value) =>
  `<div class="stat"><div class="label">${label}</div><div class="value">${value}</div></div>`;

/* ============================================================
   5. Packing list engine
   ============================================================ */
function buildPackingList(weather, days, purpose, activitiesRaw) {
  const d = weather.daily;
  const avgHigh = avg(d.temperature_2m_max);
  const avgLow = avg(d.temperature_2m_min);
  const rainDays = d.precipitation_sum.filter((p) => p >= 1).length;
  const maxUV = Math.max(...d.uv_index_max.map((v) => (v == null ? 0 : v)));
  const activities = parseActivities(activitiesRaw);

  const has = (k) => activities.has(k);
  const qty = (n) => ({ qty: n > 1 ? `×${n}` : '' });

  const groups = {};
  const add = (group, icon, name, n = 1) => {
    if (n === 0) return; // count of 0 means "don't pack this"
    if (!groups[group]) groups[group] = { icon, items: [] };
    const g = groups[group];
    if (g.items.some((it) => it.name === name)) return;
    g.items.push({ name, ...qty(n) });
  };

  /* --- Essentials (always) --- */
  add('Documents & Essentials', '🪪', 'Passport / ID');
  add('Documents & Essentials', '🪪', 'Wallet (cards + local cash)');
  add('Documents & Essentials', '🪪', 'Phone + charger + power bank');
  add('Documents & Essentials', '🪪', 'Travel insurance documents');
  add('Documents & Essentials', '🪪', 'Headphones / earbuds');
  add('Documents & Essentials', '🪪', 'Reusable water bottle');
  if (needsAdapter()) add('Documents & Essentials', '🪪', 'Universal power adapter');

  /* --- Clothing sized by trip length --- */
  const shirts = Math.min(days + 1, 10);
  const underwear = days + 1;
  const socks = days + 1;
  const pants = Math.max(2, Math.ceil(days / 2));

  if (avgHigh >= 25) {
    add('Clothing', '👕', 'T-shirts / short sleeves', shirts);
    add('Clothing', '👕', 'Shorts', Math.max(2, Math.ceil(days / 2)));
    add('Clothing', '👕', 'Light breathable pants', pants);
    add('Clothing', '👕', 'Light sleepwear');
  } else if (avgHigh >= 15) {
    add('Clothing', '👕', 'T-shirts / tops', shirts);
    add('Clothing', '👕', 'Long pants', pants);
    add('Clothing', '👕', 'Light long-sleeve layer', 1);
    add('Clothing', '👕', 'Light jacket or cardigan', 1);
    add('Clothing', '👕', 'Sleepwear');
  } else if (avgHigh >= 5) {
    add('Clothing', '👕', 'Long-sleeve shirts', shirts);
    add('Clothing', '👕', 'Warm pants / jeans', pants);
    add('Clothing', '👕', 'Sweater / fleece', 2);
    add('Clothing', '👕', 'Insulated jacket', 1);
    add('Clothing', '👕', 'Thermal base layer', 2);
    add('Clothing', '👕', 'Warm sleepwear');
  } else {
    add('Clothing', '👕', 'Thermal base layers', shirts);
    add('Clothing', '👕', 'Insulated pants', pants);
    add('Clothing', '👕', 'Heavy winter coat', 1);
    add('Clothing', '👕', 'Sweater / fleece', 2);
    add('Clothing', '👕', 'Warm sleepwear');
  }

  add('Clothing', '🩲', 'Underwear', underwear);
  add('Clothing', '🧦', 'Socks', socks);

  /* --- Footwear --- */
  if (avgHigh >= 20 && !has('hiking')) {
    add('Footwear', '👟', 'Comfortable walking shoes', 1);
    add('Footwear', '🩴', 'Sandals / flip-flops', 1);
  } else {
    add('Footwear', '👟', 'Closed walking shoes', 1);
  }
  if (rainDays >= 1) add('Footwear', '🌧️', 'Waterproof / quick-dry shoes', 1);
  if (avgHigh < 5) add('Footwear', '🥾', 'Warm boots', 1);
  if (has('hiking')) add('Footwear', '🥾', 'Hiking boots', 1);
  if (has('swimming') || has('beach')) add('Footwear', '🩴', 'Beach sandals', 1);

  /* --- Toiletries --- */
  add('Toiletries', '🪥', 'Toothbrush + toothpaste');
  add('Toiletries', '🧴', 'Deodorant');
  add('Toiletries', '🧼', 'Soap / body wash');
  add('Toiletries', '🪮', 'Hairbrush / comb');
  add('Toiletries', '🧴', 'Shampoo + conditioner');
  add('Toiletries', '🧴', 'Sunscreen (SPF 30+)', maxUV >= 6 ? 1 : 0);
  add('Toiletries', '🪣', 'Towel (quick-dry)', 1);
  add('Toiletries', '🧻', 'Tissues / wet wipes');
  if (purpose !== 'business') add('Toiletries', '💊', 'Basic first-aid + meds');
  add('Toiletries', '🪒', 'Razor + shaving kit');

  /* --- Weather-specific --- */
  if (maxUV >= 6) {
    add('Weather Gear', '🧴', 'High-SPF sunscreen', 1);
    add('Weather Gear', '🕶️', 'Sunglasses (UV)', 1);
  }
  if (avgHigh >= 25) {
    add('Weather Gear', '👒', 'Sun hat / cap', 1);
    add('Weather Gear', '🧊', 'Cooling towel', 1);
  }
  if (rainDays >= 1) {
    add('Weather Gear', '☂️', 'Umbrella', 1);
    add('Weather Gear', '🧥', 'Rain jacket', 1);
    add('Weather Gear', '🛍️', 'Dry bag / ziplocks', 1);
  }
  if (avgLow < 5) {
    add('Weather Gear', '🧤', 'Gloves', 1);
    add('Weather Gear', '🧣', 'Scarf', 1);
    add('Weather Gear', '🎩', 'Beanie / warm hat', 1);
  }
  if (d.temperature_2m_min.some((t) => t <= 0)) {
    add('Weather Gear', '🥾', 'Snow/ice grip accessories', 1);
  }

  /* --- Purpose-based --- */
  if (purpose === 'business') {
    add('Trip-Specific', '💼', 'Formal outfit', Math.max(1, Math.ceil(days / 2)));
    add('Trip-Specific', '👞', 'Dress shoes', 1);
    add('Trip-Specific', '💻', 'Laptop + charger', 1);
    add('Trip-Specific', '📓', 'Notebook + pens', 1);
    add('Trip-Specific', '💳', 'Business cards', 1);
    add('Trip-Specific', '👔', 'Tie / formal accessories', 1);
  }
  if (purpose === 'beach') {
    add('Trip-Specific', '👙', 'Swimwear', 2);
    add('Trip-Specific', '🏖️', 'Beach towel', 1);
    add('Trip-Specific', '🕶️', 'Sunglasses', 1);
    add('Trip-Specific', '🧴', 'Reef-safe sunscreen', 1);
    add('Trip-Specific', '🩴', 'Flip-flops', 1);
  }
  if (purpose === 'adventure' || purpose === 'backpacking') {
    add('Trip-Specific', '🎒', 'Daypack / backpack', 1);
    add('Trip-Specific', '💧', 'Hydration pack / large bottle', 1);
    add('Trip-Specific', '🔦', 'Headlamp / flashlight', 1);
    add('Trip-Specific', '🧭', 'Map / offline GPS', 1);
    add('Trip-Specific', '🪢', 'Multipurpose tool', 1);
    add('Trip-Specific', '🩹', 'First-aid kit', 1);
  }
  if (purpose === 'backpacking') {
    add('Trip-Specific', '🧳', 'Packing cubes', 1);
    add('Trip-Specific', '🔒', 'TSA padlock', 1);
    add('Trip-Specific', '🧺', 'Quick-dry travel towel', 1);
  }
  if (purpose === 'family') {
    add('Trip-Specific', '🎁', 'Small gifts', 1);
    add('Trip-Specific', '🎮', 'Travel games / entertainment', 1);
  }

  /* --- Activities (catalog-driven; each recognized activity is its own group) --- */
  for (const act of activities.list) {
    for (const [name, n] of act.items) add(act.label, act.icon, name, n);
  }
  // Some activities also influence the Electronics section
  const wantsLaptop = purpose === 'business' || has('business-work') || has('photography');

  /* --- Electronics --- */
  add('Electronics', '🔌', 'Phone charger + cable', 1);
  if (wantsLaptop) {
    add('Electronics', '💻', 'Laptop + charger', 1);
  }
  add('Electronics', '🎧', 'Headphones', 1);
  if (days >= 4) add('Electronics', '🔋', 'Power bank', 1);
  add('Electronics', '🌍', 'Offline maps / translation app', 1);

  // Compose summary
  const totalItems = Object.values(groups).reduce((sum, g) => sum + g.items.length, 0);
  const climate =
    avgHigh >= 25 ? 'warm/hot' : avgHigh >= 15 ? 'mild' : avgHigh >= 5 ? 'cool' : 'cold';
  const recognizedCount = activities.list.length;
  const unknownNote = activities.unknown.length
    ? ` Didn't recognize: ${activities.unknown.join(', ')}.`
    : '';
  const summary = `Trip averages ${Math.round(avgHigh)}°C / ${Math.round(avgLow)}°C (${climate})${
    rainDays ? `, ${rainDays} rainy day${rainDays > 1 ? 's' : ''}` : ', dry'
  }. ${recognizedCount} activit${recognizedCount === 1 ? 'y' : 'ies'} matched · ${totalItems} items across ${Object.keys(groups).length} categories.${unknownNote}`;

  return { groups, summary };
}

function parseActivities(raw) {
  // Returns { has(id), list: [activity objects], unknown: [strings] }
  const tokens = (raw || '')
    .toLowerCase()
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const matched = new Map(); // id -> activity object (preserve insertion order)
  const unknown = [];

  const norm = (s) => s.replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const variants = (s) => {
    const out = new Set([s]);
    if (s.endsWith('es')) out.add(s.slice(0, -2));
    if (s.endsWith('s')) out.add(s.slice(0, -1));
    if (!s.endsWith('s')) out.add(s + 's');
    return out;
  };

  for (const token of tokens) {
    const t = norm(token);
    if (!t) continue;
    let found = null;
    for (const act of ACTIVITY_CATALOG) {
      const candidates = [act.id, act.label.toLowerCase(), ...act.aliases].map(norm);
      const hit = candidates.some((c) => variants(t).has(c) || t.includes(c) || c.includes(t));
      if (hit) { found = act; break; }
    }
    if (found) matched.set(found.id, found);
    else unknown.push(token);
  }

  return {
    has: (id) => matched.has(id),
    list: [...matched.values()],
    unknown,
  };
}

/* ============================================================
   5b. Render travel info (power adapter + visa)
   ============================================================ */
function renderTravelInfo(place, fromInfo) {
  const destCC = (place.countryCode || '').toUpperCase();
  const destInfo = COUNTRY_INFO[destCC];

  let hasAnyInfo = false;
  let powerHtml = '';
  let visaHtml = '';

  // --- Power / adapter ---
  if (!destInfo) {
    powerHtml = `<p class="muted">No plug data on file for ${escapeHtml(place.country || destCC || 'this destination')}.</p>`;
  } else if (!fromInfo || !fromInfo.countryCode) {
    // Destination known, but no departure city — just describe destination.
    powerHtml = `
      <p><strong>${escapeHtml(destInfo.name)}</strong> uses <strong>${destInfo.plugs.join(', ')}</strong> sockets
      at <strong>${destInfo.voltage} V / ${destInfo.freq} Hz</strong>.</p>
      <ul class="plug-list">
        ${destInfo.plugs.map((p) => `<li><span class="plug-tag">Type ${p}</span> ${escapeHtml(PLUG_DESCRIPTIONS[p] || '')}</li>`).join('')}
      </ul>
      <p class="muted">Select your passport nationality above to see if you need an adapter.</p>`;
    hasAnyInfo = true;
  } else {
    const fromCountry = COUNTRY_INFO[fromInfo.countryCode];
    if (!fromCountry) {
      powerHtml = `
        <p><strong>${escapeHtml(destInfo.name)}</strong> uses <strong>${destInfo.plugs.join(', ')}</strong> sockets
        at <strong>${destInfo.voltage} V / ${destInfo.freq} Hz</strong>.</p>
        <ul class="plug-list">
          ${destInfo.plugs.map((p) => `<li><span class="plug-tag">Type ${p}</span> ${escapeHtml(PLUG_DESCRIPTIONS[p] || '')}</li>`).join('')}
        </ul>`;
    } else {
      // Compute plug compatibility: a Type X plug fits if destination accepts X.
      // Some plugs are physically compatible (e.g. Type C fits Type F/E/L sockets).
      const COMPAT = {
        // destination plug types that also accept Type C (Europlug) input
        F: ['C','F'], E: ['C','E'], L: ['C','L'], K: ['C','K'],
        // destination types that accept Type A input
        B: ['A','B'],
        // destination types that accept Type G (no other plug fits)
        G: ['G'],
        // destination types that accept Type I
        I: ['I'],
      };
      const acceptsType = (destPlug, inputPlug) => {
        const accepted = COMPAT[destPlug] || [destPlug];
        return accepted.includes(inputPlug);
      };

      const homePlugs = fromCountry.plugs;
      const destPlugs = destInfo.plugs;
      const anyHomePlugFitsDest = homePlugs.some((hp) =>
        destPlugs.some((dp) => acceptsType(dp, hp)));

      const voltageDiffers = fromCountry.voltage !== destInfo.voltage;
      const freqDiffers = fromCountry.freq !== destInfo.freq;

      // Plugs the traveler needs at the destination that they don't have at home
      const neededAdapterTypes = destPlugs.filter((dp) =>
        !homePlugs.some((hp) => acceptsType(dp, hp)));

      let headline;
      if (anyHomePlugFitsDest && !voltageDiffers && !freqDiffers) {
        headline = `<p class="tone-good"><strong>✓ No adapter needed.</strong> Your ${escapeHtml(fromCountry.name)} plugs work directly in ${escapeHtml(destInfo.name)}.</p>`;
      } else if (anyHomePlugFitsDest && (voltageDiffers || freqDiffers)) {
        headline = `<p class="tone-warn"><strong>⚠ Plug fits, but voltage/frequency differs.</strong> Check your device is rated for ${destInfo.voltage} V / ${destInfo.freq} Hz.</p>`;
      } else {
        headline = `<p class="tone-warn"><strong>⚠ Adapter required.</strong> ${escapeHtml(fromCountry.name)} plugs won't fit ${escapeHtml(destInfo.name)} sockets.</p>`;
      }

      const neededAdapters = neededAdapterTypes.length
        ? `<p>Bring a universal adapter, or a specific <strong>Type ${neededAdapterTypes.join(' / ')}</strong> adapter.</p>`
        : '';

      powerHtml = `
        <div class="power-compare">
          <div class="power-side">
            <div class="ps-label">From · ${escapeHtml(fromCountry.name)}</div>
            <div class="ps-plugs">${fromCountry.plugs.map((p) => `<span class="plug-tag">Type ${p}</span>`).join(' ')}</div>
            <div class="ps-elec">${fromCountry.voltage} V · ${fromCountry.freq} Hz</div>
          </div>
          <div class="power-arrow">→</div>
          <div class="power-side">
            <div class="ps-label">To · ${escapeHtml(destInfo.name)}</div>
            <div class="ps-plugs">${destInfo.plugs.map((p) => `<span class="plug-tag">Type ${p}</span>`).join(' ')}</div>
            <div class="ps-elec">${destInfo.voltage} V · ${destInfo.freq} Hz</div>
          </div>
        </div>
        ${headline}
        ${neededAdapters}
        <ul class="plug-list">
          ${destInfo.plugs.map((p) => `<li><span class="plug-tag">Type ${p}</span> ${escapeHtml(PLUG_DESCRIPTIONS[p] || '')}</li>`).join('')}
        </ul>`;
    }
    hasAnyInfo = true;
  }

  // --- Visa ---
  if (fromInfo && fromInfo.countryCode && destCC) {
    const key = `${fromInfo.countryCode}->${destCC}`;
    const status = VISA_KNOWN[key];
    const fromName = COUNTRY_INFO[fromInfo.countryCode]?.name || fromInfo.name || fromInfo.country;
    const destName = destInfo?.name || place.country || destCC;
    const visaLink = `https://www.iatatravelcentre.com/passport-visa-health-travel-document-requirements.htm`;

    if (status) {
      const v = VISA_LABELS[status];
      visaHtml = `
        <p class="tone-${v.tone}"><strong>${v.label}:</strong> ${escapeHtml(fromName)} → ${escapeHtml(destName)}</p>
        <p class="visa-detail">${escapeHtml(v.detail)}</p>`;
    } else {
      visaHtml = `
        <p class="tone-neutral"><strong>Visa status unknown for this route</strong> (${escapeHtml(fromName)} → ${escapeHtml(destName)}).</p>
        <p class="visa-detail">Check official sources before traveling.</p>`;
    }
    visaHtml += `<p><a class="visa-link" href="${visaLink}" target="_blank" rel="noopener">↗ Check exact requirements on IATA Travel Centre</a></p>`;
    hasAnyInfo = true;
  } else if (destCC) {
    const destName = destInfo?.name || place.country || destCC;
    visaHtml = `
      <p class="muted">Select your passport nationality above to get a visa hint.</p>
      <p><a class="visa-link" href="https://www.iatatravelcentre.com/passport-visa-health-travel-document-requirements.htm" target="_blank" rel="noopener">↗ Check requirements on IATA Travel Centre</a></p>`;
    hasAnyInfo = true;
  }

  if (!hasAnyInfo) {
    el.travelInfoCard.hidden = true;
    return;
  }

  el.powerInfoContent.innerHTML = powerHtml || '<p class="muted">—</p>';
  el.visaInfoContent.innerHTML = visaHtml || '<p class="muted">—</p>';
  el.travelInfoCard.hidden = false;
}

/* ============================================================
   6. Render packing list
   ============================================================ */
function renderPackingList(weather, days, purpose, activities) {
  const { groups, summary } = buildPackingList(weather, days, purpose, activities);
  el.packingSummary.textContent = summary;

  el.packingGroups.innerHTML = Object.entries(groups).map(([name, g]) => `
    <div class="group">
      <h3>${g.icon} ${escapeHtml(name)}</h3>
      <ul>
        ${g.items.map((it) => `
          <li>
            <span class="check" role="checkbox" tabindex="0"></span>
            <span class="item-text">${escapeHtml(it.name)}</span>
            ${it.qty ? `<span class="qty">${escapeHtml(it.qty)}</span>` : ''}
          </li>`).join('')}
      </ul>
    </div>`).join('');

  // Wire checkboxes
  el.packingGroups.querySelectorAll('.group li').forEach((li) => {
    const toggle = () => li.classList.toggle('done');
    li.querySelector('.check').addEventListener('click', toggle);
    li.querySelector('.check').addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
    });
  });
}

/* ============================================================
   7. Helpers — weather codes, formatting
   ============================================================ */
function weatherIcon(code) {
  if (code == null) return '🌡️';
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 57) return '🌦️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '🌨️';
  if (code <= 82) return '🌦️';
  if (code <= 86) return '🌨️';
  if (code >= 95) return '⛈️';
  return '🌡️';
}

function weatherDescription(code) {
  const map = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Rime fog',
    51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
    56: 'Freezing drizzle', 57: 'Heavy freezing drizzle',
    61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
    66: 'Freezing rain', 67: 'Heavy freezing rain',
    71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
    80: 'Light showers', 81: 'Showers', 82: 'Violent showers',
    85: 'Snow showers', 86: 'Heavy snow showers',
    95: 'Thunderstorm', 96: 'Thunderstorm + hail', 99: 'Severe thunderstorm',
  };
  return map[code] != null ? map[code] : '—';
}

function uvLabel(uv) {
  if (uv < 3) return '(low)';
  if (uv < 6) return '(mod)';
  if (uv < 8) return '(high)';
  if (uv < 11) return '(very high)';
  return '(extreme)';
}

function shortDay(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en', { weekday: 'short' });
}

function avg(arr) {
  const vals = arr.filter((v) => v != null && !Number.isNaN(v));
  if (!vals.length) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function needsAdapter() {
  // Heuristic — recommend an adapter since many destinations differ.
  return true;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/* ============================================================
   8. UI state helpers
   ============================================================ */
function setLoading(on) {
  el.submitBtn.disabled = on;
  el.spinner.hidden = !on;
  el.btnLabel.textContent = on ? 'Checking weather…' : 'Get weather & packing list';
}

function showError(msg) {
  // msg may be a plain string or an HTML string (when tips are passed)
  el.errorMessage.innerHTML = msg;
  el.errorCard.hidden = false;
}
function hideError() {
  el.errorCard.hidden = true;
}

/* Build a helpful "city not recognized" message with actionable tips */
function cityNotFoundMessage(city) {
  const safeCity = escapeHtml(city);
  const tips = [
    'Check the spelling of the city name.',
    'Add the country or region, e.g. "Paris, France" or "Cairo, Egypt".',
    'Use the city\u2019s English or common international name.',
    'Try a larger nearby city if your destination is a small town.',
  ];
  return `
    <strong>We couldn\u2019t find \u201C${safeCity}\u201D in our city database.</strong>
    <ul class="error-tips">
      ${tips.map((t) => `<li>${t}</li>`).join('')}
    </ul>
    <span class="error-hint">Tip: as you type, pick a city from the suggestion list to guarantee a match.</span>
  `;
}

/* ============================================================
   9. Share / Export handlers
   - Copy as plain text
   - Print / Save as PDF (print CSS hides everything except the results)
   - Shareable URL (#trip=base64-encoded form) — opens directly to the same list
   ============================================================ */
function buildShareableURL() {
  const tripData = {
    nationality: el.nationality.value,
    city: el.city.value.trim(),
    days: el.days.value.trim(),
    purpose: el.purpose.value,
    activities: el.activities.value.trim(),
  };
  // Strip empty fields to keep URL short
  Object.keys(tripData).forEach((k) => {
    if (tripData[k] === '' || tripData[k] == null) delete tripData[k];
  });
  const json = JSON.stringify(tripData);
  // encodeURIComponent + btoa for a URL-safe base64 string
  const encoded = btoa(unescape(encodeURIComponent(json)));
  const base = window.location.href.split('#')[0];
  return `${base}#trip=${encoded}`;
}

function applySharedTripFromHash() {
  if (!window.location.hash.startsWith('#trip=')) return false;
  try {
    const encoded = window.location.hash.slice('#trip='.length);
    const json = decodeURIComponent(escape(atob(encoded)));
    const data = JSON.parse(json);
    if (data.nationality != null) el.nationality.value = data.nationality;
    if (data.city != null) el.city.value = data.city;
    if (data.days != null) el.days.value = data.days;
    if (data.purpose != null) el.purpose.value = data.purpose;
    if (data.activities != null) el.activities.value = data.activities;
    return true;
  } catch {
    return false;
  }
}

async function flashButton(btn, label) {
  const orig = btn.textContent;
  btn.textContent = label;
  btn.classList.add('flash');
  setTimeout(() => { btn.textContent = orig; btn.classList.remove('flash'); }, 1600);
}

function packingListAsText() {
  const lines = [];
  const loc = el.locationName.textContent;
  const meta = el.tripMeta.textContent;
  lines.push(`PackWise — ${loc}`);
  lines.push(meta);
  lines.push('');
  lines.push(el.packingSummary.textContent);
  lines.push('');
  el.packingGroups.querySelectorAll('.group').forEach((group) => {
    const heading = group.querySelector('h3')?.textContent?.trim();
    if (!heading) return;
    lines.push(`── ${heading} ──`);
    group.querySelectorAll('li').forEach((li) => {
      const name = li.querySelector('.item-text')?.textContent?.trim() || '';
      const qty = li.querySelector('.qty')?.textContent?.trim() || '';
      const mark = li.classList.contains('done') ? '[x]' : '[ ]';
      lines.push(`  ${mark} ${name}${qty ? `  ${qty}` : ''}`);
    });
    lines.push('');
  });
  return lines.join('\n');
}

async function handleCopy() {
  const text = packingListAsText();
  try {
    await navigator.clipboard.writeText(text);
    flashButton(el.btnCopy, '✓ Copied');
  } catch {
    // Fallback: select-and-copy via a temporary textarea
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); flashButton(el.btnCopy, '✓ Copied'); }
    catch { flashButton(el.btnCopy, '✗ Failed'); }
    document.body.removeChild(ta);
  }
}

async function handleShare() {
  const url = buildShareableURL();
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'PackWise trip',
        text: `Packing list for ${el.locationName.textContent}`,
        url,
      });
      flashButton(el.btnShare, '✓ Shared');
      return;
    } catch { /* user cancelled — fall through to clipboard */ }
  }
  try {
    await navigator.clipboard.writeText(url);
    flashButton(el.btnShare, '✓ Link copied');
    return;
  } catch { /* clipboard API unavailable — fall through to visible field */ }
  // Last-resort fallback: show the URL in a selectable text field so the
  // user can manually copy it. prompt() is not supported in some browsers
  // (e.g. headless / sandboxed environments) so we avoid it.
  showShareUrlField(url);
  flashButton(el.btnShare, '↓ Link below');
}

/* Render a visible, selectable text field containing the share URL. */
function showShareUrlField(url) {
  let field = document.getElementById('shareUrlField');
  if (!field) {
    field = document.createElement('div');
    field.id = 'shareUrlField';
    field.className = 'share-url-field';
    el.btnShare.parentElement.insertAdjacentElement('afterend', field);
  }
  field.innerHTML = `
    <label>Share this link:</label>
    <input type="text" readonly value="${escapeHtml(url)}" onclick="this.select()" />
  `;
  field.hidden = false;
}

function handlePrint() {
  window.print();
}

el.btnCopy.addEventListener('click', handleCopy);
el.btnShare.addEventListener('click', handleShare);
el.btnPrint.addEventListener('click', handlePrint);

/* On page load: if a shared trip is in the URL hash, prefill the form and
   auto-submit so the recipient sees the same packing list immediately.
   The script tag is at the end of <body>, so the DOM is already parsed —
   we call this directly instead of waiting for DOMContentLoaded (which
   may have already fired by the time the listener is registered). */
if (applySharedTripFromHash()) {
  // Slight delay so the autocomplete + ranking modules are fully wired
  setTimeout(() => el.form.requestSubmit(), 200);
}
