import { generateCrossword } from "./crossword/generateCrossword";
import { generateWordSearch } from "./wordsearch/generateWordSearch";

const memories = [
  { answer: "PEACHES", clue: "Our favorite roadside snack" },
  { answer: "BALTIMORE", clue: "Where our story began" },
  { answer: "BEES", clue: "Tiny garden wedding guests" },
  { answer: "BOOKSHOP", clue: "Our three-hour date" },
  { answer: "JOSIE", clue: "Our smallest wedding guest" },
  { answer: "HONEY", clue: "A nickname and a pantry staple" },
  { answer: "SUNDAY", clue: "Our pancake day" },
  { answer: "MUSEUM", clue: "Our rainy afternoon refuge" },
] as const;

export const crosswordGiftSample = generateCrossword(
  memories.map((entry, index) => ({ ...entry, id: String(index) })),
  { seed: 42, maxAttempts: 360, requireAll: true },
);

export const wordSearchGiftSample = generateWordSearch(
  [...memories.map((entry) => entry.answer), "GARDEN", "PICNIC"].map((word, index) => ({ word, id: String(index) })),
  "easy", 42,
);
