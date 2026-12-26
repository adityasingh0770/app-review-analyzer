const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");
const app = (f) => path.join(__dirname, "..", "app", f);
require(app("logic.js"));
const A = globalThis.Analyzer;
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(app("sample.js"), "utf8"), ctx);
const SAMPLE = { header: ["Date", "Stars", "Review text", "Label", "Severity"], rows: ctx.window.SAMPLE_ROWS };

test("CSV: quotes, commas, line breaks, semicolons, UTF-16", () => {
  const t = A.parseCsv('Date,Review Text\r\n2026-01-01,"Bad, ""very"" bad\nand late"\r\n\r\n');
  assert.deepEqual(t.rows, [["2026-01-01", 'Bad, "very" bad\nand late']]);
  assert.deepEqual(A.parseCsv("a;b\n1;2,5").rows, [["1", "2,5"]]);
  const buf = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from("Review Text\n₹50 lost", "utf16le")]);
  assert.equal(A.parseCsv(A.decodeFile(buf)).rows[0][0], "₹50 lost");
});

test("columns are guessed, including a Play Console header", () => {
  const h = ["Package Name", "Device", "Review Submit Date and Time", "Review Submit Millis Since Epoch", "Star Rating", "Review Title", "Review Text"];
  assert.deepEqual(A.guessColumns(h), { text: 6, stars: 4, date: 2, label: -1, labelSeverity: -1 });
  assert.deepEqual(A.guessColumns(SAMPLE.header), { text: 2, stars: 1, date: 0, label: 3, labelSeverity: 4 });
});

test("personal details are removed and prices are kept", () => {
  assert.equal(A.redact("Mail a.b@x.co.in or call +91 98765 43210").text, "Mail [email removed] or call [number removed]");
  assert.equal(A.redact("Sent to ravi@okaxis by rider Suresh Kumar").text, "Sent to [payment ID removed] by rider [name removed]");
  for (const s of ["Paid ₹1,200 for 2 rotis in 45 minutes", "Rider had two other stops", "Support closed my chat"]) assert.equal(A.redact(s).text, s);
});

test("mixed Hindi and English is skipped, English is not", () => {
  const p = A.prepare(SAMPLE, A.guessColumns(SAMPLE.header));
  assert.equal(p.skipped.mixed, 6);
  assert.equal(p.reviews.length, 200);
  assert.equal(p.redacted, 1);
  assert.ok(A.isMixedLanguage("खाना ठंडा था"));
});

test("no more than 500 reviews, blank ones skipped", () => {
  const rows = Array.from({ length: 520 }, (_, i) => ["", "3", i < 5 ? " " : "late order " + i, ""]);
  const p = A.prepare({ rows }, { date: 0, stars: 1, text: 2, label: 3 });
  assert.deepEqual([p.reviews.length, p.skipped.empty, p.skipped.overLimit], [500, 5, 15]);
});

const list = [["A", 3], ["A", 3], ["B", 1], ["B", 2], ["C", 1], ["Unsorted", null], ["No problem", null], ["B", 1], ["C", 3], ["C", 1]]
  .map(([theme, severity], i) => ({ id: i + 1, theme, cause: "App", severity }));

test("score, counts, ties", () => {
  const r = A.rank(list, []);
  assert.deepEqual(r.themes.map((t) => [t.name, t.count, t.score.toFixed(2), t.rank]), [["A", 2, "0.60", 1], ["C", 3, "0.50", 2], ["B", 3, "0.40", 3]]);
  assert.deepEqual([r.total, r.unsorted.length, r.noProblem.length], [10, 1, 1]);
});

test("merge, rename, dismiss, restore change the ranking", () => {
  let r = A.rank(list, [{ kind: "merge", from: "B", to: "C" }]);
  assert.deepEqual(r.themes.map((t) => [t.name, t.count, t.score.toFixed(2)]), [["C", 6, "0.90"], ["A", 2, "0.60"]]);
  r = A.rank(list, [{ kind: "dismiss", theme: "A" }, { kind: "rename", from: "A", to: "Z" }]);
  assert.deepEqual([r.themes[0].name, r.dismissed[0].name], ["C", "Z"]);
  r = A.rank(list, [{ kind: "dismiss", theme: "A" }, { kind: "restore", theme: "A" }]);
  assert.equal(r.themes[0].name, "A");
});

test("Claude's reply is checked", () => {
  const reviews = [1, 2, 3, 4, 5].map((id) => ({ id, text: "x" + id }));
  const { assignments, unread } = A.readReply({ themes: [{ name: "Late", cause: "Service" }], reviews: [[1, 0, 9], [1, -1, 0], [2, 7, 2], [3, -2, 0], [99, 0, 1], [5, -1, 0]] }, reviews);
  assert.deepEqual(assignments.map((a) => [a.theme, a.severity]), [["Late", 3], ["Unsorted", null], ["No problem", null], ["Unsorted", null], ["Unsorted", null]]);
  assert.equal(unread, 2);
  assert.throws(() => A.readReply({ nope: 1 }, reviews));
});

test("the prompt holds theme names but no review's own label, and no removed detail", () => {
  const p = A.prepare(SAMPLE, A.guessColumns(SAMPLE.header));
  const prompt = A.buildPrompt(p.reviews, [...new Set(p.reviews.map((r) => r.label))]);
  assert.ok(!prompt.includes("test@example.com"));
  assert.equal(prompt.split("Late delivery").length - 1, 1);
  assert.ok(Buffer.byteLength(prompt) < 262144);
});

test("label check: themes, severity and top 3 order", () => {
  const review = (id, label, labelSeverity) => ({ id, text: "x", label, labelSeverity });
  const got = (id, theme, severity) => ({ id, theme, cause: "", severity });
  const reviews = [review(1, "A", 3), review(2, "A", 3), review(3, "B", 1), review(4, "Unsorted", null)];
  let c = A.checkLabels([got(1, "a", 3), got(2, "A", 1), got(3, "B", 1), got(4, "Unsorted", null)], reviews);
  assert.deepEqual([c.right, c.severity, c.top.shared], [4, { compared: 3, right: 2 }, 2]);
  c = A.checkLabels([got(1, "A", 1), got(2, "B", 3), got(3, "B", 1), got(4, "Unsorted", null)], reviews);
  assert.deepEqual([c.right, c.top.expected, c.top.got, c.top.sameOrder], [3, ["A", "B"], ["B", "A"], false]);
  assert.equal(A.checkLabels([got(1, "A", 1)], [review(1, "A", null)]).top, null);
});

test("the labeled CSV gives the same result as the built-in sample", () => {
  const t = A.parseCsv(fs.readFileSync(path.join(__dirname, "..", "data", "sample_reviews_labeled.csv"), "utf8"));
  const run = (table) => { const p = A.prepare(table, A.guessColumns(table.header)); return A.checkLabels(A.analyzeByRules(p.reviews), p.reviews); };
  assert.deepEqual([run(t).right, run(t).severity, run(t).top], [run(SAMPLE).right, run(SAMPLE).severity, run(SAMPLE).top]);
});

test("sample: every quote is word for word, counts match, accuracy printed", () => {
  const p = A.prepare(SAMPLE, A.guessColumns(SAMPLE.header));
  const as = A.analyzeByRules(p.reviews);
  const r = A.rank(as, []);
  const byId = new Map(p.reviews.map((x) => [x.id, x]));
  assert.equal(r.themes.reduce((n, t) => n + t.count, 0) + r.unsorted.length + r.noProblem.length, 200);
  const summary = A.buildSummary(r, byId, "sample");
  const quotes = [...summary.matchAll(/^ {3}"(.*)"$/gm)].map((m) => m[1]);
  assert.equal(quotes.length, 5);
  for (const q of quotes) assert.ok(p.reviews.some((x) => x.text === q));
  const c = A.checkLabels(as, p.reviews);
  console.log("rules vs labels:", c.right, "/", c.labeled, JSON.stringify(c.severity), JSON.stringify(c.top));
  console.log(r.themes.slice(0, 6).map((t) => t.name + " " + t.count + " " + t.score.toFixed(3)).join("\n"));
  if (process.env.SHOW) for (const m of c.misses) console.log(m.label, "->", m.got, "|", m.text);
});
