import { crosswordGiftSample, wordSearchGiftSample } from "@/lib/gift-samples";
import styles from "./product-preview.module.css";

type GiftKind = "crossword" | "wordsearch";

function PuzzleGrid({ kind, solved }: { kind: GiftKind; solved: boolean }) {
  if (kind === "crossword") {
    const { grid } = crosswordGiftSample;
    return (
      <svg viewBox={`-1 -1 ${grid.cols * 20 + 2} ${grid.rows * 20 + 2}`} className={styles.giftGrid} aria-hidden="true">
        {grid.cells.map((cell) => (
          <g key={`${cell.row}-${cell.col}`}>
            <rect x={cell.col * 20} y={cell.row * 20} width="20" height="20" fill="#fffdf9" stroke="#574d40" strokeWidth=".8" />
            {cell.number && <text x={cell.col * 20 + 2} y={cell.row * 20 + 6} fontSize="5" fill="#574d40">{cell.number}</text>}
            {solved && <text x={cell.col * 20 + 10} y={cell.row * 20 + 15} textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#392e23">{cell.letter}</text>}
          </g>
        ))}
      </svg>
    );
  }
  const sample = wordSearchGiftSample;
  const cell = 20;
  return (
    <svg viewBox={`0 0 ${sample.size * cell} ${sample.size * cell}`} className={styles.giftGrid} aria-hidden="true">
      {solved && sample.placements.map((placement) => (
        <line key={placement.id} x1={(placement.startCol + .5) * cell} y1={(placement.startRow + .5) * cell} x2={(placement.endCol + .5) * cell} y2={(placement.endRow + .5) * cell} stroke="#f1c97b" strokeWidth="16" strokeLinecap="round" opacity=".8" />
      ))}
      {sample.grid.flatMap((row, r) => row.map((letter, c) => <text key={`${r}-${c}`} x={c * cell + 10} y={r * cell + 14} textAnchor="middle" fontSize="12" fill="#392e23" fontFamily="monospace">{letter}</text>))}
    </svg>
  );
}

export function GiftSample({ kind, showcase = false }: { kind: GiftKind; showcase?: boolean }) {
  const crossword = kind === "crossword";
  const title = crossword ? "Our Story, One Clue at a Time" : "Our Favorite Things";
  return (
    <figure className={`${styles.giftSample} ${showcase ? styles.giftShowcase : ""}`}>
      <div className={styles.giftSheets} aria-hidden="true">
        {[false, true].map((solved) => (
          <div key={String(solved)} className={`${styles.giftSheet} ${solved ? styles.answerSheet : ""}`}>
            <span className={styles.sheetLabel}>{solved ? "ANSWER KEY" : crossword ? "MADE ESPECIALLY FOR YOU" : "CUSTOM WORD SEARCH"}</span>
            <span className={styles.sheetTitle}>{title}</span>
            <span className={styles.sheetDedication}>For the person who remembers everything.</span>
            <PuzzleGrid kind={kind} solved={solved} />
            {crossword ? (
              <div className={styles.sampleClues}>
                {(["across", "down"] as const).map((direction) => (
                  <div key={direction}>
                    <b>{direction === "across" ? "Across" : "Down"}</b>
                    {crosswordGiftSample[direction].slice(0, 2).map((clue) => <span key={clue.id}>{clue.number}. {clue.clue}</span>)}
                  </div>
                ))}
              </div>
            ) : <div className={styles.sampleWordBank}>{wordSearchGiftSample.words.slice(0, 6).map((word) => <span key={word}>{word}</span>)}</div>}
            <span className={styles.sheetFooter}>NICE LITTLE CLICK LAB</span>
          </div>
        ))}
      </div>
      <figcaption className={styles.giftCaption}>
        <span className={styles.sample}>Illustrative gift sample</span>
        <strong>{showcase ? "Something personal, ready to print." : "A puzzle and its answer key"}</strong>
        {showcase && <p>Make it with your own {crossword ? "answers and clues" : "words and memories"}. The {crossword ? "$4" : "$3"} download includes two printable PDF pages: the puzzle and its answer key.</p>}
        <span>{showcase ? "Preview your own puzzle free before buying. Sample layout is illustrative; your finished PDF may differ." : "Two printable pages · Preview free"}</span>
      </figcaption>
    </figure>
  );
}
