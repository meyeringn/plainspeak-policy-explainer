// Run with: node --test tests/
// No dependencies. These tests guard the promises PlainSpeak makes to readers.
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../engine.js");

const EXAMPLE = "Pursuant to the provisions set forth herein, the Department shall endeavor to facilitate the commencement of construction activities within the aforementioned transit corridor. Notwithstanding any prior notifications that may have been disseminated, residents are hereby advised that, in the event that inclement weather conditions materialize, the aforementioned project timeline may be subject to modification without additional notice.";

test("scores plain text lower than dense text", () => {
  const plain = E.score("The bus comes every ten minutes. Call us if it is late.");
  const dense = E.score(EXAMPLE);
  assert.ok(plain.grade < 6, `plain grade was ${plain.grade}`);
  assert.ok(dense.grade > 14, `dense grade was ${dense.grade}`);
});

test("the rewrite lowers the reading grade of the example notice", () => {
  const before = E.score(EXAMPLE).grade;
  const after = E.score(E.rewrite(EXAMPLE, "adult")).grade;
  assert.ok(after < before - 4, `before ${before}, after ${after}`);
});

test("'said' the verb is never changed, only the legal adjective", () => {
  assert.equal(E.rewrite("She said the bus was late.", "adult"), "She said the bus was late.");
  assert.match(E.rewrite("The fee for said permit is due.", "adult"), /this permit/);
});

test("'may' keeps its meaning (permission), including the month of May", () => {
  const out = E.rewrite("You may file in May.", "adult");
  assert.equal(out, "You may file in May.");
});

test("replacements are never rewritten a second time", () => {
  const out = E.rewrite("Paratransit is available.", "adult");
  assert.match(out, /regular routes/);
  // The gloss mentions regular routes; it must not be re-glossed or re-swapped.
  assert.equal((out.match(/\(/g) || []).length, 1);
});

test("real terms are explained once, then left alone", () => {
  const out = E.rewrite("Ask about paratransit. Paratransit runs daily.", "adult");
  assert.equal((out.match(/door-to-door/g) || []).length, 1);
  assert.match(out, /Paratransit runs daily\./);
});

test("simple past-tense passive with an actor becomes active", () => {
  assert.equal(E.activateSentence("The permit was approved by the department."), "The department approved the permit.");
  // Anything more complex is left alone on purpose.
  const complex = "The permit, which was late, was approved by the department after review.";
  assert.equal(E.activateSentence(complex), complex);
});

test("long sentences are never split inside a gloss", () => {
  const long = "Riders who need accessibility and riders who use paratransit and riders who take fixed-route service all deserve clear notices about every single change to the service.";
  const out = E.rewrite(long, "age12");
  // No sentence break may appear between an opening and closing parenthesis.
  const inside = out.match(/\(([^)]*)\)/g) || [];
  inside.forEach((g) => assert.ok(!/[.!?]\s/.test(g), `split inside gloss: ${g}`));
});

test("legal-weight words are flagged for a human check", () => {
  const found = E.findJargon("The tenant shall pay rent. Notwithstanding this, fees apply.");
  const shall = found.find((f) => f.term.toLowerCase() === "shall");
  const nw = found.find((f) => f.term.toLowerCase() === "notwithstanding");
  assert.ok(shall && shall.watch && shall.note.length > 20);
  assert.ok(nw && nw.watch);
});

test("rules use identity-first language", () => {
  E.RULES.forEach((r) => {
    assert.ok(!/people with disabilities|persons with disabilities/i.test(r.plain), r.plain);
    assert.ok(!/\bdisabled\b/.test(r.plain), `capitalize Disabled: ${r.plain}`);
  });
});

test("report card has eight checks and rewards plain writing", () => {
  const dense = E.reportCard(EXAMPLE);
  assert.equal(dense.total, 8);
  assert.ok(dense.passed <= 2, `dense passed ${dense.passed}`);
  const plain = E.reportCard("You must pay the fee by June 1. Call us if you need help. We answer every call.");
  assert.ok(plain.passed >= 7, `plain passed ${plain.passed}`);
});

test("every rule compiles to a usable pattern", () => {
  E.RULES.forEach((r) => {
    assert.ok(r.rx instanceof RegExp);
    assert.equal(typeof r.plain, "string");
  });
});
