export interface CodeImageTheme {
  id: string;
  label: string;
  background: string;
  cardBg: string;
  text: string;
  keyword: string;
  string: string;
  comment: string;
}

export const CODE_IMAGE_THEMES: readonly CodeImageTheme[] = [
  {
    id: "obsidian",
    label: "Midnight Ink",
    background: "linear-gradient(135deg, #4d6fff 0%, #8b5cf6 100%)",
    cardBg: "#161513",
    text: "#f4f0e8",
    keyword: "#b8a7ff",
    string: "#b8f34a",
    comment: "#8b857c",
  },
  {
    id: "paper",
    label: "GetThisShitDone Paper",
    background: "linear-gradient(135deg, #ffd84d 0%, #ff8fc7 100%)",
    cardBg: "#fffdf8",
    text: "#161513",
    keyword: "#4d6fff",
    string: "#059669",
    comment: "#736e66",
  },
  {
    id: "mint",
    label: "Mint Matrix",
    background: "linear-gradient(135deg, #46d4e6 0%, #5ce1a3 100%)",
    cardBg: "#0f172a",
    text: "#e2e8f0",
    keyword: "#38bdf8",
    string: "#4ade80",
    comment: "#64748b",
  },
];

export const CODE_KEYWORDS = new Set([
  "import", "export", "from", "const", "let", "var", "function", "return",
  "async", "await", "if", "else", "for", "while", "try", "catch", "type", "interface", "true", "false", "null",
]);
