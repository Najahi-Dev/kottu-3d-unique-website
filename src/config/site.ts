import type {
  AudioFileId,
  BuildLayer,
  ChopGameConfig,
  FoodImage,
  FoodImageId,
  MenuItem,
  MenuItemId,
  SectionConfig,
  SectionId,
  Tone,
} from "@/types";

/** Checked contrast: cream is at least 5:1 on chilli, leaf and charcoal; charcoal is 8:1 on turmeric. */
const palette = {
  chilli: "#c8241a",
  turmeric: "#f0a81c",
  leaf: "#1f6b3a",
  charcoal: "#1e1a18",
  cream: "#fff1d6",
  paper: "#fffaf0",
  roti: "#e9c48a",
  egg: "#fff6e0",
  yolk: "#f6b21b",
  chicken: "#a4501f",
  cheese: "#ffdf5e",
  veg: "#4f9a3a",
  carrot: "#e8742a",
};

export const brand = {
  name: "KOTTU CO",
  title: "KOTTU CO | Chopped to the beat",
  description: "Sri Lankan kottu, chopped to order on a hot plate.",
  language: "en",
};

export const chromeTone: Tone = { wall: palette.charcoal, ink: palette.cream };
export const slipTone: Tone = { wall: palette.paper, ink: palette.charcoal };

export const sectionOrder: readonly SectionId[] = ["hero", "build", "chop", "order"];

export const sections: Record<SectionId, SectionConfig> = {
  hero: { navLabel: "Home", tone: { wall: palette.chilli, ink: palette.cream } },
  build: { navLabel: "Build", tone: { wall: palette.turmeric, ink: palette.charcoal } },
  chop: { navLabel: "Chop", tone: { wall: palette.leaf, ink: palette.cream } },
  order: { navLabel: "Order", tone: { wall: palette.charcoal, ink: palette.cream } },
};

export const currencyPrefix = "Rs.";
export const maxQuantityPerItem = 20;

/** Bigger files get a warning in development. */
export const maxImageKilobytes = 200;

export const foodImages: Record<FoodImageId, FoodImage> = {
  "kottu-chicken": { src: "/food/kottu-chicken.webp", width: 1024, height: 1024, alt: "A heap of chicken kottu" },
  "kottu-cheese": { src: "/food/kottu-cheese.webp", width: 1024, height: 1024, alt: "A heap of cheese kottu" },
  "kottu-egg": { src: "/food/kottu-egg.webp", width: 1024, height: 1024, alt: "A heap of egg kottu" },
  "kottu-veg": { src: "/food/kottu-veg.webp", width: 1024, height: 1024, alt: "A heap of vegetable kottu" },
  "layer-roti": { src: "/food/layer-roti.webp", width: 1248, height: 832, alt: "Chopped godamba roti" },
  "layer-veg": { src: "/food/layer-veg.webp", width: 1248, height: 832, alt: "Chopped vegetables" },
  "layer-egg": { src: "/food/layer-egg.webp", width: 1248, height: 832, alt: "Scrambled egg" },
  "layer-chicken": { src: "/food/layer-chicken.webp", width: 1248, height: 832, alt: "Shredded chicken" },
  "layer-cheese": { src: "/food/layer-cheese.webp", width: 1248, height: 832, alt: "Melted cheese" },
  hotplate: { src: "/food/hotplate.webp", width: 1248, height: 832, alt: "A steel hot plate" },
  blade: { src: "/food/blade.webp", width: 1024, height: 1024, alt: "A kottu blade" },
};

/** The order here is the swipe order in the hero. */
export const menuOrder: readonly MenuItemId[] = ["chicken", "cheese", "egg", "vegetable"];

export const menu: Record<MenuItemId, MenuItem> = {
  chicken: {
    id: "chicken",
    name: "Chicken Kottu",
    word: "CHICKEN",
    line: "Chopped loud. Served hot.",
    price: 1200,
    image: "kottu-chicken",
    colors: [palette.roti, palette.chicken, palette.veg, palette.chicken, palette.egg],
    chopLayers: ["roti", "veg", "egg", "chicken"],
  },
  cheese: {
    id: "cheese",
    name: "Cheese Kottu",
    word: "CHEESE",
    line: "Molten, stretchy, gone in minutes.",
    price: 1450,
    image: "kottu-cheese",
    colors: [palette.cheese, palette.roti, palette.cheese, palette.egg, palette.yolk],
    chopLayers: ["roti", "chicken", "egg", "cheese"],
  },
  egg: {
    id: "egg",
    name: "Egg Kottu",
    word: "EGG",
    line: "Cracked on the plate, never before.",
    price: 950,
    image: "kottu-egg",
    colors: [palette.egg, palette.roti, palette.yolk, palette.egg, palette.veg],
    chopLayers: ["roti", "egg", "veg"],
  },
  vegetable: {
    id: "vegetable",
    name: "Vegetable Kottu",
    word: "VEGGIE",
    line: "Leeks, carrot and a lot of noise.",
    price: 850,
    image: "kottu-veg",
    colors: [palette.veg, palette.roti, palette.carrot, palette.veg, palette.roti],
    chopLayers: ["roti", "veg"],
  },
};

/** The kottu you have after the last Build layer lands. */
export const builtItemId: MenuItemId = "cheese";

export const buildLayers: readonly BuildLayer[] = [
  {
    id: "roti",
    label: "Roti",
    image: "layer-roti",
    part: { shape: "cylinder", radius: 1.3, height: 0.24, color: palette.roti },
  },
  { id: "veg", label: "Veg", image: "layer-veg", part: { shape: "box", size: [2, 0.32, 1.7], color: palette.veg } },
  {
    id: "egg",
    label: "Egg",
    image: "layer-egg",
    part: { shape: "cylinder", radius: 1.05, height: 0.2, color: palette.egg },
  },
  {
    id: "chicken",
    label: "Chicken",
    image: "layer-chicken",
    part: { shape: "box", size: [1.7, 0.42, 1.4], color: palette.chicken },
  },
  {
    id: "cheese",
    label: "Cheese",
    image: "layer-cheese",
    part: { shape: "box", size: [1.9, 0.14, 1.6], color: palette.cheese },
  },
];

/** Optional recordings. A missing file is replaced by a sound made in code. */
export const audioFiles: Record<AudioFileId, string> = {
  "chop-left": "/audio/chop-left.mp3",
  "chop-right": "/audio/chop-right.mp3",
  sizzle: "/audio/sizzle.mp3",
};

export const chopGame: ChopGameConfig = {
  plan: { startBpm: 90, endBpm: 120, seconds: 20, countdownBeats: 4 },
  rules: {
    perfectMs: 70,
    goodMs: 140,
    points: { perfect: 100, good: 50, miss: 0 },
    multipliers: [
      { streak: 16, factor: 3 },
      { streak: 8, factor: 2 },
    ],
  },
  /** A flawless game scores a little over 8,000. */
  ranks: [
    { id: "trainee", name: "Trainee", minScore: 0, line: "The roti is still in one piece. It says thank you." },
    { id: "night-shift", name: "Night Shift", minScore: 2000, line: "The neighbours heard you. They want two." },
    { id: "kottu-baas", name: "Kottu Baas", minScore: 5000, line: "Even the hot plate is scared of you." },
  ],
  fullyChoppedScore: 4000,
};

export const checkout = {
  formTitle: "Where to?",
  methodLabel: "How do you want it?",
  methods: { delivery: "Delivery", pickup: "Pick up" },
  fields: { name: "Name", phone: "Mobile number", address: "Address" },
  phoneHint: "Like 077 123 4567",
  errors: {
    name: "Please type your name.",
    phone: "That number does not look right. Use 07XXXXXXXX or +947XXXXXXXX.",
    address: "Please type your street and town.",
  },
  placeOrder: "Place order",
  demoNote: "This is a demo. Nothing is sent, saved or charged.",
  packing: "Packing your order",
  moreParcels: (count: number) => `+${count} more`,
  skip: "Skip",
  packed: "All packed",
  orderNumber: "Order",
  packedLines: { delivery: "Still hot. In real life it would be on its way.", pickup: "Still hot. In real life you could grab it now." },
  newOrder: "New order",
  linePacked: "packed",
};

export const storageKeys = { sound: "kottu-sound", bestScore: "kottu-best-score" };

export const sceneColors = {
  plate: "#39393f",
  plateRim: "#55555e",
  blade: "#cfd4da",
  bladeHandle: "#6b3a1e",
  lunchPaper: "#ebe7da",
  parcelBand: palette.chilli,
  bagFront: "#c99a5b",
  bagInside: "#8f6735",
  bagFold: "#b5854a",
  bagPrint: "#5a2412",
  steel: "#2f2c2b",
  steelRim: "#262423",
  steelSide: "#121010",
  stampPaper: palette.paper,
  stampInk: palette.chilli,
  lamp: "#ffdca8",
};

export const copy = {
  navLabel: "Main",
  menuButton: "Menu",
  soundButton: "Sound",
  addToOrder: "Add to order",
  orderButton: "Order",
  hero: { pickerLabel: "Choose a kottu", previous: "Previous kottu", next: "Next kottu" },
  build: { title: "Build", line: "Scroll to drop it on the plate.", layersLabel: "Layers" },
  chop: {
    title: "Chop",
    word: "CHOP",
    line: "Tap when the ring touches the plate.",
    lineWithLight: "Tap when the light is at its brightest.",
    start: "Start chopping",
    skip: "Skip game",
    tapArea: "Chop now",
    hint: "Tap anywhere, or press Space",
    score: "Score",
    streak: "Streak",
    bestStreak: "Best streak",
    bestScore: "Your best",
    newBest: "New best!",
    ratings: { perfect: "Perfect", good: "Good", miss: "Miss" },
    addKottu: "Add this kottu",
    again: "Chop again",
    skippedTitle: "No chopping today",
    skippedLine: "We chop it for you.",
  },
  order: {
    word: "PACK",
    packedWord: "PACKED",
    line: "Fill the bill. We pack the bag.",
    billTitle: "Bill",
    empty: "Nothing here yet. Press plus to add.",
    total: "Total",
    stampLabel: "Chop rank",
  },
  addOne: (itemName: string) => `Add one ${itemName}`,
  removeOne: (itemName: string) => `Remove one ${itemName}`,
};
