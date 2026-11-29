/*
 * PlainSpeak engine: scoring, plain-language rules, redline, and report card.
 *
 * Pure functions only. No DOM, no network. index.html loads this file in the
 * browser, and tests/engine.test.js loads it in Node (`node --test`).
 * Change a rule here and run the tests before you open a pull request.
 */
(function (root) {
  "use strict";

  /* ---------------------------------------------------------------------
   * 1. Reading-level scoring (Flesch-Kincaid grade, Flesch Reading Ease)
   * ------------------------------------------------------------------- */

  function countSyllables(word) {
    word = word.toLowerCase().replace(/[^a-z]/g, "");
    if (!word) return 0;
    if (word.length <= 3) return 1;
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
    word = word.replace(/^y/, "");
    var m = word.match(/[aeiouy]{1,2}/g);
    return m ? m.length : 1;
  }

  function getSentences(text) {
    var parts = text.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+|\n+/);
    return parts.filter(function (s) { return /[a-z0-9À-￿]/i.test(s); });
  }

  function getWords(text) {
    return text.match(/[A-Za-z0-9'’]+/g) || [];
  }

  function score(text) {
    var sentences = getSentences(text);
    var words = getWords(text);
    var nSent = Math.max(1, sentences.length);
    var nWords = Math.max(1, words.length);
    var nSyll = 0;
    for (var i = 0; i < words.length; i++) nSyll += countSyllables(words[i]);
    var wps = nWords / nSent;
    var spw = nSyll / nWords;
    var grade = 0.39 * wps + 11.8 * spw - 15.59;
    var ease = 206.835 - 1.015 * wps - 84.6 * spw;
    return {
      grade: Math.max(1, grade),
      ease: Math.max(0, Math.min(100, ease)),
      words: nWords,
      sentences: nSent,
      wps: wps
    };
  }

  /* ---------------------------------------------------------------------
   * 2. Rules
   *
   * kind "swap"  : replace the phrase with the plain version.
   * kind "gloss" : keep the term (readers will meet it in the real process)
   *                and explain it in parentheses the first time it appears.
   * watch: true  : the word carries legal weight. It is still changed, but the
   *                tool flags it so a person checks the meaning held.
   *
   * Rules are matched in ONE pass over the original text, longest match
   * first, so a replacement is never rewritten again by a later rule.
   * ------------------------------------------------------------------- */

  var W = {
    shall: "Plain-language guidelines use “must” for requirements. In older laws “shall” can also mean “will,” so check the meaning held.",
    providedThat: "“Provided that” can mean “if” or “but only if.” Check which one the original meant.",
    notwithstanding: "“Notwithstanding” can mean “despite” or “regardless of another rule.” Check that “despite” fits.",
    hereby: "Removed. “Hereby” usually adds nothing, but in some legal acts it marks the moment a rule takes effect.",
    terminate: "In contracts and benefits, “terminate” is a formal act. “End” is plainer, but check that nothing legal was lost.",
    pursuant: "“Under” is the usual plain swap. If the original points to a specific law, keep the law’s name next to it."
  };

  function swap(re, plain, extra) {
    var r = { re: re, plain: plain, kind: "swap" };
    if (extra) for (var k in extra) r[k] = extra[k];
    return r;
  }
  function gloss(re, plain) { return { re: re, plain: plain, kind: "gloss" }; }

  var RULES = [
    // Wordy phrases
    swap(/\bprovisions set forth herein\b/, "rules here"),
    swap(/\bprovisions set forth\b/, "rules"),
    swap(/\bto the maximum extent practicable\b/, "as much as possible"),
    swap(/\bdue to the fact that\b/, "because"),
    swap(/\bin the event that\b/, "if"),
    swap(/\bin order to\b/, "to"),
    swap(/\bat this point in time\b/, "now"),
    swap(/\bin the near future\b/, "soon"),
    swap(/\ba sufficient number of\b/, "enough"),
    swap(/\bthe majority of\b/, "most"),
    swap(/\bin conjunction with\b/, "with"),
    swap(/\bwith regard to\b/, "about"),
    swap(/\bwith respect to\b/, "about"),
    swap(/\bin accordance with\b/, "under"),
    swap(/\bfor the purpose of\b/, "for"),
    swap(/\bin the amount of\b/, "of"),
    swap(/\bon a daily basis\b/, "daily"),
    swap(/\bon a monthly basis\b/, "monthly"),
    swap(/\bin a timely manner\b/, "on time"),
    swap(/\btake into consideration\b/, "consider"),
    swap(/\bgive consideration to\b/, "consider"),
    swap(/\bmake a determination\b/, "decide"),
    swap(/\bprovide assistance\b/, "help"),
    swap(/\bprovide notification\b/, "notify"),
    swap(/\bmake payment\b/, "pay"),
    swap(/\bconduct an assessment\b/, "assess"),
    swap(/\bperform a review\b/, "review"),
    swap(/\bmake modifications? to\b/, "change"),
    swap(/\bprior to\b/, "before"),
    swap(/\bsubsequent to\b/, "after"),
    swap(/\bin lieu of\b/, "instead of"),
    swap(/\bpursuant to\b/, "under", { watch: true, note: W.pursuant }),
    swap(/\bprovided that\b/, "if", { watch: true, note: W.providedThat }),
    swap(/\bshall be required to\b/, "must", { watch: true, note: W.shall }),
    swap(/\b(?:is|are) required to\b/, "must"),
    swap(/\bshall\b/, "must", { watch: true, note: W.shall }),
    swap(/\bfile an appeal\b/, "ask for a review"),
    swap(/\bappeals? process\b/, "review process"),

    swap(/\binclement\b/, "bad"),
    swap(/\bconstruction activities\b/, "construction work"),
    swap(/\bupdated information\b/, "updates"),
    swap(/\b(?:is|are) (?:hereby )?advised that\b/, "should know that"),
    swap(/\bat the present time\b/, "now"),
    swap(/\bin addition\b/, "also"),
    swap(/\bper annum\b/, "a year"),

    // Uncommon words
    swap(/\bmodifications\b/, "changes"),
    swap(/\bmodification\b/, "change"),
    swap(/\bmodify\b/, "change"),
    swap(/\bmaterialize\b/, "happen"),
    swap(/\bnotifications\b/, "notices"),
    swap(/\bnotification\b/, "notice"),
    swap(/\bobtain\b/, "get"),
    swap(/\bpurchase\b/, "buy"),
    swap(/\bassistance\b/, "help"),
    swap(/\bassist\b/, "help"),
    swap(/\bregarding\b/, "about"),
    swap(/\bconcerning\b/, "about"),
    swap(/\bnumerous\b/, "many"),
    swap(/\bdemonstrate\b/, "show"),
    swap(/\binitiate\b/, "start"),
    swap(/\bremainder\b/, "rest"),
    swap(/\binquire\b/, "ask"),
    swap(/\baccordingly\b/, "so"),
    swap(/\bresidence\b/, "home"),
    swap(/\bdwelling unit\b/, "home"),
    swap(/\butilize\b/, "use"),
    swap(/\butilization\b/, "use"),
    swap(/\bcommence\b/, "start"),
    swap(/\bcommencement\b/, "start"),
    swap(/\bterminate\b/, "end", { watch: true, note: W.terminate }),
    swap(/\btermination\b/, "end", { watch: true, note: W.terminate }),
    swap(/\bheretofore\b/, "until now"),
    swap(/\bhereinafter\b/, "from now on"),
    swap(/\bhereby\b/, "", { watch: true, note: W.hereby }),
    swap(/\baforementioned\b/, "this"),
    swap(/\bnotwithstanding\b/, "despite", { watch: true, note: W.notwithstanding }),
    swap(/\bendeavou?r\b/, "try"),
    swap(/\bfacilitate\b/, "help"),
    swap(/\bascertain\b/, "find out"),
    swap(/\bdisseminate\b/, "share"),
    swap(/\bdisseminating\b/, "sharing"),
    swap(/\bdisseminated\b/, "shared"),
    swap(/\bpromulgate\b/, "issue"),
    swap(/\bexpedite\b/, "speed up"),
    swap(/\brequisite\b/, "needed"),
    swap(/\bsufficient\b/, "enough"),
    swap(/\badditional\b/, "more"),
    swap(/\bapproximately\b/, "about"),
    swap(/\bindividuals\b/, "people"),
    swap(/\btelephonic\b/, "phone"),
    // "said" only when it is the legal adjective ("said project"), never the verb ("she said").
    swap(/\bsaid(?=\s+(?:project|property|notice|agreement|program|department|individual|person|party|parties|application|ordinance|section|document|plan|area|corridor|premises|contract|building|land|lot|vehicle|permit|policy|resident|owner|tenant|states|colonies)\b)/, "this"),
    swap(/\breside\b/, "live"),
    swap(/\bparticipate in\b/, "take part in"),
    swap(/\bparticipation\b/, "taking part"),
    swap(/\beligible\b/, "able to qualify"),
    swap(/\beligibility\b/, "who qualifies"),
    swap(/\bsubmit\b/, "send"),
    swap(/\bsubmission\b/, "application"),
    swap(/\bapplicants\b/, "people applying"),
    swap(/\bapplicant\b/, "person applying"),
    swap(/\brecipients\b/, "people getting it"),
    swap(/\brecipient\b/, "person getting it"),
    swap(/\bbeneficiar(?:y|ies)\b/, "people helped"),
    swap(/\bentity\b/, "organization"),
    swap(/\bentities\b/, "organizations"),
    swap(/\bstakeholders\b/, "affected people and groups"),
    swap(/\bstakeholder\b/, "affected person or group"),
    swap(/\bimpacted communities\b/, "communities affected by this"),
    swap(/\bprioritize\b/, "put first"),
    swap(/\bimplementation\b/, "carrying out the plan"),
    swap(/\bimplement\b/, "carry out"),
    swap(/\bmitigate\b/, "reduce harm from"),
    swap(/\bmitigation\b/, "reducing harm"),
    swap(/\badverse impacts?\b/, "harm"),
    swap(/\badaptation measures\b/, "ways to prepare for change"),
    swap(/\bemissions reductions?\b/, "cutting pollution"),
    swap(/\bgreenhouse gas emissions\b/, "climate pollution"),
    swap(/\bprocurement\b/, "buying goods and services"),
    swap(/\bsolicitation\b/, "request"),
    swap(/\bvendors\b/, "companies selling goods or services"),
    swap(/\bvendor\b/, "company selling goods or services"),
    swap(/\bcontractors\b/, "hired companies or workers"),
    swap(/\bcontractor\b/, "hired company or worker"),
    swap(/\bperformance metrics\b/, "ways to measure results"),
    swap(/\bnoncompliance\b/, "not following the rules"),
    swap(/\bcompliance\b/, "following the rules"),
    swap(/\bland use\b/, "how land can be used"),
    swap(/\bmultimodal\b/, "using more than one way to travel"),
    swap(/\bcivic engagement\b/, "taking part in public life"),
    swap(/\bpublic comment\b/, "comments from the public"),
    swap(/\bagenda item\b/, "topic for the meeting"),
    swap(/\bmotion carried\b/, "the proposal passed"),
    swap(/\bvoter registration\b/, "signing up to vote"),
    swap(/\bpolling place\b/, "place where people vote"),
    swap(/\bplain language\b/, "clear language"),

    // Founding-era legal language
    swap(/\bto wit\b/, "namely"),
    swap(/\bin witness whereof\b/, "to prove this"),
    swap(/\bknow ye that\b/, "know that"),
    swap(/\bby these presents\b/, "by this document"),
    swap(/\bthenceforward\b/, "from then on"),
    swap(/\bhenceforward\b/, "from now on"),
    swap(/\baforesaid\b/, "already mentioned"),
    swap(/\bwhereof\b/, "of which"),
    swap(/\bwhereby\b/, "by which"),
    swap(/\bwherein\b/, "in which"),
    swap(/\bherein\b/, "in this"),
    swap(/\bthereof\b/, "of it"),
    swap(/\bthereto\b/, "to it"),
    swap(/\btherein\b/, "in it"),
    swap(/\bsundry\b/, "various"),
    swap(/\bexpressly delegated\b/, "clearly given"),
    swap(/\bseverally\b/, "separately"),
    swap(/\bdoth\b/, "does"),
    swap(/\bhath\b/, "has"),
    swap(/\bunto\b/, "to"),
    swap(/\bendeavoured\b/, "tried"),
    swap(/\bhitherto\b/, "until now"),
    swap(/\ba firm league of friendship\b/, "a strong alliance"),

    // Real terms people need to know: keep them, explain once.
    gloss(/\bparatransit\b/, "door-to-door shared rides for Disabled riders who can’t use regular routes"),
    gloss(/\bfixed-route (?:transit|service)\b/, "regular bus, trolley, subway, and train lines"),
    gloss(/\baccessibility\b/, "making places, services, and information usable by Disabled people"),
    gloss(/\breasonable (?:accommodations?|modifications?)\b/, "a change that lets a Disabled person take part"),
    gloss(/\buniversal design\b/, "design that works for as many people as possible"),
    gloss(/\beffective communication\b/, "information people can understand and use"),
    gloss(/\bauxiliary aids and services\b/, "communication supports like captions or sign language interpreters"),
    gloss(/\bundue burden\b/, "too difficult or costly under the law"),
    gloss(/\bfundamental alteration\b/, "a change that would alter what the service basically is"),
    gloss(/\bprogram access\b/, "equal access to a public program"),
    gloss(/\bpublic accommodations?\b/, "a business or place open to the public"),
    gloss(/\bquorum\b/, "the minimum number of members needed to vote"),
    gloss(/\bvariance\b/, "permission to break a zoning rule"),
    gloss(/\bspecial exception\b/, "permission for a specific use"),
    gloss(/\bzoning ordinance\b/, "the local rules for how land can be used"),
    gloss(/\bsetback\b/, "required distance from a property line"),
    gloss(/\bright[- ]of[- ]way\b/, "public space for streets, sidewalks, or utilities"),
    gloss(/\bheadways?\b/, "time between buses or trains"),
    gloss(/\bstate of good repair\b/, "keeping the system safe and working"),
    gloss(/\btransit-oriented development\b/, "building homes and shops near good transit"),
    gloss(/\bcomplete streets\b/, "streets designed for walking, rolling, biking, transit, and driving"),
    gloss(/\bmicromobility\b/, "small vehicles like bikes and scooters"),
    gloss(/\benvironmental justice communities\b/, "communities facing more pollution and climate harm"),
    gloss(/\bfrontline communities\b/, "communities hit first and hardest"),
    gloss(/\bresilience\b/, "the ability to prepare for and recover from harm"),
    gloss(/\bstormwater management\b/, "handling rain runoff"),
    gloss(/\bimpervious surfaces?\b/, "hard ground that water can’t soak into"),
    gloss(/\brequest for proposals\b/, "a public call for bids"),
    gloss(/\bRFP\b/, "a public call for bids"),
    gloss(/\bscope of work\b/, "the work to be done"),
    gloss(/\bdeliverables\b/, "what the contractor must hand over"),
    gloss(/\benforcement action\b/, "official action to make someone follow the rules"),
    gloss(/\badjudication\b/, "an official decision"),
    gloss(/\bnotice and comment\b/, "public notice and a chance to respond"),
    gloss(/\broll call vote\b/, "a vote where each member’s vote is recorded"),
    gloss(/\bmail-in ballot\b/, "a ballot you get and return by mail"),
    gloss(/\bprovisional ballot\b/, "a backup ballot counted after officials confirm you can vote")
  ];

  // Compile once, case-insensitive, global. "RFP" stays case-sensitive so "rfp" inside words is impossible anyway.
  RULES.forEach(function (r, i) {
    r.id = i;
    r.rx = new RegExp(r.re.source, "gi");
  });

  /* Find every rule hit in one pass: earliest start wins, then longest. */
  function findMatches(text) {
    var hits = [];
    RULES.forEach(function (rule) {
      rule.rx.lastIndex = 0;
      var m;
      while ((m = rule.rx.exec(text)) !== null) {
        if (!m[0].length) { rule.rx.lastIndex++; continue; }
        hits.push({ start: m.index, end: m.index + m[0].length, text: m[0], rule: rule });
      }
    });
    hits.sort(function (a, b) {
      return a.start - b.start || (b.end - b.start) - (a.end - a.start) || a.rule.id - b.rule.id;
    });
    var out = [];
    var lastEnd = -1;
    hits.forEach(function (h) {
      if (h.start >= lastEnd) { out.push(h); lastEnd = h.end; }
    });
    return out;
  }

  /*
   * Split text into plain-text pieces and change pieces.
   * Glosses only explain the FIRST time a term appears.
   */
  function segment(text) {
    var hits = findMatches(text);
    var segs = [];
    var pos = 0;
    var glossed = {};
    hits.forEach(function (h) {
      if (h.start > pos) segs.push({ type: "text", value: text.slice(pos, h.start) });
      var r = h.rule;
      if (r.kind === "gloss") {
        if (glossed[r.id]) {
          segs.push({ type: "text", value: h.text });
        } else {
          glossed[r.id] = true;
          segs.push({ type: "change", kind: "gloss", orig: h.text, plain: r.plain, watch: false });
        }
      } else {
        segs.push({ type: "change", kind: "swap", orig: h.text, plain: r.plain, watch: !!r.watch, note: r.note || "" });
      }
      pos = h.end;
    });
    if (pos < text.length) segs.push({ type: "text", value: text.slice(pos) });
    return segs;
  }

  function segmentsToText(segs) {
    return segs.map(function (s) {
      if (s.type === "text") return s.value;
      if (s.kind === "gloss") return s.orig + " (" + s.plain + ")";
      return s.plain;
    }).join("");
  }

  /* Unique list of flagged terms for the jargon card. */
  function findJargon(text) {
    var seen = {};
    var found = [];
    segment(text).forEach(function (s) {
      if (s.type !== "change") return;
      var key = s.orig.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      found.push({ term: s.orig, plain: s.plain || "", kind: s.kind, watch: s.watch, note: s.note || "" });
    });
    return found;
  }

  /* ---------------------------------------------------------------------
   * 3. Sentence-level rewrites
   * ------------------------------------------------------------------- */

  /*
   * Past-tense passive with a named actor:
   * "The permit was approved by the department." -> "The department approved the permit."
   * Only simple sentences; anything more complex is left alone on purpose.
   */
  function activateSentence(s) {
    var m = s.match(/^([A-Z][^,;:]{0,60}?)\s+(?:was|were)\s+([a-z]+ed)\s+by\s+(the\s+[^,.;:!?]{1,40}?)([.!?])?$/);
    if (!m) return s;
    var subject = m[1];
    var actor = m[3];
    var lowerSubject = /^(The|A|An|This|That|These|Those|Its|Their|Our|Your)\b/.test(subject)
      ? subject.charAt(0).toLowerCase() + subject.slice(1)
      : subject;
    return actor.charAt(0).toUpperCase() + actor.slice(1) + " " + m[2] + " " + lowerSubject + (m[4] || ".");
  }

  /*
   * Split very long sentences, but only at "and", "but", "or", or "so", and
   * never inside parentheses (a gloss). If there is no safe place to cut,
   * the sentence is left whole: a long sentence is better than a broken one.
   */
  function breakLongSentences(text, maxWords) {
    return text.split(/(?<=[.!?])\s+/).map(function (s) {
      var words = s.split(/\s+/).filter(Boolean);
      if (words.length <= maxWords) return s;
      var depth = [];
      var d = 0;
      words.forEach(function (w) {
        depth.push(d);
        d += (w.match(/\(/g) || []).length - (w.match(/\)/g) || []).length;
      });
      var chunks = [];
      var start = 0;
      while (words.length - start > maxWords) {
        var cut = -1;
        for (var i = Math.min(start + maxWords, words.length - 6); i >= start + 8; i--) {
          if (depth[i] === 0 && /^(and|but|or|so)$/i.test(words[i])) { cut = i; break; }
        }
        if (cut < 0) break;
        chunks.push(words.slice(start, cut).join(" ").replace(/[,;]?$/, "."));
        start = cut;
      }
      chunks.push(words.slice(start).join(" "));
      return chunks.join(" ");
    }).join(" ");
  }

  var AUDIENCES = {
    age12: { max: 16, prefix: "Here is the main idea in plain words: " },
    age16: { max: 20, prefix: "In plain terms: " },
    adult: { max: 24, prefix: "" },
    college: { max: 30, prefix: "" },
    policy: { max: 32, prefix: "Policy summary: " }
  };

  function tidy(out) {
    out = out.replace(/\s{2,}/g, " ")
      .replace(/\s+([.,;:])/g, "$1")
      .replace(/\.{2,}/g, ".")
      .replace(/\b(the|a) (this|these|that|those)\b/gi, "$2")
      .trim();
    return out.replace(/(^|[.!?]\s+)([a-z])/g, function (_, p, c) { return p + c.toUpperCase(); });
  }

  function rewrite(text, audience) {
    var settings = AUDIENCES[audience] || AUDIENCES.adult;
    var out = segmentsToText(segment(text));
    out = out.replace(/\s*;\s*/g, ". ");
    out = getSentences(out).map(function (s) { return activateSentence(s.trim()); }).join(" ");
    out = breakLongSentences(out, settings.max);
    out = tidy(out);
    if (settings.prefix && out && out.toLowerCase().indexOf(settings.prefix.toLowerCase()) !== 0) {
      out = settings.prefix + out.charAt(0).toLowerCase() + out.slice(1);
    }
    return out;
  }

  /* ---------------------------------------------------------------------
   * 4. Plain Language Report Card
   * Checks adapted from the Federal Plain Language Guidelines (PLAIN, 2011),
   * now hosted by the Center for Plain Language and Digital.gov.
   * ------------------------------------------------------------------- */

  var PASSIVE = /\b(?:am|is|are|was|were|be|been|being)\s+(?:\w+ly\s+)?(?:\w+ed|built|done|given|held|made|known|paid|sent|shown|taken|written|seen|found|kept|told|brought|chosen|drawn|driven|forgotten|hidden|spoken|sworn|thrown|begun|issued)\b/i;
  var HIDDEN_VERB = /^[a-z]{4,}(?:tion|sion|ment|ance|ence)s?$/i;

  function reportCard(text) {
    var s = score(text);
    var sentences = getSentences(text);
    var words = getWords(text);
    var n = Math.max(1, words.length);
    var longest = 0;
    var longCount = 0;
    var passiveCount = 0;
    sentences.forEach(function (sen) {
      var w = getWords(sen).length;
      if (w > longest) longest = w;
      if (w > 35) longCount++;
      if (PASSIVE.test(sen)) passiveCount++;
    });
    var jargonHits = segment(text).filter(function (x) { return x.type === "change"; }).length;
    var hidden = words.filter(function (w) { return HIDDEN_VERB.test(w); }).length;
    var shallCount = (text.match(/\bshall\b/gi) || []).length;
    var youCount = (text.match(/\b(?:you|your|yours)\b/gi) || []).length;
    var passivePct = Math.round(100 * passiveCount / Math.max(1, sentences.length));
    var jargonPer100 = Math.round(1000 * jargonHits / n) / 10;
    var hiddenPer100 = Math.round(1000 * hidden / n) / 10;

    var checks = [
      { id: "grade", pass: s.grade <= 8, value: Math.round(s.grade * 10) / 10, target: 8 },
      { id: "avgSentence", pass: s.wps <= 20, value: Math.round(s.wps), target: 20 },
      { id: "longSentences", pass: longCount === 0, value: longCount, extra: longest, target: 35 },
      { id: "passive", pass: passivePct <= 20, value: passivePct, target: 20 },
      { id: "jargon", pass: jargonPer100 <= 2, value: jargonPer100, target: 2 },
      { id: "hiddenVerbs", pass: hiddenPer100 <= 5, value: hiddenPer100, target: 5 },
      { id: "you", pass: youCount > 0, value: youCount },
      { id: "must", pass: shallCount === 0, value: shallCount }
    ];
    var passed = checks.filter(function (c) { return c.pass; }).length;
    return { checks: checks, passed: passed, total: checks.length };
  }

  var api = {
    countSyllables: countSyllables,
    getSentences: getSentences,
    getWords: getWords,
    score: score,
    RULES: RULES,
    segment: segment,
    findJargon: findJargon,
    activateSentence: activateSentence,
    rewrite: rewrite,
    reportCard: reportCard,
    AUDIENCES: AUDIENCES
  };

  root.PlainSpeakEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
