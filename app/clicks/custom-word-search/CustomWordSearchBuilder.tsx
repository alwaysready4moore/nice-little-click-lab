"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { generateWordSearch, normalizeWord, type WordSearchDifficulty, type WordSearchInput, type WordSearchResult, type WordSearchTheme } from "../../../lib/wordsearch";
import type { WordSearchPurchasePayload } from "../../../lib/wordsearch/purchase";
import { savePurchaseBackup } from "../../../lib/purchase-backup";
import { readSessionItem, removeSessionItem, writeSessionItem } from "../../../lib/session-storage";
import styles from "./custom-word-search.module.css";

const starters: WordSearchInput[] = Array.from({ length: 10 }, (_, index) => ({ id: `word-${index + 1}`, word: "" }));
const exampleWords = ["Peaches", "Bookshop", "Sunday", "Baltimore", "Honey", "Museum", "Pancakes", "Garden", "Josie", "Chapter One", "Road Trip", "Blueberries"].map((word, index) => ({ id: `example-${index + 1}`, word }));

function makeId() { return `word-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }

export function CustomWordSearchBuilder({ giftSample }: { giftSample?: ReactNode }) {
  const [title, setTitle] = useState("A Little Word Search About Us");
  const [dedication, setDedication] = useState("");
  const [words, setWords] = useState<WordSearchInput[]>(starters);
  const [difficulty, setDifficulty] = useState<WordSearchDifficulty>("medium");
  const [theme, setTheme] = useState<WordSearchTheme>("classic");
  const [includeClickOnAnswerKey, setIncludeClickOnAnswerKey] = useState(true);
  const [result, setResult] = useState<WordSearchResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [checkoutState, setCheckoutState] = useState<"idle" | "loading">("idle");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [draftRestored, setDraftRestored] = useState(false);

  const completed = useMemo(() => words.filter((item) => normalizeWord(item.word).length >= 2), [words]);
  const errors = useMemo(() => {
    const seen = new Map<string, number>();
    completed.forEach((item) => seen.set(normalizeWord(item.word), (seen.get(normalizeWord(item.word)) ?? 0) + 1));
    return new Map(words.map((item) => {
      const normalized = normalizeWord(item.word);
      let message = "";
      if (item.word.trim() && normalized.length < 2) message = "Use at least two letters.";
      else if (normalized.length > 20) message = "Keep this to 20 letters or fewer.";
      else if (normalized && (seen.get(normalized) ?? 0) > 1) message = "This word is already hiding in the list.";
      return [item.id, message];
    }));
  }, [words, completed]);
  const errorCount = [...errors.values()].filter(Boolean).length;
  const validWordCount = words.filter((item) => {
    const normalized = normalizeWord(item.word);
    return normalized.length >= 2 && normalized.length <= 20 && !errors.get(item.id);
  }).length;
  const wordsRemaining = Math.max(0, 10 - validWordCount);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = readSessionItem("nlcl-wordsearch:draft");
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<WordSearchPurchasePayload> & {
            previewGenerated?: boolean;
          };
          if (Array.isArray(parsed.words) && parsed.words.length >= 10 && parsed.words.length <= 30) {
            setTitle(typeof parsed.title === "string" ? parsed.title : "A Little Word Search About Us");
            setDedication(typeof parsed.dedication === "string" ? parsed.dedication : "");
            setWords(parsed.words);
            setDifficulty(parsed.difficulty ?? "medium");
            setTheme(parsed.theme ?? "classic");
            setIncludeClickOnAnswerKey(parsed.includeClickOnAnswerKey ?? true);
            if (parsed.previewGenerated ?? parsed.words.every((item) => normalizeWord(item.word).length >= 2)) {
              try { setResult(generateWordSearch(parsed.words, parsed.difficulty ?? "medium")); }
              catch { setResult(null); }
            }
          }
        }
        if (new URLSearchParams(window.location.search).get("checkout") === "cancelled") {
          setNotice(stored ? "Checkout cancelled. Review your restored draft before trying again." : "Checkout cancelled. No saved draft was found in this tab.");
        }
      } catch {
        removeSessionItem("nlcl-wordsearch:draft");
      } finally {
        setDraftRestored(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!draftRestored) return;
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem("nlcl-wordsearch:draft", JSON.stringify({
          title, dedication, words, difficulty, theme, includeClickOnAnswerKey,
          previewGenerated: Boolean(result),
        }));
      } catch {
        // The editor remains usable if browser storage is blocked.
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [draftRestored, title, dedication, words, difficulty, theme, includeClickOnAnswerKey, result]);

  function clearDraft() {
    removeSessionItem("nlcl-wordsearch:draft");
    setTitle("A Little Word Search About Us");
    setDedication("");
    setWords(starters.map((item) => ({ ...item })));
    setDifficulty("medium");
    setTheme("classic");
    setIncludeClickOnAnswerKey(true);
    setResult(null);
    setCheckoutError(null);
    setNotice("Draft cleared. You can start fresh.");
  }

  function purchasePayload(): WordSearchPurchasePayload {
    return {
      title: title.trim() || "A Little Word Search About Us",
      dedication: dedication.trim(),
      words: completed, difficulty, theme, includeClickOnAnswerKey,
    };
  }

  function updateWord(id: string, value: string) {
    setWords((current) => current.map((item) => item.id === id ? { ...item, word: value } : item));
    setResult(null); setNotice(null); setCheckoutError(null);
  }
  function addWord() { if (words.length < 30) setWords((current) => [...current, { id: makeId(), word: "" }]); }
  function removeWord(id: string) { if (words.length > 10) setWords((current) => current.filter((item) => item.id !== id)); setResult(null); }
  function loadExample() {
    setWords(exampleWords.map((item) => ({ ...item })));
    setTitle("Our Favorite Things");
    setDedication("A small puzzle made from very good memories.");
    try {
      setResult(generateWordSearch(exampleWords, difficulty));
      setNotice("Here's a sample puzzle. Change any word to make it yours.");
      window.requestAnimationFrame(() => {
        document.getElementById("preview-heading")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch {
      setResult(null);
      setNotice("Example words loaded. Select Make my word search to see the puzzle.");
    }
  }

  function buildPuzzle() {
    const ready = words.filter((item) => normalizeWord(item.word).length >= 2);
    const hasErrors = [...errors.values()].some(Boolean);
    if (ready.length < 10) { setNotice("Add at least ten valid words before Click starts hiding them."); return; }
    if (hasErrors) { setNotice("Fix the highlighted words first. Click is strict about duplicates and very long hiding places."); return; }
    try {
      setResult(generateWordSearch(ready, difficulty));
      setNotice("Click found a hiding place for every word.");
    } catch { setNotice("One of these words needs a shorter hiding place. Try trimming the longest one."); }
  }

  async function startCheckout() {
    if (!result) return;
    const payload = purchasePayload();
    setCheckoutState("loading"); setCheckoutError(null);
    try {
      const response = await fetch("/api/wordsearch/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json() as { url?: string; puzzleHash?: string; error?: string };
      if (!response.ok || !data.url || !data.puzzleHash) throw new Error(data.error || "Checkout could not start.");
      if (!writeSessionItem(`nlcl-wordsearch:${data.puzzleHash}`, JSON.stringify(payload))) {
        throw new Error("This browser could not save your purchase details. You have not been charged. Save your backup and allow browser session storage before trying again.");
      }
      writeSessionItem("nlcl-wordsearch:draft", JSON.stringify(payload));
      window.location.assign(data.url);
    } catch (error) { setCheckoutState("idle"); setCheckoutError(error instanceof Error ? error.message : "Checkout could not start."); }
  }

  return <div className={`${styles.page} ${styles[theme]}`}>
    <section className={styles.hero}>
      <p className={styles.eyebrow}>Click No. 004 · $3 gift</p>
      <h1>Hide your favorite people, places, and nonsense in a word search.</h1>
      <p>Make a printable puzzle from names, memories, inside jokes, and the oddly specific things your person loves.</p>
    </section>

    {!result && giftSample}
    <div className={styles.workspace}>
      <section className={styles.editor} aria-labelledby="words-heading">
        <div className={styles.sectionHeading}><div><p className={styles.step}>Step 1</p><h2 id="words-heading">Your words</h2></div><button className={styles.secondaryButton} type="button" onClick={loadExample}>See a sample puzzle</button></div>
        <div className={styles.giftDetails}>
          <label>Puzzle title<input value={title} maxLength={60} onChange={(event) => { setTitle(event.target.value); setResult(null); }} /></label>
          <label>Short dedication <span>(optional)</span><input value={dedication} maxLength={100} placeholder="For Maya, finder of everything" onChange={(event) => setDedication(event.target.value)} /></label>
        </div>
        <p role="status" aria-live="polite">{errorCount > 0 ? `${errorCount} word ${errorCount === 1 ? "needs" : "entries need"} attention.` : "All entered words pass the initial checks."}</p>
        <div className={styles.wordProgress}>
          <div className={styles.progressText}>
            <strong>{validWordCount < 10 ? `${validWordCount} of 10 words ready` : `${validWordCount} valid words ready`}</strong>
            <span>{wordsRemaining > 0 ? `${wordsRemaining} more to go` : "Ready for a preview!"}</span>
          </div>
          <progress className={styles.progressTrack} value={Math.min(validWordCount, 10)} max={10} aria-label="Progress toward ten valid words" />
          <p>Add at least 10 different words or short phrases to make your puzzle. You can use up to 30.</p>
        </div>
        <div className={styles.wordList}>
          {words.map((item, index) => <div className={styles.wordRow} key={item.id}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <label><span className={styles.visuallyHidden}>Word {index + 1}</span><input value={item.word} maxLength={40} placeholder={index === 0 ? "A name, place, memory, or favorite thing" : ""} aria-invalid={Boolean(errors.get(item.id))} aria-describedby={errors.get(item.id) ? `word-error-${item.id}` : undefined} onChange={(event) => updateWord(item.id, event.target.value)} />{errors.get(item.id) && <small id={`word-error-${item.id}`}>{errors.get(item.id)}</small>}</label>
            {words.length > 10 && <button type="button" aria-label={`Remove word ${index + 1}`} onClick={() => removeWord(item.id)}>×</button>}
          </div>)}
        </div>
        <div className={styles.editorFooter}><button className={styles.secondaryButton} type="button" disabled={words.length >= 30} onClick={addWord}>+ Add another word</button><button className={styles.textButton} type="button" onClick={clearDraft}>Clear my draft</button></div>

        <fieldset className={styles.options}><legend>Difficulty</legend>{(["easy", "medium", "hard"] as WordSearchDifficulty[]).map((value) => <label key={value}><input type="radio" name="difficulty" checked={difficulty === value} onChange={() => { setDifficulty(value); setResult(null); }} /><strong>{value}</strong><span>{value === "easy" ? "Forward only" : value === "medium" ? "Some words run backward" : "Every direction is fair game"}</span></label>)}</fieldset>
        <fieldset className={styles.options}><legend>Paper mood</legend>{(["classic", "celebration", "kids"] as WordSearchTheme[]).map((value) => <label key={value}><input type="radio" name="theme" checked={theme === value} onChange={() => setTheme(value)} /><strong>{value}</strong><span>{value === "classic" ? "Warm and quietly giftable" : value === "celebration" ? "Confetti without the cleanup" : "Bright, friendly, still printable"}</span></label>)}</fieldset>
        <button className={styles.primaryButton} type="button" onClick={buildPuzzle}>Make my word search</button>
        {notice && <p className={styles.notice} role="status">{notice}</p>}
      </section>

      <section className={styles.preview} aria-labelledby="preview-heading">
        <div className={styles.sectionHeading}><div><p className={styles.step}>Step 2</p><h2 id="preview-heading">Your puzzle</h2></div>{result && <span className={styles.previewNote}>Watermarked preview</span>}</div>
        {!result ? <div className={styles.emptyState}><div className={styles.letterCloud} aria-hidden="true">W O R D<br/>S E A R<br/>C H ! !</div><p>Your puzzle will appear once ten words are ready to disappear.</p></div> : <div className={styles.paper}>
          <div className={styles.watermark} aria-hidden="true">PREVIEW · PURCHASE TO PRINT</div>
          <header><p>CUSTOM WORD SEARCH</p><h3>{title || "A Little Word Search About Us"}</h3>{dedication && <span>{dedication}</span>}</header>
          <div className={styles.visuallyHidden} role="img" aria-label={`Word search preview: ${result.size} by ${result.size} letters, ${difficulty} difficulty, ${theme} theme. Hidden words: ${result.words.join(", ")}.`} />
          <div className={styles.grid} aria-hidden="true" style={{ gridTemplateColumns: `repeat(${result.size}, 1fr)` }}>{result.grid.flatMap((row, rowIndex) => row.map((letter, colIndex) => <span key={`${rowIndex}-${colIndex}`}>{letter}</span>))}</div>
          <div className={styles.wordBank} aria-hidden="true">{result.words.map((word) => <span key={word}>{word}</span>)}</div>
          <footer>Nice Little Click Lab · Click No. 004</footer>
        </div>}
        {result && <div className={styles.purchaseBox}><label className={styles.checkLabel}><input type="checkbox" checked={includeClickOnAnswerKey} onChange={(event) => setIncludeClickOnAnswerKey(event.target.checked)} />Let Click sign the answer key</label><p><strong>$3, one time.</strong> Your two-page PDF includes the printable puzzle on page one and its answer key on page two. Preview first, with no account needed.</p>
          <p><strong>Keep your words safe.</strong> Your draft is saved temporarily when browser storage is available. Closing the tab, clearing browser data, or changing devices may lose it. Save a backup before paying; the Lab cannot recover your original puzzle.</p>
          <button className={styles.secondaryButton} type="button" onClick={() => savePurchaseBackup("wordsearch", purchasePayload())}>Save purchase backup (.json)</button>
          <button className={styles.buyButton} type="button" disabled={checkoutState === "loading"} onClick={startCheckout}>{checkoutState === "loading" ? "Opening checkout..." : "Get the printable PDF · $3"}</button>{checkoutError && <p className={styles.error} role="alert">{checkoutError}</p>}<small>Your entries are sent to the Lab’s server for checkout validation and PDF generation, never to an AI service. The Lab does not keep a recoverable copy.</small></div>}
      </section>
    </div>
  </div>;
}
