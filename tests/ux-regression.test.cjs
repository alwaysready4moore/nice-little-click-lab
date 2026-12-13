// Small dependency-free regression suite; uses the project's existing
// TypeScript dev dependency to load its pure validation/layout modules.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const cache = new Map();
function loadTypeScript(relativePath) {
  const file = path.resolve(root, relativePath);
  if (cache.has(file)) return cache.get(file);
  const source = fs.readFileSync(file, "utf8");
  const compiled = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  cache.set(file, mod.exports);
  const localRequire = (request) => {
    if (!request.startsWith(".")) return require(request);
    const resolved = path.resolve(path.dirname(file), request);
    const candidate = fs.existsSync(resolved + ".ts") ? resolved + ".ts" : resolved;
    if (!fs.existsSync(candidate)) throw new Error("Missing test dependency: " + candidate);
    return loadTypeScript(path.relative(root, candidate));
  };
  const wrapper = vm.runInThisContext("(function(require, module, exports) { " + compiled + "\n})", { filename: file });
  wrapper(localRequire, mod, mod.exports);
  return mod.exports;
}

const { meetingReceiptCanvasHeight, meetingReceiptFooterTop, meetingReceiptLastRowBottom } =
  loadTypeScript("lib/meeting-receipt-layout.ts");
const { parseCrosswordPurchasePayload } = loadTypeScript("lib/crossword/purchase.ts");
const { parseWordSearchPurchasePayload } = loadTypeScript("lib/wordsearch/purchase.ts");
const { canonicalizePurchaseBackup } = loadTypeScript("lib/purchase-backup.ts");

test("receipts fit one, eight, twelve and twenty attendee groups", () => {
  for (const count of [1, 8, 12, 20]) {
    const height = meetingReceiptCanvasHeight(count);
    assert.ok(height >= 1600);
    assert.ok(meetingReceiptFooterTop(count) - meetingReceiptLastRowBottom(count) >= 60,
      "footer must clear attendee rows for " + count + " groups");
  }
});

test("crossword checkout accepts eight valid entries but rejects duplicates", () => {
  const entries = ["PEACHES", "BALTIMORE", "BEES", "BOOKSHOP", "JOSIE", "HONEY", "SUNDAY", "MUSEUM"]
    .map((answer, index) => ({ id: "entry-" + index, answer, clue: "Clue " + index }));
  const payload = { title: "A puzzle", dedication: "", includeClickOnAnswerKey: true, entries };
  assert.equal(parseCrosswordPurchasePayload(payload)?.entries.length, 8);
  assert.equal(parseCrosswordPurchasePayload({ ...payload, entries: [entries[0], entries[0], ...entries.slice(2)] }), null);
  assert.equal(parseCrosswordPurchasePayload({ ...payload, entries: entries.slice(1) }), null);
});

test("word search rejects duplicate, short and overlong words", () => {
  const words = ["PEACHES", "BALTIMORE", "BEES", "BOOKSHOP", "JOSIE", "HONEY", "SUNDAY", "MUSEUM", "GARDEN", "PIZZA"]
    .map((word, index) => ({ id: "word-" + index, word }));
  const payload = { title: "A search", dedication: "", difficulty: "medium", theme: "classic", includeClickOnAnswerKey: true, words };
  assert.equal(parseWordSearchPurchasePayload(payload)?.words.length, 10);
  assert.equal(parseWordSearchPurchasePayload({ ...payload, words: [words[0], words[0], ...words.slice(2)] }), null);
  assert.equal(parseWordSearchPurchasePayload({ ...payload, words: [{ id: "one", word: "A" }, ...words.slice(1)] }), null);
  assert.equal(parseWordSearchPurchasePayload({ ...payload, words: [{ id: "long", word: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" }, ...words.slice(1)] }), null);
});

test("portable backups use the exact canonical payload recorded in Stripe", () => {
  const rawCrossword = {
    title: "  My Crossword  ",
    dedication: " hello ",
    includeClickOnAnswerKey: true,
    entries: ["PEACHES", "BALTIMORE", "BEES", "BOOKSHOP", "JOSIE", "HONEY", "SUNDAY", "MUSEUM"]
      .map((answer, index) => ({ id: "custom-" + index, answer, clue: "Clue " + index })),
  };
  const expectedCrossword = parseCrosswordPurchasePayload(rawCrossword);
  assert.equal(
    JSON.stringify(canonicalizePurchaseBackup("crossword", rawCrossword)),
    JSON.stringify(expectedCrossword),
  );
  assert.equal(expectedCrossword.entries[0].id, "memory-1");

  const rawWordSearch = {
    title: "  My Word Search ",
    dedication: " hi ",
    difficulty: "medium",
    theme: "classic",
    includeClickOnAnswerKey: false,
    words: ["PEACHES", "BALTIMORE", "BEES", "BOOKSHOP", "JOSIE", "HONEY", "SUNDAY", "MUSEUM", "GARDEN", "PIZZA"]
      .map((word, index) => ({ id: "draft-" + index, word })),
  };
  const expectedWordSearch = parseWordSearchPurchasePayload(rawWordSearch);
  assert.equal(
    JSON.stringify(canonicalizePurchaseBackup("wordsearch", rawWordSearch)),
    JSON.stringify(expectedWordSearch),
  );
  assert.equal(expectedWordSearch.words[0].id, "word-1");
});


const { readSessionItem, writeSessionItem, removeSessionItem } = loadTypeScript("lib/session-storage.ts");
const { readMatchingStoredPurchase, readMatchingPurchaseBackup } = loadTypeScript("lib/purchase-backup.ts");
const { createHash } = require("node:crypto");

test("unavailable session storage does not crash the editor or receipt recovery", async () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, get() { throw new Error("Storage blocked"); } });
  try {
    assert.equal(readSessionItem("draft"), null);
    assert.equal(writeSessionItem("draft", "{}"), false);
    assert.doesNotThrow(() => removeSessionItem("draft"));
    assert.equal(await readMatchingStoredPurchase("crossword", "missing"), null);
  } finally {
    if (old) Object.defineProperty(globalThis, "sessionStorage", old);
    else delete globalThis.sessionStorage;
  }
});

test("paid receipt recovery rejects corrupt or mismatched storage and accepts a matching backup", async () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  const oldCrypto = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  const values = new Map();
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  } });
  if (!globalThis.crypto?.subtle) Object.defineProperty(globalThis, "crypto", { configurable: true, value: require("node:crypto").webcrypto });
  try {
    const answers = ["PEACHES", "BALTIMORE", "BEES", "BOOKSHOP", "JOSIE", "HONEY", "SUNDAY", "MUSEUM", "GARDEN", "PIZZA"];
    for (const kind of ["crossword", "wordsearch"]) {
      const raw = kind === "crossword"
        ? { title: " Gift ", dedication: "", includeClickOnAnswerKey: true, entries: answers.slice(0, 8).map((answer, i) => ({ id: "x" + i, answer, clue: "Clue " + i })) }
        : { title: " Gift ", dedication: "", includeClickOnAnswerKey: true, difficulty: "medium", theme: "classic", words: answers.map((word, i) => ({ id: "x" + i, word })) };
      const canonical = canonicalizePurchaseBackup(kind, raw);
      const hash = createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
      const key = "nlcl-" + kind + ":" + hash;
      assert.equal(await readMatchingStoredPurchase(kind, hash), null);
      writeSessionItem(key, "{broken");
      assert.equal(await readMatchingStoredPurchase(kind, hash), null);
      writeSessionItem(key, JSON.stringify({ ...raw, title: "Wrong gift" }));
      assert.equal(await readMatchingStoredPurchase(kind, hash), null);
      writeSessionItem(key, JSON.stringify(raw));
      assert.deepEqual(await readMatchingStoredPurchase(kind, hash), canonical);
      const file = new Blob([JSON.stringify({ format: "nice-little-click-lab-purchase-backup", version: 1, kind, payload: raw })]);
      assert.deepEqual(await readMatchingPurchaseBackup(file, kind, hash), canonical);
      await assert.rejects(readMatchingPurchaseBackup(file, kind, "wrong"), /does not match/);
    }
  } finally {
    if (old) Object.defineProperty(globalThis, "sessionStorage", old);
    else delete globalThis.sessionStorage;
    if (oldCrypto) Object.defineProperty(globalThis, "crypto", oldCrypto);
    else delete globalThis.crypto;
  }
});

test("illustrative gift samples contain complete real puzzles", () => {
  const { crosswordGiftSample, wordSearchGiftSample } = loadTypeScript("lib/gift-samples.ts");
  assert.equal(crosswordGiftSample.success, true);
  assert.equal(crosswordGiftSample.unplaced.length, 0);
  assert.equal(crosswordGiftSample.placements.length, 8);
  assert.equal(wordSearchGiftSample.placements.length, 10);
  for (const p of wordSearchGiftSample.placements) {
    let actual = "";
    for (let i = 0; i < p.normalized.length; i++) actual += wordSearchGiftSample.grid[p.startRow + i * p.deltaRow][p.startCol + i * p.deltaCol];
    assert.equal(actual, p.normalized);
  }
});

test("every live Click has exactly one collection and valid related links", () => {
  const { clicks } = loadTypeScript("data/clicks.ts");
  const { clickCollections, getRelatedClicks } = loadTypeScript("data/click-collections.ts");
  const all = clickCollections.flatMap(shelf => shelf.items.map(click => click.slug));
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual([...all].sort(), clicks.map(click => click.slug).sort());
  const live = clicks.filter(click => click.status === "live");
  for (const click of live) {
    const related = getRelatedClicks(click.slug);
    assert.ok(related.length <= 2);
    assert.equal(new Set(related.map(item => item.slug)).size, related.length);
    for (const item of related) {
      assert.notEqual(item.slug, click.slug);
      assert.equal(item.status, "live");
      assert.ok(live.some(candidate => candidate.slug === item.slug));
    }
  }
});

test("paid receipt paths are excluded from analytics without excluding puzzle builders", () => {
  const { receiptPaths, isReceiptPath } = loadTypeScript("lib/analytics-policy.ts");
  for (const path of receiptPaths) {
    assert.equal(isReceiptPath(path), true);
    assert.equal(isReceiptPath(path + "/"), true);
    assert.equal(isReceiptPath(path.replace("/success", "")), false);
  }
  for (const path of ["/", "/clicks", "/guides", "/clicks/coming-eventually"]) {
    assert.equal(isReceiptPath(path), false);
  }
});
