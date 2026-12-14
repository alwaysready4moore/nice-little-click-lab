export type ShelfArt = "gift" | "work" | "plan" | "season";

const shelfDesigns: Record<string, { art: ShelfArt; heading: string; note: string }> = {
  "little-gifts": { art: "gift", heading: "The gift shelf", note: "For someone who deserves a little extra thought." },
  workday: { art: "work", heading: "Workday survival", note: "For when the calendar gets ideas above its station." },
  planning: { art: "plan", heading: "The planning desk", note: "A place for all those little details." },
  occasions: { art: "season", heading: "Oddly specific occasions", note: "For the things that only come up sometimes." },
};

export function workshopShelfDesign(shelf: { id: string; name: string; description: string }) {
  return shelfDesigns[shelf.id] ?? { art: "plan" as const, heading: shelf.name, note: shelf.description };
}
