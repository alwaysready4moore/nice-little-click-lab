import { GiftSample } from "./GiftSample";
import { createProject, seatPositions } from "@/lib/seating";
import styles from "./product-preview.module.css";

const room = createProject("wedding");
const sampleGuestSeats: Record<string, string> = {
  "0-0": "JOSIE",
  "0-2": "ELI",
  "0-4": "SAM",
  "0-6": "RUE",
  "1-1": "MAYA",
  "1-5": "BEN",
};

export function ProductPreview({ slug }: { slug: string }) {
  if (slug === "custom-crossword" || slug === "custom-word-search") return <GiftSample kind={slug === "custom-crossword" ? "crossword" : "wordsearch"} />;
  if (slug === "coming-eventually") return (
    <figure className={styles.preview}>
      <figcaption className={styles.caption}><span>For a gift arriving late</span><span className={styles.sample}>Sample certificate</span></figcaption>
      <svg viewBox="0 0 600 350" role="img" aria-label="Sample cream and dusty red gift-delay certificate with a little parcel" className="mx-auto w-full max-w-[34rem]">
        <rect x="4" y="4" width="592" height="342" rx="4" fill="#fff6e5" stroke="#853d33" strokeWidth="3"/>
        <rect x="13" y="13" width="574" height="324" rx="2" fill="none" stroke="#d9ad80"/>
        <text x="300" y="36" fontSize="10" textAnchor="middle" fill="#853d33" fontFamily="Georgia">NICE LITTLE CLICK LAB · SPECIAL DELIVERY</text>
        <g transform="translate(300 85)" stroke="#853d33" strokeWidth="2">
          <path d="M-32 -10 L-18 -25 H18 L32 -10" fill="#d9ad80"/>
          <rect x="-32" y="-10" width="64" height="40" fill="#d9ad80"/>
          <path d="M-5 -25 V30 H5 V-25" fill="#fff6e5"/>
          <rect x="14" y="2" width="13" height="10" fill="#fff6e5"/>
        </g>
        <g transform="translate(522 70) rotate(12)" fill="none" stroke="#853d33" opacity=".75"><circle r="25"/><circle r="21" strokeDasharray="2 2"/><path d="M26 -8 H49 M26 0 H49 M26 8 H49"/><text y="3" textAnchor="middle" fontSize="7" fill="#853d33" stroke="none">DELAYED</text></g>
        <text x="300" y="153" fontSize="41" textAnchor="middle" fill="#853d33" fontFamily="Favorite Child, Georgia">Coming Eventually</text>
        <text x="300" y="178" fontSize="15" textAnchor="middle" fill="#853d33" fontFamily="Mimosa, Georgia">Your gift is coming</text>
        <path d="M58 194 H542 M58 272 H542" stroke="#d9ad80"/>
        <text x="300" y="223" textAnchor="middle" fontSize="19" fill="#853d33" fontFamily="Mimosa, Georgia">For someone special</text>
        <text x="300" y="249" textAnchor="middle" fontSize="16" fill="#853d33" fontFamily="Mimosa, Georgia">Your present will follow.</text>
        <text x="300" y="290" textAnchor="middle" fontSize="10" fill="#853d33" fontFamily="Georgia">EXPECTED ARRIVAL</text>
        <text x="300" y="315" textAnchor="middle" fontSize="23" fill="#853d33" fontFamily="Mimosa, Georgia">To be confirmed</text>
      </svg>
    </figure>
  );
  if (slug === "take-your-seat") return (
    <figure className={styles.preview}>
      <figcaption className={styles.caption}><span>Everyone has a place</span><span className={styles.sample}>Sample layout</span></figcaption>
      <svg viewBox="0 0 1200 800" className={styles.room} role="img" aria-label="Sample wedding seating chart with six round tables, eight seats per table, and six guests assigned by name">
        {room.furniture.map((table, index) => (
          <g key={table.id}>
            {seatPositions(table).map((seat, i) => {
              const guest = sampleGuestSeats[`${index}-${i}`];
              const x = table.x + seat.x;
              const y = table.y + seat.y;
              return (
                <g key={i}>
                  <rect x={x - seat.width / 2} y={y - seat.height / 2} width={seat.width} height={seat.height} rx="10" fill={guest ? "#d6e8d9" : "#fffaf2"} stroke="#315f5b" strokeWidth="3" />
                  {guest && <text x={x} y={y + 4} textAnchor="middle" fontSize="13" fontWeight="700" fill="#315f5b">{guest}</text>}
                </g>
              );
            })}
            <ellipse cx={table.x} cy={table.y} rx="59" ry="48" fill={index % 2 ? "#d6e8d9" : "#f6d3c8"} stroke="#39352f" strokeWidth="4" />
            <text x={table.x} y={table.y + 5} textAnchor="middle" fontSize="22" fill="#222">{index + 1}</text>
          </g>
        ))}
      </svg>
      <p className={styles.seatingGuests}>✿ 6 guests seated · 42 seats ready to fill</p>
    </figure>
  );
  return <LittleToolPreview slug={slug} />;
}

function LittleToolPreview({ slug }: { slug: string }) {
  const examples: Record<string, { title: string; tag: string; value: string; note: string; detail: string; tone: string }> = {
    "meeting-cost-ticker": { title: "The cost of this meeting", tag: "MEETING IN PROGRESS", value: "$142.50", note: "00:30:00 elapsed", detail: "6 attendees · $285 combined hourly cost", tone: "ticker" },
    "please-advise": { title: "Inbox orientation", tag: "NEW MESSAGE · 01", value: "RE: Lunch plans", note: "Do all 42 recipients really need a reply?", detail: "Reply  ·  Reply all  ·  Ignore", tone: "inbox" },
    "should-have-been-an-email": { title: "A calendar verdict", tag: "MEETING REVIEW", value: "Try an email.", note: "Some things can stay in the inbox.", detail: "Seven questions. One little verdict.", tone: "verdict" },
    "gift-budget-splitter": { title: "One budget, four gifts", tag: "THE GIFT LIST", value: "$100.00", note: "$25 · $25 · $25 · $25", detail: "An illustrative equal split, no reserve", tone: "budget" },
    "halloween-candy-calculator": { title: "The porch is prepared", tag: "CANDY COUNT", value: "180 pieces", note: "60 visitors × 3 treats", detail: "Example before backup candy", tone: "candy" },
  };
  const example = examples[slug];
  if (!example) return null;
  return (
    <figure className={styles.preview}>
      <figcaption className={styles.caption}><span>{example.title}</span><span className={styles.sample}>Illustrative example</span></figcaption>
      <div className={`${styles.toolMini} ${styles[example.tone]}`}>
        <span className={styles.miniTag}>{example.tag}</span>
        <strong className={styles.miniValue}>{example.value}</strong>
        <span className={styles.miniNote}>{example.note}</span>
        <span className={styles.miniDetail}>{example.detail}</span>
      </div>
    </figure>
  );
}
