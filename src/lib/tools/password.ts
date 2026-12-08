export type SecretGenMode =
  | "password"
  | "passphrase"
  | "random"
  | "secret"
  | "hex"
  | "base64"
  | "pin";

export interface PasswordOptions {
  mode: SecretGenMode;
  length: number;
  count: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  wordCount: number;
  separator: string;
  capitalizeWords: boolean;
  prefix?: string;
}

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/";
const AMBIGUOUS = /[O0Il1]/g;

const WORDS = [
  "amber", "anchor", "atlas", "aurora", "badger", "bamboo", "beacon", "bison",
  "boulder", "breeze", "bronze", "canyon", "carbon", "cedar", "cipher", "citadel",
  "cloud", "cobalt", "compass", "copper", "coral", "cosmos", "crater", "crystal",
  "cypress", "delta", "drift", "dune", "dynamo", "eagle", "echo", "ember",
  "emerald", "epoch", "falcon", "ferry", "fjord", "flint", "forest", "forge",
  "fossil", "fountain", "galaxy", "garnet", "geyser", "glacier", "granite", "griffin",
  "harbor", "harvest", "haven", "helium", "horizon", "indigo", "ion", "island",
  "ivory", "jasper", "jet", "juniper", "karma", "kestrel", "keystone", "lagoon",
  "lantern", "lapis", "laurel", "legend", "lemon", "lichen", "lighthouse", "linen",
  "lotus", "lunar", "magnet", "mango", "maple", "marble", "matrix", "meadow",
  "mercury", "meteor", "mineral", "mirage", "monarch", "monolith", "moss", "nebula",
  "nectar", "nickel", "nimbus", "nomad", "north", "nova", "oak", "oasis",
  "obsidian", "ocean", "ochre", "olive", "omega", "onyx", "opal", "orbit",
  "orchid", "orion", "osprey", "otter", "oxide", "ozone", "pacific", "palette",
  "panther", "papyrus", "parallel", "pebble", "pelican", "pendulum", "pepper", "phantom",
  "phoenix", "photon", "piano", "pine", "pixel", "planet", "plasma", "platinum",
  "plaza", "plume", "polar", "polymer", "poplar", "portal", "prism", "pulsar",
  "python", "quantum", "quartz", "quest", "quill", "radar", "radium", "raven",
  "reactor", "redwood", "reef", "relic", "ridge", "ripple", "river", "rocket",
  "ruby", "saffron", "sage", "sapphire", "saturn", "scarlet", "sculptor", "sector",
  "sequoia", "serene", "shadow", "shield", "shimmer", "sierra", "signal", "silver",
  "slate", "solar", "solstice", "sonar", "spark", "spectrum", "sphere", "spruce",
  "starlight", "stellar", "stone", "strata", "stream", "summit", "sundial", "sunrise",
  "swift", "sycamore", "tango", "tempo", "terra", "thistle", "thunder", "timber",
  "titanium", "topaz", "torch", "torrent", "tower", "trail", "trident", "tundra",
  "turbine", "turf", "turquoise", "umber", "unicorn", "unison", "valley", "vector",
  "velvet", "verge", "vertex", "vessel", "vibrant", "violet", "vortex", "voyager",
  "walnut", "wander", "wave", "whisper", "willow", "wind", "winter", "wolf",
  "xenon", "yarrow", "zenith", "zephyr", "zinc", "zodiac", "zone", "zulu",
];

function randomInt(maxExclusive: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0]!;
  } while (val >= limit);
  return val % maxExclusive;
}

export function generateSecretItems(opts: PasswordOptions): { items: string[]; entropyBits: number } {
  const count = Math.max(1, Math.min(50, opts.count));
  const items: string[] = [];
  let entropyBits = 0;

  if (opts.mode === "passphrase") {
    const wc = Math.max(2, Math.min(12, opts.wordCount));
    entropyBits = Math.round(wc * Math.log2(WORDS.length));
    for (let i = 0; i < count; i++) {
      const picked: string[] = [];
      for (let w = 0; w < wc; w++) {
        const word = WORDS[randomInt(WORDS.length)]!;
        picked.push(opts.capitalizeWords ? word[0]!.toUpperCase() + word.slice(1) : word);
      }
      items.push(picked.join(opts.separator));
    }
    return { items, entropyBits };
  }

  if (opts.mode === "hex") {
    const bytesLen = Math.max(4, Math.min(128, Math.ceil(opts.length / 2)));
    entropyBits = bytesLen * 8;
    for (let i = 0; i < count; i++) {
      const buf = new Uint8Array(bytesLen);
      crypto.getRandomValues(buf);
      items.push(Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("").slice(0, opts.length));
    }
    return { items, entropyBits };
  }

  if (opts.mode === "base64") {
    const bytesLen = Math.max(6, Math.min(128, opts.length));
    entropyBits = bytesLen * 8;
    for (let i = 0; i < count; i++) {
      const buf = new Uint8Array(bytesLen);
      crypto.getRandomValues(buf);
      let bin = "";
      for (let k = 0; k < buf.length; k++) bin += String.fromCharCode(buf[k]!);
      items.push(btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""));
    }
    return { items, entropyBits };
  }

  if (opts.mode === "pin") {
    const pinLen = Math.max(4, Math.min(16, opts.length));
    entropyBits = Math.round(pinLen * Math.log2(10));
    for (let i = 0; i < count; i++) {
      let s = "";
      for (let k = 0; k < pinLen; k++) s += String(randomInt(10));
      items.push(s);
    }
    return { items, entropyBits };
  }

  let pool = "";
  if (opts.uppercase) pool += UPPER;
  if (opts.lowercase) pool += LOWER;
  if (opts.digits) pool += DIGITS;
  if (opts.symbols && opts.mode !== "secret") pool += SYMBOLS;
  if (opts.excludeAmbiguous) pool = pool.replace(AMBIGUOUS, "");
  if (!pool) pool = LOWER + DIGITS;

  const len = Math.max(4, Math.min(256, opts.length));
  entropyBits = Math.round(len * Math.log2(pool.length));
  const prefix = opts.mode === "secret" && opts.prefix ? opts.prefix : "";

  for (let i = 0; i < count; i++) {
    let val = "";
    for (let k = 0; k < len; k++) {
      val += pool[randomInt(pool.length)]!;
    }
    items.push(`${prefix}${val}`);
  }

  return { items, entropyBits };
}
