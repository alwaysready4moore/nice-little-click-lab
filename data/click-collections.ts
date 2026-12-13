import { clicks } from "./clicks";

const shelves = [
  {
    id: "little-gifts",
    name: "Little Gifts, Big Feelings",
    intent: "Make someone a gift",
    description: "Personalized puzzles and a little something for presents that are running late.",
    motif: "FOR YOU",
    slugs: ["custom-crossword", "custom-word-search", "coming-eventually"],
  },
  {
    id: "workday",
    name: "The Workday Survival Kit",
    intent: "Survive the workday",
    description: "For expensive meetings, questionable calendar invites, and inbox adventures.",
    motif: "RE: ALL",
    slugs: ["meeting-cost-ticker", "please-advise", "should-have-been-an-email"],
  },
  {
    id: "planning",
    name: "The Little Planning Department",
    intent: "Get things organized",
    description: "Sort out the gift budget or find a seat for everyone.",
    motif: "TO DO",
    slugs: ["gift-budget-splitter", "take-your-seat"],
  },
  {
    id: "occasions",
    name: "Oddly Specific Occasions",
    intent: "Prepare for an occasion",
    description: "Small seasonal tools for surprisingly specific problems.",
    motif: "BOO!",
    slugs: ["halloween-candy-calculator"],
  },
] as const;

const assigned = new Set<string>(shelves.flatMap((shelf) => [...shelf.slugs]));

export const clickCollections = [
  ...shelves.map((shelf) => ({
    ...shelf,
    items: clicks.filter((click) => (shelf.slugs as readonly string[]).includes(click.slug)),
  })),
  {
    id: "more",
    name: "More from the Lab",
    intent: "See what else is brewing",
    description: "A few more things from Click’s workbench.",
    motif: "CLICK!",
    items: clicks.filter((click) => !assigned.has(click.slug)),
  },
].filter((shelf) => shelf.items.length > 0);

const related: Record<string, string[]> = {
  "meeting-cost-ticker": ["should-have-been-an-email", "please-advise"],
  "please-advise": ["should-have-been-an-email", "meeting-cost-ticker"],
  "should-have-been-an-email": ["meeting-cost-ticker", "please-advise"],
  "custom-crossword": ["custom-word-search", "coming-eventually"],
  "custom-word-search": ["custom-crossword", "coming-eventually"],
  "coming-eventually": ["custom-crossword", "custom-word-search"],
  "gift-budget-splitter": ["coming-eventually", "custom-word-search"],
  "take-your-seat": ["gift-budget-splitter", "custom-crossword"],
  "halloween-candy-calculator": ["gift-budget-splitter", "take-your-seat"],
};

export function getRelatedClicks(slug: string) {
  const fallback = clickCollections.find((shelf) =>
    shelf.items.some((click) => click.slug === slug),
  )?.items.map((click) => click.slug) ?? [];
  return (related[slug] ?? fallback)
    .filter((candidate) => candidate !== slug)
    .flatMap((candidate) => clicks.filter((click) => click.slug === candidate && click.status === "live"))
    .slice(0, 2);
}
