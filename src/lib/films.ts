/** Populated `{_id,name,slug}` reference returned by the API. */
export type RefDoc = { _id: string; name: string; slug: string };

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  accent?: string;
  order?: number;
};

export type Subcategory = {
  _id: string;
  name: string;
  slug: string;
  category: RefDoc | null;
  order?: number;
};

export type Film = {
  slug: string;
  title: string;
  director: string;
  year: number;
  genre: string;
  runtime: string;
  rating: string;
  poster: string;
  posterPublicId?: string;
  /** Landscape hero banner / backdrop for full-screen carousel & headers (16:9 / 21:9). */
  banner?: string;
  bannerPublicId?: string;
  /** Horizontal still / thumbnail for Watch Now rail and previews (16:9). */
  still?: string;
  stillPublicId?: string;
  /** Poster exclusively for Home page Coming Soon showcase stage (2:3 normal poster size). */
  comingSoonBanner?: string;
  comingSoonBannerPublicId?: string;
  tagline: string;
  synopsis: string;
  cast: string[];
  status: "now" | "upcoming";
  release: string;
  laurels: string[];
  /** Hero carousel accent — text/UI color for this film's slide. */
  accent: string;
  /** Mongo id — present when the film comes from the API. */
  _id?: string;
  /** Hero carousel membership (API only; static data treats every film as featured). */
  featured?: boolean;
  /** Whether the "Screen Request" button is enabled on the UI for this film. */
  screenRequest?: boolean;
  /** Trailer watch URL shown on the film page / trailer modal. */
  trailer?: string;
  order?: number;
  category?: RefDoc | null;
  subcategories?: RefDoc[];
};

export type GalleryImage = {
  _id?: string;
  url: string;
  caption?: string;
  order?: number;
  width?: number | null;
  height?: number | null;
};

export type GalleryItem = {
  _id: string;
  filmTitle: string;
  filmSlug: string;
  genre?: string;
  year?: number;
  poster?: string;
  images: GalleryImage[];
  order: number;
  visible: boolean;
};

export const categoriesList: Category[] = [
  {
    _id: "6af2f5c98f64a3b2eedc070b",
    name: "Feature Films",
    slug: "feature-films",
    description: "Narrative features from the Fragrant Nature slate.",
    accent: "#7CFF3D",
    order: 0,
  },
  {
    _id: "6af2f5c98f64a3b2eedc070c",
    name: "Documentaries",
    slug: "documentaries",
    description: "Non-fiction work and documentary shorts.",
    accent: "#38BDF8",
    order: 1,
  },
];

export const subcategoriesList: Subcategory[] = [
  {
    _id: "6af2f5c98f64a3b2eedc070d",
    name: "Neo-Western",
    slug: "neo-western",
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    order: 0,
  },
  {
    _id: "6af2f5c98f64a3b2eedc070e",
    name: "Psychological Drama",
    slug: "psychological-drama",
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    order: 1,
  },
  {
    _id: "6af2f5c98f64a3b2eedc070f",
    name: "Horror",
    slug: "horror",
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    order: 2,
  },
  {
    _id: "6af2f5c98f64a3b2eedc0710",
    name: "Neo-Noir",
    slug: "neo-noir",
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    order: 3,
  },
  {
    _id: "6af2f5c98f64a3b2eedc0711",
    name: "Sci-Fi",
    slug: "sci-fi",
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    order: 4,
  },
  {
    _id: "6af2f5c98f64a3b2eedc0712",
    name: "Coming of Age",
    slug: "coming-of-age",
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    order: 5,
  },
  {
    _id: "6af2f5c98f64a3b2eedc0713",
    name: "Thriller",
    slug: "thriller",
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    order: 6,
  },
];

export const films: Film[] = [
  {
    _id: "6b193254fd01baecc20a5aef",
    slug: "united-kingdom-of-kerala",
    title: "United Kingdom of Kerala",
    director: "Arun Vaiga",
    year: 2025,
    genre: "Drama",
    runtime: "2h 11m",
    rating: "U",
    poster: "/uploads/1796812498928-d2d4a2a5.jpg",
    banner: "/uploads/1796812487320-262c3bdc.jpg",
    still: "/uploads/1796812507925-51e7d766.jpg",
    comingSoonBanner: "/uploads/1796812514094-da27b432.jpg",
    tagline: "Rooted at home, driven by the spirit of Kerala.",
    synopsis:
      "Set in the lush hills of Kattappana, United Kingdom of Kerala follows Tony, a spirited young man caught in a quiet clash of generations when his father Roy urges him to follow the wave of student migration abroad. Determined to carve out a future without abandoning his home, Tony sets out to build an independent enterprise rooted in local soil and community pride. Standing against skepticism from family, shifting social expectations, and stubborn bureaucratic red tape, his journey tests resilience, friendship, and self-belief. Directed by Arun Vaiga with music by Rajesh Murugesan, this heartfelt drama captures the courage it takes to stay back, plant roots, and believe in the promise of Kerala.",
    cast: [
      "Ranjith Sajeev",
      "Johny Antony",
      "Indrans",
      "Manoj K. Jayan",
      "Manju Pillai",
      "Sarangi Shyam",
      "Meera Vasudevan",
    ],
    status: "now",
    release: "In theaters June 20, 2025",
    laurels: ["Fragrant Nature Film Creations", "A Rajesh Murugesan Musical"],
    accent: "#F59E0B",
    featured: true,
    screenRequest: true,
    order: 1,
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    subcategories: [],
  },
  {
    _id: "6b1930bdfd01baecc20a5aed",
    slug: "pranayam",
    title: "Pranayam",
    director: "Blessy",
    year: 2011,
    genre: "Romantic Drama",
    runtime: "2h 19m",
    rating: "U",
    poster: "/uploads/1796812383228-15732197.jpg",
    banner: "/uploads/1796812382853-fb8b7a0f.jpg",
    still: "/uploads/1796812382904-2d23217b.jpg",
    tagline: "A true love story never ends.",
    synopsis:
      "When retired college professor Achutha Menon suffers a heart attack and moves into a quiet apartment complex to recuperate, fate brings him face-to-face with Grace, the woman he once loved and divorced decades earlier. Grace now lives beside her frail, wheelchair-bound husband Mathews, whose quiet dignity and devotion form the emotional center of her life. As past memories resurface beneath gentle everyday encounters, three lives intersect in an unspoken bond shaped by tenderness, regret, and mutual respect. Directed by Blessy and anchored by unforgettable performances from Mohanlal, Jaya Prada, and Anupam Kher, Pranayam offers a deeply humane meditation on aging, forgiveness, and love that endures beyond time.",
    cast: ["Mohanlal", "Jaya Prada", "Anupam Kher", "Anoop Menon", "Nivetha Thomas"],
    status: "now",
    release: "Released August 31, 2011",
    laurels: [
      "35th Kerala Film Critics Award — Best Film",
      "Best Director — Blessy",
      "Best Actor — Mohanlal",
    ],
    accent: "#38BDF8",
    featured: true,
    screenRequest: true,
    order: 5,
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    subcategories: [],
  },
  {
    _id: "6b1930bdfd01baecc20a5aec",
    slug: "kinar",
    title: "Kinar",
    director: "M. A. Nishad",
    year: 2018,
    genre: "Social Drama",
    runtime: "2h 20m",
    rating: "U",
    poster: "/uploads/1796812169000-98d6c5fc.jpeg",
    banner: "/uploads/1796812169902-e9c0d24e.jpg",
    still: "/uploads/1796812169974-5755f224.jpg",
    tagline: "When borders divide the land, humanity must unite for water.",
    synopsis:
      "Filmed simultaneously in Malayalam alongside its Tamil counterpart Keni, Kinar unfolds inside a rural border settlement grappling with acute drought and political indifference. At the heart of the village stands a vital ancestral freshwater well, suddenly endangered when shifting administrative boundaries threaten community access to its water. Drawn into the struggle, resolute landowner Indira and principled District Collector Aruna confront entrenched apathy, legal deadlocks, and fractured local loyalties to safeguard the people's lifeline. Directed by M. A. Nishad and starring Jaya Prada, Revathi, and Pasupathy, this grounded social drama celebrates civic courage, cross-border solidarity, and the fight to preserve a shared natural heritage.",
    cast: ["Jaya Prada", "Revathi", "Pasupathy", "Archana", "Renji Panicker", "Parvathy Nambiar"],
    status: "now",
    release: "Released February 23, 2018",
    laurels: ["Fragrant Nature Film Creations"],
    accent: "#D97706",
    featured: false,
    screenRequest: true,
    order: 4,
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    subcategories: [],
  },
  {
    _id: "6b1930bdfd01baecc20a5aeb",
    slug: "keni",
    title: "Keni",
    director: "M. A. Nishad",
    year: 2018,
    genre: "Social Drama",
    runtime: "2h 20m",
    rating: "U",
    poster: "/uploads/1796812126946-f2e3aa06.jpg",
    banner: "/uploads/1796812127906-5207ed1b.jpg",
    still: "/uploads/1796812127837-6f3d0a28.jpg",
    tagline: "One well. Two states. A village’s fight for its lifeline.",
    synopsis:
      "In the sun-scorched border village of Puliyanmalai straddling Tamil Nadu and Kerala, survival hinges on a single perennial freshwater well passed down through generations. Returning to her ancestral home, Indira discovers that revised interstate boundaries and competing claims threaten to cut the community off from its most precious resource. What begins as a local dispute quickly escalates into a determined legal and civic battle against bureaucracy, political posturing, and long-simmering divides. Directed by M. A. Nishad with Jaya Prada, Revathi, and R. Parthiban in pivotal roles, Keni weaves an urgent, compassionate portrait of unity, perseverance, and a village fighting for its right to live.",
    cast: ["Jaya Prada", "Revathi", "R. Parthiban", "Anu Haasan", "Nassar", "Thalaivasal Vijay"],
    status: "now",
    release: "Released February 23, 2018",
    laurels: ["Fragrant Nature Film Creations", "Bilingual Social Drama"],
    accent: "#16A34A",
    featured: true,
    screenRequest: true,
    order: 3,
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    subcategories: [],
  },
  {
    _id: "6b1930bdfd01baecc20a5aea",
    slug: "qalb",
    title: "Qalb",
    director: "Sajid Yahiya",
    year: 2024,
    genre: "Romantic Drama",
    runtime: "2h 27m",
    rating: "U/A",
    poster: "/uploads/1796812433051-f2f52414.jpg",
    banner: "/uploads/1796812433166-b72062b3.png",
    still: "/uploads/1796812431858-c07fc19d.jpg",
    tagline: "Seven stages of love on the shores of Alappuzha.",
    synopsis:
      "Set against the breezy coastal shores and backwaters of Alappuzha, Qalb traces the sweeping romance between carefree, big-hearted dreamer Leonardo and the fiercely spirited Thumbi. What starts as a chance encounter steeped in youthful charm deepens into an all-consuming emotional journey tested by family opposition, personal loss, and the weight of destiny. Structured musically across the seven traditional Sufi stages of love—from attraction and infatuation to surrender—the film captures every fragile turning point of devotion. Directed by Sajid Yahiya and starring Ranjith Sajeev alongside Neha Nazneen, Qalb blends soulful melodies, vibrant coastal atmosphere, and raw heartbreak into an unforgettable romantic drama.",
    cast: ["Ranjith Sajeev", "Neha Nazneen", "Siddique", "Lena", "Jaffer Idukki", "Athira Patel"],
    status: "now",
    release: "In theaters January 12, 2024",
    laurels: ["Fragrant Nature Film Creations & Friday Film House"],
    accent: "#0EA5E9",
    featured: true,
    screenRequest: true,
    order: 2,
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    subcategories: [],
  },
  {
    _id: "6b1930bdfd01baecc20a5ae9",
    slug: "pariwar",
    title: "Pariwar",
    director: "Ulsav Rajeev & Fahad Nandu",
    year: 2025,
    genre: "Comedy Drama",
    runtime: "1h 57m",
    rating: "U/A",
    poster: "/uploads/1796812266372-6bd02d63.jpg",
    comingSoonBanner: "/uploads/1796812265412-bd0cda69.jpg",
    tagline: "One heirloom ring. Four brothers. Endless family chaos.",
    synopsis:
      "When ninety-nine-year-old patriarch Bhaskara Pillai lies on his deathbed, what begins as a solemn family vigil in his ancestral household quickly unravels into sharp comedy and quiet chaos. As his four sons—played by Jagadish, Indrans, Rajendran, and Alexander Prasanth—along with their extended relatives gather beside him, every eye fixes upon an antique British-gifted heirloom ring resting on the old man’s finger. Beneath hushed prayers and strained politeness, buried rivalries, sudden schemes, and comedic misunderstandings spill into the open. Directed by Ulsav Rajeev and Fahad Nandu with music by Bijibal, Pariwar turns greed and kinship into an incisive, darkly humorous family portrait.",
    cast: ["Jagadish", "Indrans", "Rajendran", "Alexander Prasanth", "Rishikesh", "Unni Nair"],
    status: "now",
    release: "In theaters March 07, 2025",
    laurels: ["Fragrant Nature Film Creations", "A Bijibal Musical"],
    accent: "#EAB308",
    featured: false,
    screenRequest: true,
    order: 1,
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    subcategories: [],
  },
  {
    _id: "6af413f28f64a3b2eedc0741",
    slug: "golam",
    title: "Golam",
    director: "Samjad",
    year: 2024,
    genre: "Thriller",
    runtime: "2h 05m",
    rating: "U/A",
    poster: "/uploads/1796812044283-a449d309.jpg",
    banner: "/uploads/1796812045656-d64984af.jpg",
    still: "/uploads/1796812045656-d64984af.jpg",
    comingSoonBanner: "/uploads/1794393427324-b241267e.jpg",
    tagline: "Behind closed doors, the truth lies in the details.",
    synopsis:
      "When a prominent corporate executive is found dead inside a locked office washroom under baffling circumstances, what initially appears to be an open-and-shut case soon reveals a labyrinth of secrets. Assigned to investigate, an astute young police officer refuses to accept easy answers as shifting alibis, hidden workplace rivalries, and subtle digital clues begin to surface. Navigating corporate secrecy with methodical forensic precision, he races to reconstruct the final moments behind closed doors before truth is buried forever. Directed by Samjad and starring Ranjith Sajeev alongside Dileesh Pothan and Sunny Wayne, Golam delivers a gripping, detail-driven investigative thriller.",
    cast: [
      "Ranjith Sajeev",
      "Dileesh Pothan",
      "Sunny Wayne",
      "Chinnu Chandni",
      "Siddique",
      "Alencier Ley Lopez",
    ],
    status: "now",
    release: "In theaters June 07, 2024 · Streaming now",
    laurels: ["Fragrant Nature Production", "Critics Choice — Best Investigative Thriller"],
    accent: "#E0A93B",
    featured: true,
    screenRequest: true,
    order: 0,
    category: {
      _id: "6af2f5c98f64a3b2eedc070b",
      name: "Feature Films",
      slug: "feature-films",
    },
    subcategories: [
      {
        _id: "6af2f5c98f64a3b2eedc0713",
        name: "Thriller",
        slug: "thriller",
      },
    ],
  },
];

export const heroImage = films[0]?.banner || films[0]?.poster || "";

export type NewsArticle = {
  /** Mongo id — present when the article comes from the API. */
  _id?: string;
  id: number;
  date: string;
  tag: string;
  title: string;
  excerpt: string;
  image: string;
  author: string;
  readTime: string;
  filmSlug?: string;
  content: string[];
  quote?: { text: string; author: string };
  /** API only: drafts are hidden from the public feed. */
  published?: boolean;
};

export const news: NewsArticle[] = [
  {
    _id: "6b193314fd01baecc20a5af4",
    id: 9,
    date: "Jan 12, 2024",
    tag: "Studio",
    title: "Qalb charts seven stages of love in Alappuzha",
    excerpt:
      "Sajid Yahiya’s romantic drama presented with Friday Film House stars Ranjith Sajeev and Neha Nazneen.",
    image: "/uploads/1796812431858-c07fc19d.jpg",
    author: "Studio Editorial",
    readTime: "3 min read",
    filmSlug: "qalb",
    content: [
      "Set against the coastal backdrop of Alappuzha, Qalb traces a musical romance structured around the seven stages of devotion.",
      "Directed by Sajid Yahiya and backed by Fragrant Nature Film Creations in association with Friday Film House.",
    ],
    published: true,
  },
  {
    _id: "6b193314fd01baecc20a5af3",
    id: 8,
    date: "Mar 07, 2025",
    tag: "Release",
    title: "Pariwar brings dark family comedy to cinemas",
    excerpt:
      "Jagadish, Indrans, and Rajendran headline Ulsav Rajeev & Fahad Nandu’s sharp ensemble comedy.",
    image: "/uploads/1796812266372-6bd02d63.jpg",
    author: "Studio Editorial",
    readTime: "3 min read",
    filmSlug: "pariwar",
    content: [
      "Produced by Anne and Sajeev under Fragrant Nature Film Creations with music by Bijibal, Pariwar turns a family vigil over a patriarch’s heirloom ring into an incisive comedy drama.",
      "The film opened in theaters across Kerala on March 7, 2025, distributed through Sree Priya Combines.",
    ],
    published: true,
  },
  {
    _id: "6b193314fd01baecc20a5af2",
    id: 7,
    date: "Jun 20, 2025",
    tag: "Release",
    title: "United Kingdom of Kerala arrives in theaters",
    excerpt:
      "Arun Vaiga’s generational drama starring Ranjith Sajeev and Johny Antony opens worldwide.",
    image: "/uploads/1796812487320-262c3bdc.jpg",
    author: "Studio Editorial",
    readTime: "3 min read",
    filmSlug: "united-kingdom-of-kerala",
    content: [
      "Fragrant Nature Film Creations presents United Kingdom of Kerala (UKOK), written and directed by Arun Vaiga and produced by Anne, Sajeev, and Alex in association with Pooyappally Films.",
      "With music by Rajesh Murugesan, the film follows Tony’s resolve to build a future rooted in Kerala rather than following the tide of student migration abroad.",
    ],
    published: true,
  },
  {
    _id: "6af2f96c8f64a3b2eedc0738",
    id: 6,
    date: "Jun 07, 2024",
    tag: "Release",
    title: "Golam: Inside the locked-room phenomenon",
    excerpt:
      "Samjad's pulse-pounding investigative thriller starring Ranjith Sajeev, Dileesh Pothan, and Sunny Wayne opens worldwide.",
    image: "/uploads/1796812045656-d64984af.jpg",
    author: "Studio Editorial",
    readTime: "4 min read",
    filmSlug: "golam",
    content: [
      "Fragrant Nature Film Creations is proud to announce the worldwide theatrical release of 'Golam' (ഗോളം), directed by Samjad and produced by Anne & Sajeev.",
      "Starring Ranjith Sajeev in a standout turn as an investigative officer alongside Dileesh Pothan, Sunny Wayne, Chinnu Chandni, Siddique, and Alencier Ley Lopez, the locked-room mystery weaves tight forensic tension with layered corporate suspense.",
      "Written by Praveen Viswanath and Samjad, with music by Aby Salvin Thomas and cinematography by Vijay, 'Golam' marks a striking new milestone for Fragrant Nature's dedication to boundary-pushing cinema.",
    ],
    quote: {
      text: "Behind closed doors, the truth lies in the details that everyone else overlooked.",
      author: "Samjad, Director",
    },
    published: true,
  },
];

export const getNews = (id: string | number) => news.find((n) => String(n.id) === String(id));

export type Award = {
  /** Mongo id — present when the honor comes from the API; `id` stays the public key. */
  _id?: string;
  id: string;
  festival: string;
  award: string;
  year: number;
  filmSlug: string;
  category: "Major Prize" | "Selection" | "Craft" | "Audience";
  citation: string;
};

export const awardsList: Award[] = [
  {
    _id: "6b193be0fd01baecc20a5af8",
    id: "fragrant-nature-keni-2018",
    festival: "Fragrant Nature Showcase",
    award: "Official Selection — Social Drama",
    year: 2018,
    filmSlug: "keni",
    category: "Selection",
    citation: "Tamil bilingual feature presentation.",
  },
  {
    _id: "6b193b76fd01baecc20a5af7",
    id: "fragrant-nature-kinar-2018",
    festival: "Fragrant Nature Social Cinema Honor",
    award: "Critics Spotlight — Bilingual Social Drama",
    year: 2018,
    filmSlug: "kinar",
    category: "Selection",
    citation:
      "Recognized for highlighting cross-border water conservation across Kerala and Tamil Nadu.",
  },
  {
    _id: "6b193b76fd01baecc20a5af6",
    id: "fragrant-nature-qalb-2024",
    festival: "Fragrant Nature Showcase",
    award: "Official Musical Romance Selection",
    year: 2024,
    filmSlug: "qalb",
    category: "Audience",
    citation: "Celebrated for musical score and coastal Alappuzha visual storytelling.",
  },
  {
    _id: "6b193b76fd01baecc20a5af5",
    id: "fragrant-nature-ukok-2025",
    festival: "Fragrant Nature Showcase",
    award: "Featured Theatrical Release — Social Roots",
    year: 2025,
    filmSlug: "united-kingdom-of-kerala",
    category: "Selection",
    citation: "Spotlight selection for contemporary Malayalam storytelling by Arun Vaiga.",
  },
  {
    _id: "6b1930bdfd01baecc20a5aee",
    id: "pranayam-kerala-critics-best-film",
    festival: "35th Kerala Film Critics Association Awards",
    award: "Best Feature Film",
    year: 2011,
    filmSlug: "pranayam",
    category: "Major Prize",
    citation: "Awarded Best Film, Best Director (Blessy), and Best Actor (Mohanlal).",
  },
  {
    _id: "6af2f96c8f64a3b2eedc0739",
    id: "fragrant-nature-golam",
    festival: "Fragrant Nature Showcase",
    award: "Official Release & Feature Selection",
    year: 2024,
    filmSlug: "golam",
    category: "Selection",
    citation:
      "Celebrated as Fragrant Nature's centerpiece locked-room investigative thriller, directed by Samjad and starring Ranjith Sajeev.",
  },
];

export const galleryList: GalleryItem[] = [
  {
    _id: "6b192d20614678bad4454d0e",
    filmTitle: "Golam",
    filmSlug: "golam",
    genre: "Thriller",
    year: 2024,
    poster: "/uploads/1796812044283-a449d309.jpg",
    images: [
      {
        _id: "6b192dac31017024f394be02",
        url: "/uploads/1796812043389-2015ffc7.jpg",
        caption: "Vertical teaser poster — crime scene print",
        order: 1,
        width: 800,
        height: 1538,
      },
      {
        _id: "6b192dac31017024f394be03",
        url: "/uploads/1796812043890-f1eada6e.jpg",
        caption: "Five-character theatrical ensemble poster",
        order: 2,
        width: 800,
        height: 1168,
      },
      {
        _id: "6b192dac31017024f394be04",
        url: "/uploads/1796812044283-a449d309.jpg",
        caption: "Theatrical release poster — June 07, 2024",
        order: 3,
        width: 800,
        height: 1168,
      },
      {
        _id: "6b192dac31017024f394be05",
        url: "/uploads/1796812044723-e3442876.jpg",
        caption: "Investigation office key art",
        order: 4,
        width: 800,
        height: 1168,
      },
      {
        _id: "6b192dac31017024f394be06",
        url: "/uploads/1796812045182-7f078b04.jpg",
        caption: "Lead detective silhouette promo",
        order: 5,
        width: 1080,
        height: 1350,
      },
      {
        _id: "6b192dac31017024f394be07",
        url: "/uploads/1796812045656-d64984af.jpg",
        caption: "Six-sheet widescreen theatrical banner",
        order: 6,
        width: 1760,
        height: 800,
      },
    ],
    order: 0,
    visible: true,
  },
  {
    _id: "6b192d64614678bad4454d88",
    filmTitle: "Keni",
    filmSlug: "keni",
    genre: "Social Drama",
    year: 2018,
    poster: "/uploads/1796812126946-f2e3aa06.jpg",
    images: [
      {
        _id: "6b192dac31017024f394be0e",
        url: "/uploads/1796812126946-f2e3aa06.jpg",
        caption: "Official theatrical portrait poster",
        order: 1,
        width: 1200,
        height: 1600,
      },
      {
        _id: "6b192dac31017024f394be0f",
        url: "/uploads/1796812127837-6f3d0a28.jpg",
        caption: "Widescreen key art banner",
        order: 2,
        width: 1920,
        height: 1080,
      },
      {
        _id: "6b192dac31017024f394be10",
        url: "/uploads/1796812127906-5207ed1b.jpg",
        caption: "February 23 release widescreen banner",
        order: 3,
        width: 1000,
        height: 500,
      },
      {
        _id: "6b192dac31017024f394be11",
        url: "/uploads/1796812128007-0e5e9200.jpg",
        caption: "Audio launch collage poster",
        order: 4,
        width: 383,
        height: 600,
      },
      {
        _id: "6b192dac31017024f394be12",
        url: "/uploads/1796812128065-9daeb5b0.jpg",
        caption: "In theaters release poster",
        order: 5,
        width: 807,
        height: 1006,
      },
      {
        _id: "6b192dac31017024f394be13",
        url: "/uploads/1796812130571-cc7814b0.png",
        caption: "Press interview spotlight still",
        order: 6,
        width: 1146,
        height: 584,
      },
    ],
    order: 7,
    visible: true,
  },
  {
    _id: "6b1931cd614678bad44558f5",
    filmTitle: "United Kingdom of Kerala",
    filmSlug: "united-kingdom-of-kerala",
    genre: "Drama",
    year: 2025,
    poster: "/uploads/1796812498928-d2d4a2a5.jpg",
    images: [
      {
        _id: "6b193254c1b244627cb27988",
        url: "/uploads/1796812487320-262c3bdc.jpg",
        caption: "Golden ensemble theatrical widescreen banner",
        order: 1,
        width: 1920,
        height: 960,
      },
      {
        _id: "6b193254c1b244627cb27989",
        url: "/uploads/1796812489444-a93a0667.jpg",
        caption: "Campus steps crew widescreen banner",
        order: 2,
        width: 1920,
        height: 960,
      },
      {
        _id: "6b193254c1b244627cb2798a",
        url: "/uploads/1796812492127-f7c7a590.jpg",
        caption: "Father & son release announcement banner",
        order: 3,
        width: 1920,
        height: 960,
      },
      {
        _id: "6b193254c1b244627cb2798b",
        url: "/uploads/1796812498928-d2d4a2a5.jpg",
        caption: "Church courtyard walk vertical poster",
        order: 4,
        width: 1383,
        height: 1920,
      },
      {
        _id: "6b193254c1b244627cb2798c",
        url: "/uploads/1796812505480-6252fa37.jpg",
        caption: "Village road duo vertical poster",
        order: 5,
        width: 1383,
        height: 1920,
      },
      {
        _id: "6b193254c1b244627cb2798d",
        url: "/uploads/1796812507925-51e7d766.jpg",
        caption: "Marigold field widescreen still banner",
        order: 6,
        width: 1920,
        height: 960,
      },
      {
        _id: "6b193254c1b244627cb2798e",
        url: "/uploads/1796812514094-da27b432.jpg",
        caption: "Hilltop bamboo lookout vertical poster",
        order: 7,
        width: 1383,
        height: 1920,
      },
    ],
    order: 7,
    visible: true,
  },
  {
    _id: "6b192d94614678bad4454e12",
    filmTitle: "Kinar",
    filmSlug: "kinar",
    genre: "Social Drama",
    year: 2018,
    poster: "/uploads/1796812169000-98d6c5fc.jpeg",
    images: [
      {
        _id: "6b192e4feb6fbb35d3c4f590",
        url: "/uploads/1796812169000-98d6c5fc.jpeg",
        caption: "Official Malayalam theatrical poster",
        order: 1,
        width: 968,
        height: 1415,
      },
      {
        _id: "6b192e4feb6fbb35d3c4f591",
        url: "/uploads/1796812169426-a18e1700.jpg",
        caption: "Ensemble village scene still",
        order: 2,
        width: 950,
        height: 633,
      },
      {
        _id: "6b192e4feb6fbb35d3c4f592",
        url: "/uploads/1796812169533-6e71ef5e.jpg",
        caption: "Drought & cast character collage",
        order: 3,
        width: 950,
        height: 633,
      },
      {
        _id: "6b192e4feb6fbb35d3c4f593",
        url: "/uploads/1796812169737-3e8b5828.jpg",
        caption: "Lead cast character portrait banner",
        order: 4,
        width: 950,
        height: 633,
      },
      {
        _id: "6b192e4feb6fbb35d3c4f594",
        url: "/uploads/1796812169902-e9c0d24e.jpg",
        caption: "Widescreen theatrical banner",
        order: 5,
        width: 950,
        height: 431,
      },
      {
        _id: "6b192e4feb6fbb35d3c4f595",
        url: "/uploads/1796812169974-5755f224.jpg",
        caption: "Key art duo poster — well motif",
        order: 6,
        width: 950,
        height: 533,
      },
    ],
    order: 8,
    visible: true,
  },
  {
    _id: "6b192dfd614678bad4455157",
    filmTitle: "Pariwar",
    filmSlug: "pariwar",
    genre: "Comedy Drama",
    year: 2025,
    poster: "/uploads/1796812266372-6bd02d63.jpg",
    images: [
      {
        _id: "6b192ebaba2f94e6952f95e5",
        url: "/uploads/1796812262601-e6f4ca8c.jpg",
        caption: "Vertical ensemble poster — green & gold key art",
        order: 1,
        width: 1080,
        height: 1920,
      },
      {
        _id: "6b192ebaba2f94e6952f95e6",
        url: "/uploads/1796812263541-ac4c2267.jpg",
        caption: "Vertical trio & family homestead poster",
        order: 2,
        width: 1080,
        height: 1920,
      },
      {
        _id: "6b192ebaba2f94e6952f95e7",
        url: "/uploads/1796812264275-30cd950e.jpg",
        caption: "Vertical teal character standoff poster",
        order: 3,
        width: 1080,
        height: 1920,
      },
      {
        _id: "6b192ebaba2f94e6952f95e8",
        url: "/uploads/1796812330370-5d0d73f6.jpg",
        caption: "Vertical orange rivalry confrontation poster",
        order: 4,
        width: 1080,
        height: 1920,
      },
      {
        _id: "6b192ebaba2f94e6952f95e9",
        url: "/uploads/1796812265412-bd0cda69.jpg",
        caption: "4:5 ensemble family key art",
        order: 5,
        width: 1536,
        height: 1920,
      },
      {
        _id: "6b192ebaba2f94e6952f95ea",
        url: "/uploads/1796812266372-6bd02d63.jpg",
        caption: "Official theatrical release poster",
        order: 6,
        width: 1536,
        height: 1920,
      },
      {
        _id: "6b192ebaba2f94e6952f95eb",
        url: "/uploads/1796812267302-70ebb08b.jpg",
        caption: "4:5 character negotiation still poster",
        order: 7,
        width: 1536,
        height: 1920,
      },
      {
        _id: "6b192ebaba2f94e6952f95ec",
        url: "/uploads/1796812268540-0a70c66e.jpg",
        caption: "4:5 phone scene & courtyard poster",
        order: 8,
        width: 1536,
        height: 1920,
      },
    ],
    order: 9,
    visible: true,
  },
  {
    _id: "6b192e63614678bad44552a5",
    filmTitle: "Pranayam",
    filmSlug: "pranayam",
    genre: "Romantic Drama",
    year: 2011,
    poster: "/uploads/1796812383228-15732197.jpg",
    images: [
      {
        _id: "6b192f0225b7eb0c4f828819",
        url: "/uploads/1796812382562-c3451d54.jpg",
        caption: "Portrait character trio key art — A True Love Story Never Ends",
        order: 1,
        width: 641,
        height: 858,
      },
      {
        _id: "6b192f0225b7eb0c4f82881a",
        url: "/uploads/1796812382628-1214cb48.jpg",
        caption: "Portrait lakeside romance key art",
        order: 2,
        width: 644,
        height: 860,
      },
      {
        _id: "6b192f0225b7eb0c4f82881b",
        url: "/uploads/1796812382853-fb8b7a0f.jpg",
        caption: "Widescreen theatrical showcase banner",
        order: 3,
        width: 1719,
        height: 855,
      },
      {
        _id: "6b192f0225b7eb0c4f82881c",
        url: "/uploads/1796812382904-2d23217b.jpg",
        caption: "Landscape evening reflection key art",
        order: 4,
        width: 1170,
        height: 718,
      },
      {
        _id: "6b192f0225b7eb0c4f82881d",
        url: "/uploads/1796812383001-fab9213b.jpg",
        caption: "Widescreen ensemble banner",
        order: 5,
        width: 1714,
        height: 850,
      },
      {
        _id: "6b192f0225b7eb0c4f82881e",
        url: "/uploads/1796812383112-c1d5d5f9.jpg",
        caption: "Character portrait one-sheet",
        order: 6,
        width: 641,
        height: 861,
      },
      {
        _id: "6b192f0225b7eb0c4f82881f",
        url: "/uploads/1796812383228-15732197.jpg",
        caption: "Official theatrical one-sheet — Blessy",
        order: 7,
        width: 641,
        height: 860,
      },
    ],
    order: 11,
    visible: true,
  },
  {
    _id: "6b192e97614678bad445535f",
    filmTitle: "Qalb",
    filmSlug: "qalb",
    genre: "Romantic Drama",
    year: 2024,
    poster: "/uploads/1796812433051-f2f52414.jpg",
    images: [
      {
        _id: "6b192f0325b7eb0c4f828827",
        url: "/uploads/1796812431858-c07fc19d.jpg",
        caption: "Official trailer 16:9 widescreen banner",
        order: 1,
        width: 948,
        height: 533,
      },
      {
        _id: "6b192f0325b7eb0c4f828828",
        url: "/uploads/1796812432820-444119d8.jpg",
        caption: "Beach romance theatrical teaser poster",
        order: 2,
        width: 1280,
        height: 1920,
      },
      {
        _id: "6b192f0325b7eb0c4f828829",
        url: "/uploads/1796812432911-0505b82b.jpeg",
        caption: "Square seaside shack character promo",
        order: 3,
        width: 972,
        height: 1043,
      },
      {
        _id: "6b192f0325b7eb0c4f82882a",
        url: "/uploads/1796812433051-f2f52414.jpg",
        caption: "Official theatrical ensemble poster",
        order: 4,
        width: 1000,
        height: 1471,
      },
      {
        _id: "6b192f0325b7eb0c4f82882b",
        url: "/uploads/1796812433166-b72062b3.png",
        caption: "Title & credits widescreen banner",
        order: 5,
        width: 1119,
        height: 474,
      },
    ],
    order: 12,
    visible: true,
  },
];

/** Text- and logo-free artwork overrides used exclusively by the Home Hero Carousel and Film detail hero. */
const HERO_CLEAN_MAP: Record<string, string> = {
  // United Kingdom of Kerala
  "/uploads/1796812487320-262c3bdc.jpg": "/uploads-clean/1796812487320-262c3bdc.jpg",
  "/uploads/1796812498928-d2d4a2a5.jpg": "/uploads-clean/1796812498928-d2d4a2a5.jpg",
  // Pranayam
  "/uploads/1796812382853-fb8b7a0f.jpg": "/uploads-clean/1796812382853-fb8b7a0f.jpg",
  "/uploads/1796812383228-15732197.jpg": "/uploads-clean/1796812383228-15732197.jpg",
  // Kinar
  "/uploads/1796812169902-e9c0d24e.jpg": "/uploads-clean/1796812169902-e9c0d24e.jpg",
  "/uploads/1796812169000-98d6c5fc.jpeg": "/uploads-clean/1796812169000-98d6c5fc.jpg",
  // Keni
  "/uploads/1796812127906-5207ed1b.jpg": "/uploads-clean/1796812127906-5207ed1b.jpg",
  "/uploads/1796812126946-f2e3aa06.jpg": "/uploads-clean/1796812126946-f2e3aa06.jpg",
  // Qalb (credits-card banner maps to cleaned lighthouse widescreen banner)
  "/uploads/1796812433166-b72062b3.png": "/uploads-clean/1796812431858-c07fc19d.jpg",
  "/uploads/1796812433051-f2f52414.jpg": "/uploads-clean/1796812433051-f2f52414.jpg",
  // Pariwar
  "/uploads/1796812266372-6bd02d63.jpg": "/uploads-clean/1796812266372-6bd02d63.jpg",
  // Golam
  "/uploads/1796812045656-d64984af.jpg": "/uploads-clean/1796812045656-d64984af.jpg",
  "/uploads/1796812044283-a449d309.jpg": "/uploads-clean/1796812044283-a449d309.jpg",
};

/** Maps a film's banner/poster URL to its cleaned text- and logo-free copy when available. */
export function toHeroCleanSrc(src?: string): string {
  if (!src) return "";
  return HERO_CLEAN_MAP[src] ?? src;
}

/** True when a trailer string points directly to an uploaded or hosted video file (MP4/WebM/MOV/M4V/OGV). */
export function isDirectVideoUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    /\.(mp4|webm|mov|m4v|ogv)(?:[?#].*)?$/i.test(trimmed) || /\/video\/upload\//i.test(trimmed)
  );
}

/** Converts YouTube or Vimeo watch links into an embeddable player URL. Returns null for unknown URLs. */
export function getTrailerEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed, "https://example.invalid");
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
      }
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const parts = parsed.pathname.split("/").filter(Boolean);
      const id =
        parsed.searchParams.get("v") ||
        (parts[0] === "embed" || parts[0] === "shorts" ? parts[1] : null);
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
      }
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d{5,15})/);
      if (match?.[1]) {
        return `https://player.vimeo.com/video/${match[1]}?autoplay=1`;
      }
    }
  } catch {
    return null;
  }
  return null;
}
