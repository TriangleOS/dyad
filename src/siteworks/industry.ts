// Siteworks Desktop: industry knowledge and the per-build hero brief.
// Everything here is pure, so the same inputs plus the same nonce give the same brief.

export interface IndustryProfile {
  key: string;
  /** Services businesses in this trade commonly offer. The person ticks the ones this business offers. */
  services: string[];
  /** Visual motifs that suit the trade, used to inspire the hero. */
  motifs: string[];
  /** Moods that suit the trade. */
  moods: string[];
}

const P = (
  key: string,
  services: string[],
  motifs: string[],
  moods: string[],
): IndustryProfile => ({
  key,
  services,
  motifs,
  moods,
});

const PROFILES: { match: RegExp; profile: IndustryProfile }[] = [
  {
    match: /plumb|heating|boiler|gas engineer/i,
    profile: P(
      "plumbing",
      [
        "Emergency plumbing",
        "Boiler installation",
        "Boiler servicing and repair",
        "Central heating",
        "Bathroom installation",
        "Leak detection and repair",
        "Drain unblocking",
        "Landlord gas safety certificates",
      ],
      [
        "flowing water lines",
        "copper pipework geometry",
        "ripples",
        "a pressure gauge dial",
      ],
      ["dependable", "fast-response", "clean and modern"],
    ),
  },
  {
    match: /electric/i,
    profile: P(
      "electrical",
      [
        "Rewiring",
        "Fuse board upgrades",
        "EICR inspections",
        "EV charger installation",
        "Lighting installation",
        "Fault finding",
        "Emergency call-outs",
        "Smart home and security",
      ],
      [
        "circuit traces",
        "a glowing filament",
        "pulse lines",
        "switch-plate grids",
      ],
      ["precise", "safe and certified", "bright and energetic"],
    ),
  },
  {
    match: /roof/i,
    profile: P(
      "roofing",
      [
        "Roof repairs",
        "New roofs",
        "Flat roofing",
        "Guttering and fascias",
        "Chimney repairs",
        "Roof inspections",
        "Leadwork",
        "Storm damage repairs",
      ],
      [
        "layered tile rhythm",
        "roof pitch angles",
        "a skyline silhouette",
        "slate texture",
      ],
      ["sturdy", "weatherproof", "traditional craft"],
    ),
  },
  {
    match: /build|construct|extension|loft|renovat/i,
    profile: P(
      "building",
      [
        "Extensions",
        "Loft conversions",
        "Renovations",
        "Kitchens",
        "Bathrooms",
        "Brickwork",
        "Groundworks",
        "Project management",
      ],
      [
        "blueprint grid lines",
        "stacked brick courses",
        "a measuring tape",
        "isometric blocks",
      ],
      ["solid", "architectural", "ambitious"],
    ),
  },
  {
    match: /clean/i,
    profile: P(
      "cleaning",
      [
        "Domestic cleaning",
        "End of tenancy cleaning",
        "Office cleaning",
        "Deep cleaning",
        "Carpet cleaning",
        "Window cleaning",
        "After-builders cleaning",
        "Oven cleaning",
      ],
      ["soft bubbles", "a sparkle glint", "sweeping arcs", "fresh gradients"],
      ["fresh", "calm", "trustworthy"],
    ),
  },
  {
    match: /garden|landscap|tree|lawn/i,
    profile: P(
      "landscaping",
      [
        "Garden design",
        "Landscaping",
        "Lawn care",
        "Hedge trimming",
        "Tree surgery",
        "Patios and paving",
        "Fencing",
        "Garden clearance",
      ],
      ["leaf veins", "contour lines", "dappled light", "organic curves"],
      ["natural", "earthy", "seasonal"],
    ),
  },
  {
    match: /mechanic|garage|car repair|mot|auto/i,
    profile: P(
      "motor",
      [
        "MOT testing",
        "Servicing",
        "Diagnostics",
        "Brakes and clutches",
        "Tyres",
        "Air conditioning",
        "Exhausts",
        "Timing belts",
      ],
      [
        "tyre tread patterns",
        "a rev counter",
        "speed lines",
        "bolt-head hexagons",
      ],
      ["mechanical", "honest", "high-octane"],
    ),
  },
  {
    match: /solicitor|law|legal|barrister/i,
    profile: P(
      "legal",
      [
        "Conveyancing",
        "Wills and probate",
        "Family law",
        "Employment law",
        "Commercial law",
        "Dispute resolution",
        "Lasting powers of attorney",
        "Immigration law",
      ],
      ["fine serif monograms", "column rhythm", "paper grain", "ruled lines"],
      ["authoritative", "discreet", "established"],
    ),
  },
  {
    match: /account|bookkeep|tax/i,
    profile: P(
      "accounting",
      [
        "Accounts preparation",
        "Tax returns",
        "Bookkeeping",
        "Payroll",
        "VAT returns",
        "Company formation",
        "Business advice",
        "Making Tax Digital",
      ],
      [
        "ledger grids",
        "rising chart lines",
        "precise number columns",
        "balanced shapes",
      ],
      ["precise", "reassuring", "forward-looking"],
    ),
  },
  {
    match: /dent/i,
    profile: P(
      "dental",
      [
        "Check-ups",
        "Hygiene",
        "Teeth whitening",
        "Invisalign and aligners",
        "Implants",
        "Emergency dental care",
        "Cosmetic dentistry",
        "Children's dentistry",
      ],
      [
        "soft rounded forms",
        "a smile curve",
        "clinical white space",
        "gentle gradients",
      ],
      ["gentle", "clinical but warm", "bright"],
    ),
  },
  {
    match: /hair|salon|barber|beauty|nail|spa/i,
    profile: P(
      "beauty",
      [
        "Cuts and styling",
        "Colouring",
        "Treatments",
        "Bridal and occasions",
        "Beard trims",
        "Nails",
        "Facials",
        "Gift vouchers",
      ],
      [
        "flowing strands",
        "mirror reflections",
        "brush strokes",
        "editorial cropping",
      ],
      ["stylish", "editorial", "indulgent"],
    ),
  },
  {
    match: /restaurant|cafe|café|bistro|takeaway|bakery|pub|bar\b/i,
    profile: P(
      "hospitality",
      [
        "Dine in",
        "Takeaway",
        "Breakfast and brunch",
        "Lunch",
        "Evening menu",
        "Private dining and events",
        "Catering",
        "Gift vouchers",
      ],
      [
        "steam curls",
        "hand-drawn menu lettering",
        "table-top overhead geometry",
        "warm light pools",
      ],
      ["inviting", "warm", "lively"],
    ),
  },
  {
    match: /gym|fitness|personal train|yoga|pilates/i,
    profile: P(
      "fitness",
      [
        "Personal training",
        "Group classes",
        "Memberships",
        "Nutrition coaching",
        "Strength and conditioning",
        "Online coaching",
        "Yoga",
        "Pilates",
      ],
      [
        "motion blur streaks",
        "bold diagonal cuts",
        "heartbeat lines",
        "stacked weight plates",
      ],
      ["energetic", "bold", "motivating"],
    ),
  },
  {
    match: /estate agent|letting|property/i,
    profile: P(
      "property",
      [
        "Sales",
        "Lettings",
        "Property management",
        "Valuations",
        "Landlord services",
        "Tenant find",
        "Commercial property",
        "Mortgage introductions",
      ],
      [
        "window grids",
        "front-door silhouettes",
        "street map lines",
        "key outlines",
      ],
      ["aspirational", "local expert", "polished"],
    ),
  },
];

const GENERIC = P(
  "general",
  [
    "Main service",
    "Consultations",
    "Quotes and estimates",
    "Aftercare and support",
  ],
  [
    "abstract geometric shapes",
    "a bold monogram",
    "layered gradients",
    "a local map motif",
  ],
  ["professional", "friendly", "modern"],
);

export function industryProfile(industry: string): IndustryProfile {
  return PROFILES.find((p) => p.match.test(industry))?.profile ?? GENERIC;
}

/** FNV-1a: a small, stable hash so a seed can be derived from the inputs. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Deterministic picker from a seed: each call draws the next value. */
function picker(seed: number) {
  let x = seed || 1;
  return <T>(list: readonly T[]): T => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return list[(x >>> 0) % list.length];
  };
}

const LAYOUTS = [
  "full-bleed type: the brand name set huge across the whole viewport, cropped at the edges, with the service line beneath",
  "split screen: a bold colour field with the headline on one side and an animated CSS illustration of the motif on the other",
  "layered depth: three overlapping translucent planes drifting at different speeds behind a centred headline",
  "diagonal cut: the hero sliced at an angle with the call to action sitting on the seam",
  "monogram: a giant monogram built from the brand's initials as the visual centrepiece, with the headline set beside it",
  "editorial: magazine-style asymmetric grid, oversized numbers or a pull quote of the brand's promise, lots of whitespace",
  "map-inspired: abstract street lines drawn from the town name as a backdrop, with a pin marking the business",
  "marquee: the services scroll in a slow, oversized marquee band beneath a short, confident headline",
  // General trend styles (named styles only, no particular designer's work).
  "bento grid: the hero as a grid of rounded tiles of different sizes, the largest holding the headline, others holding the motif, the town and the call to action",
  "kinetic type: the headline built from stacked lines of mixed weights and sizes, one word in an outline style, with a slow reveal",
  "aurora gradient: soft, blurred colour blobs moving behind frosted-glass panels that carry the headline and calls to action",
  "grain and serif: an oversized editorial serif over a warm, subtly grainy colour field, with a thin ruled frame",
  "neo-brutalist: thick borders, hard offset shadows, a flat bold palette and chunky buttons, confident and playful",
  "scroll story: the hero motif assembles itself as the visitor scrolls, then pins briefly before the services",
] as const;

const TYPE_PAIRS = [
  "Fraunces with Inter",
  "Space Grotesk with IBM Plex Sans",
  "Playfair Display with Source Sans 3",
  "DM Serif Display with DM Sans",
  "Archivo Black with Archivo",
  "Syne with Manrope",
  "Cormorant Garamond with Lato",
  "Bricolage Grotesque with Figtree",
  "Unbounded with Outfit",
  "Libre Baskerville with Karla",
] as const;

const HARMONIES = [
  "complementary",
  "analogous",
  "split-complementary",
  "monochrome with one sharp accent",
  "triadic, muted",
] as const;

const MOTIONS = [
  "a slow 4s looping drift of the background shapes",
  "a staggered fade-up of headline words on load",
  "a gentle parallax on scroll",
  "a looping line-draw of the motif in SVG",
  "a subtle gradient shift every 5s",
] as const;

/** The town or city from an address: the last part that isn't a postcode or country. */
export function townFrom(address: string): string {
  const parts = address
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .filter((p) => !/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(p))
    .filter(
      (p) =>
        !/^(uk|united kingdom|england|scotland|wales|northern ireland)$/i.test(
          p,
        ),
    );
  return parts[parts.length - 1] ?? "";
}

export function initials(name: string): string {
  return name
    .split(/[\s&-]+/)
    .filter(
      (w) => /^[a-z0-9]/i.test(w) && !/^(and|the|of|ltd|limited)$/i.test(w),
    )
    .slice(0, 3)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export interface HeroBrief {
  layout: string;
  motif: string;
  mood: string;
  hue: number;
  harmony: string;
  typePair: string;
  motion: string;
  town: string;
  monogram: string;
}

/**
 * A hero direction drawn from the brand name, address and industry, plus a per-build nonce,
 * so the same business gets a fresh hero each build and different businesses never share one.
 */
export function heroBrief(
  d: { name: string; address: string; industry: string },
  nonce: string,
): HeroBrief {
  const profile = industryProfile(d.industry);
  const seed = hashString(`${d.name}|${d.address}|${d.industry}|${nonce}`);
  const pick = picker(seed);
  return {
    layout: pick(LAYOUTS),
    motif: pick(profile.motifs),
    mood: pick(profile.moods),
    // The hue comes from the brand name alone, so a brand keeps a recognisable colour family.
    hue: (hashString(d.name.toLowerCase()) + (seed % 40)) % 360,
    harmony: pick(HARMONIES),
    typePair: pick(TYPE_PAIRS),
    motion: pick(MOTIONS),
    town: townFrom(d.address),
    monogram: initials(d.name),
  };
}

export function describeHero(h: HeroBrief, name: string): string {
  return [
    `Layout: ${h.layout}.`,
    `Motif: ${h.motif}, drawn in CSS or inline SVG (no stock photos).`,
    `Mood: ${h.mood}.`,
    `Colour: base hue ${h.hue}° (HSL), ${h.harmony} palette. Check text contrast.`,
    `Type: ${h.typePair} (Google Fonts).`,
    `Motion: ${h.motion}; respect prefers-reduced-motion.`,
    h.town &&
      `Work the town, ${h.town}, into the hero (for example "${name}, based in ${h.town}") and into the motif if it fits.`,
    h.monogram && `Monogram available: ${h.monogram}.`,
  ]
    .filter(Boolean)
    .join("\n");
}
