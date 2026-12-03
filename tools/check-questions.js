// Validates the question data before tools/build-questions.js writes js/questions.js.
// Errors stop the build. Warnings are reported but do not.
"use strict";

const DOMAINS = ["D1", "D2", "D3", "D4", "D5"];

const text = v => typeof v === "string" && v.trim() !== "";
const norm = v => String(v).toLowerCase().replace(/\s+/g, " ").trim();
const short = v => String(v).length > 70 ? String(v).slice(0, 67) + "..." : String(v);

module.exports = function checkQuestions(data) {
  const errors = [], warnings = [];

  // a list of choices plus the position (starting at 0) of the correct one
  function checkChoice(where, opts, ans) {
    if (!Array.isArray(opts) || opts.length < 2 || !opts.every(text)) {
      errors.push(where + ": needs at least two non-empty options");
      return;
    }
    if (new Set(opts.map(norm)).size !== opts.length) errors.push(where + ": has the same option twice");
    if (!Number.isInteger(ans) || ans < 0 || ans >= opts.length) {
      errors.push(where + ": answer " + JSON.stringify(ans) + " is not an option number from 0 to " + (opts.length - 1));
    }
  }

  /* ---------- multiple-choice questions: [domain, question, options, answer, explanation] ---------- */
  const seen = new Map(), ids = new Map(), counts = {};
  const hardBanks = ["GB_HARD", "GB_CX", "GB_LX"];
  const usedImages = new Set();
  for (const bank of ["BANK_RAW", "BANK_CX", "BANK_LS", "BANK_LX", "BANK_IMG", ...hardBanks]) {
    const hard = hardBanks.includes(bank);
    data[bank].forEach((row, i) => {
      const [domain, question, opts, answer, why] = row;
      const where = bank + "[" + i + "] \"" + short(question) + "\"";
      if (!DOMAINS.includes(domain)) errors.push(where + ": unknown domain " + JSON.stringify(domain));
      if (!text(question)) errors.push(where + ": question text is missing");
      if (!text(why)) errors.push(where + ": explanation is missing");
      if (bank === "BANK_IMG") {
        if (!text(row[5]) || !data.IMGS[row[5]]) errors.push(where + ": picture " + JSON.stringify(row[5]) + " does not exist");
        else usedImages.add(row[5]);
      }

      // the answer is either a list of option numbers, or a count meaning "the first N options"
      let correct = [];
      if (Array.isArray(answer)) correct = answer;
      else if (Number.isInteger(answer) && answer > 0) correct = Array.from({ length: answer }, (_, n) => n);
      if (!Array.isArray(opts)) { errors.push(where + ": options are missing"); return; }
      if (!correct.length) errors.push(where + ": no correct answer");
      else {
        correct.forEach(a => checkChoice(where, opts, a));
        if (new Set(correct).size !== correct.length) errors.push(where + ": lists a correct answer twice");
        if (correct.length >= opts.length) errors.push(where + ": every option is marked correct");
        if (correct.length > 3) errors.push(where + ": more than three correct answers is not supported");
      }
      const label = /\(Select (TWO|THREE)\.\)/.exec(question || "");
      if (label && correct.length !== (label[1] === "TWO" ? 2 : 3)) {
        errors.push(where + ": says Select " + label[1] + " but has " + correct.length + " correct answers");
      }

      // the same wording with the same options is a duplicate
      const key = norm(question) + "|" + opts.map(norm).sort().join("|");
      const first = seen.get(key);
      if (!first) seen.set(key, { where, hard });
      else if (first.hard === hard) errors.push(where + ": duplicate of " + first.where);
      else warnings.push(where + ": also in the other difficulty as " + first.where);

      // rebuild the ids js/app.js assigns, to match them with the per-option explanations
      const tag = /_L/.test(bank) ? "L" : "";
      if (!hard && bank !== "BANK_IMG") {
        const group = tag + domain + (/_(CX|LX)$/.test(bank) ? "x" : "r");
        counts[group] = (counts[group] || 0) + 1;
        const n = String(counts[group]).padStart(3, "0");
        ids.set(tag + domain + (group.endsWith("x") ? "-X" : "-") + n, { where, wrong: opts.length - correct.length });
      }
    });
  }

  for (const [name, svg] of Object.entries(data.IMGS)) {
    if (!/^<svg[^>]*aria-label='[^']+'/.test(svg)) errors.push("Picture \"" + name + "\": needs an <svg> with a description (aria-label)");
    if (!usedImages.has(name)) warnings.push("Picture \"" + name + "\" is not used by any question");
  }

  /* ---------- per-option explanations: one for each wrong option ---------- */
  function checkWhys(where, list, wrong) {
    if (!Array.isArray(list) || list.length !== wrong || !list.every(text)) {
      errors.push(where + ": needs " + wrong + " non-empty explanations for the wrong options");
    }
  }
  for (const [id, list] of Object.entries(data.NX_W)) {
    const q = ids.get(id);
    if (!q) errors.push("NX_W[\"" + id + "\"]: no question has this id");
    else checkWhys("NX_W[\"" + id + "\"] for " + q.where, list, q.wrong);
  }
  for (const [bank, whys] of [["GB_HARD", "HX_W"], ["GB_CX", "HX_C"], ["GB_LX", "HX_L"]]) {
    for (const [i, list] of Object.entries(data[whys])) {
      const row = data[bank][i];
      if (!row) { errors.push(whys + "[" + i + "]: " + bank + " has no question at this position"); continue; }
      const correct = Array.isArray(row[3]) ? row[3].length : row[3];
      checkWhys(whys + "[" + i + "] for " + bank + "[" + i + "]", list, row[2].length - correct);
    }
  }

  /* ---------- performance-based questions ---------- */
  const pbqSeen = new Map();
  for (const pool of ["PBQ_POOL", "PBQ_EXTRA", "PBQ_LIST", "PBQ_HARD"]) {
    data[pool].forEach((p, i) => {
      const where = pool + "[" + i + "] \"" + short(p.title) + "\"";
      if (!text(p.title) || !text(p.intro)) errors.push(where + ": title or introduction is missing");
      if (!Array.isArray(p.rows) || !p.rows.length) { errors.push(where + ": has no rows"); return; }
      const labels = new Set();
      let unexplained = 0;
      p.rows.forEach((r, j) => {
        const at = where + " row " + (j + 1);
        if (!text(r.label)) errors.push(at + ": label is missing");
        if (labels.has(norm(r.label))) errors.push(at + ": same label as an earlier row");
        labels.add(norm(r.label));
        if (p.cols.length !== r.sels.length + 1) errors.push(at + ": column headings do not match the number of answers");
        r.sels.forEach(s => { checkChoice(at, s.opts, s.ans); if (!text(s.why)) unexplained++; });
      });
      if (unexplained) warnings.push(where + ": " + unexplained + " answers have no explanation (a generic one is shown)");
      const key = norm(p.title + "|" + (p.pre || "") + "|" + p.rows.map(r => r.label).join("|"));
      if (pbqSeen.has(key)) errors.push(where + ": duplicate of " + pbqSeen.get(key));
      else pbqSeen.set(key, where);
    });
  }

  /* ---------- labs ---------- */
  const labIds = new Set();
  data.LABS.forEach(l => {
    const where = "Lab \"" + l.id + "\"";
    if (labIds.has(l.id)) errors.push(where + ": id is used twice");
    labIds.add(l.id);
    let unexplained = 0;
    if (l.type === "explorer") {
      l.tasks.forEach((t, i) => {
        const at = where + " question " + (i + 1);
        if (!text(t.q)) errors.push(at + ": question text is missing");
        if (!text(t.why)) errors.push(at + ": explanation is missing");
        checkChoice(at, t.opts, t.ans);
      });
    } else if (l.type === "form") {
      l.items.forEach((it, i) => {
        const at = where + " item " + (i + 1);
        if (!text(it.label)) errors.push(at + ": label is missing");
        if (it.ctrl !== "check") checkChoice(at, it.opts, it.ans);
        else if (typeof it.ans !== "boolean") errors.push(at + ": answer must be true or false");
        if (!text(it.why)) unexplained++;
      });
    } else if (l.type === "code") {
      l.lines.forEach((line, i) => {
        if (line[1] !== 0 && !text(line[1])) errors.push(where + " line " + (i + 1) + ": use 0 for a safe line, or an explanation for a flaw");
      });
      if (!l.lines.some(line => line[1] !== 0)) errors.push(where + ": no line is marked as a flaw");
    } else if (l.type === "terminal") {
      l.tasks.forEach(t => {
        if (!text(t.text) || !text(t.hint)) errors.push(where + " task \"" + t.id + "\": text or hint is missing");
        if (!l.cmds.some(c => c.task === t.id)) errors.push(where + " task \"" + t.id + "\": no command completes it");
      });
    } else errors.push(where + ": unknown type " + JSON.stringify(l.type));
    if (unexplained) warnings.push(where + ": " + unexplained + " items have no explanation");
  });

  return { errors, warnings };
};
