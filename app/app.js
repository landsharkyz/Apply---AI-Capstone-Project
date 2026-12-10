// Apply: screens, saving, uploads, and the connection to Claude.
{
  "use strict";
  const C = window.Core, T = window.Cases;
  const BUILD = "1.19 Tell Claude what to do with a part";
  const MODEL = "claude-opus-5-5"; // chosen in proposal v04; each log records whether it answered
  const PDF = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/";
  const MAMMOTH = "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js";

  // ---------- Small helpers ----------
  const $ = (id) => document.getElementById(id);
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "value" || k === "checked") e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    kids.flat(9).forEach((c) => c !== null && c !== undefined && c !== false && e.append(c)); // strings become text, never HTML
    return e;
  }
  const btn = (label, onclick, cls, extra) => h("button", { type: "button", class: cls, onclick, ...(extra || {}) }, label);
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const copy = (x) => JSON.parse(JSON.stringify(x));
  // A day in the applicant's own time zone; toISOString alone would give tomorrow's date in the evening in America.
  const localDay = (t = Date.now()) => { const d = new Date(t); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const when = (t) => new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const lines = (a) => (a || []).join("\n");
  const fromLines = (t) => t.split("\n").map((x) => x.trim()).filter(Boolean);
  function field(label, value, set, o = {}) {
    const el = h(o.area ? "textarea" : "input", { value: value || "", type: o.area ? null : o.type || "text", rows: o.rows, class: o.cls, placeholder: o.placeholder, oninput: () => { set(el.value); if (o.after) o.after(); } });
    return h("label", { class: o.wrap }, label, o.help ? h("span", { class: "hint" }, o.help) : null, el);
  }
  function twoStep(label, ask, act, cls) { // asks once more inside the button itself
    let armed = false, timer;
    const b = btn(label, () => {
      if (!armed) { armed = true; b.textContent = ask; timer = setTimeout(() => { armed = false; b.textContent = label; }, 5000); return; }
      clearTimeout(timer); act();
    }, cls);
    return b;
  }

  // ---------- Saving ----------
  let col = null, mode = "opening", sample = null, downloads = null;
  const items = new Map(), queue = new Map();
  let writing = false, saveError = "", failed = [], paused = false, retries = 0;
  const TAB = id();
  function saveText() {
    $("save").textContent = mode === "opening" ? "Opening…" : mode === "failed" ? "Not loaded" : paused ? "Saving paused" : mode === "memory" ? "Not being saved" : saveError ? "Not saved" : queue.size || writing ? "Saving…" : "Saved";
  }
  function put(key, obj) { items.set(key, obj); queue.set(key, "set"); schedule(); }
  function drop(key) { items.delete(key); queue.set(key, "delete"); schedule(); }
  let timer;
  function schedule() { saveText(); clearTimeout(timer); timer = setTimeout(flush, 700); }
  async function flush() {
    if (mode !== "cloud") { if (mode === "memory") queue.clear(); return saveText(); }
    if (writing || paused) return;
    writing = true; saveText();
    const stuck = new Map();
    while (queue.size && !paused) {
      const [key, op] = queue.entries().next().value;
      queue.delete(key);
      try {
        if (op === "delete") await col.doc(key).delete();
        else if (items.has(key)) await col.doc(key).set(copy(items.get(key)));
      } catch (e) { stuck.set(key, { op, code: (e && e.code) || "unknown" }); } // keep going, so one bad record can't hold up the rest
    }
    stuck.forEach((x, key) => { if (!queue.has(key)) queue.set(key, x.op); });
    const had = saveError;
    failed = [...stuck.keys()]; saveError = stuck.size ? [...stuck.values()][0].code : "";
    if (had || saveError) banner();
    writing = false; saveText();
    if (!stuck.size) retries = 0;
    else if (saveError === "unavailable" && retries < 2) { retries++; setTimeout(flush, 5000 * retries); }
  }
  const nameOf = (key) => { const x = items.get(key) || items.get("mat-" + key.split("-")[1]) || {}; return x.name || x.where || key; };
  // Only one open copy may save. Opening Apply again pauses the earlier copy.
  async function claim(sess) { paused = false; await sess.set({ k: "session", tab: TAB, at: Date.now() }); }
  async function watch() {
    const sess = col.doc("session");
    try {
      await claim(sess);
      if (sess.onSnapshot && !watch.on) {
        watch.on = true;
        sess.onSnapshot((s) => { const d = s.exists && s.data(); if (d && d.tab !== TAB && !s.metadata.fromCache && !paused) { paused = true; banner(); saveText(); } }, () => {});
      }
    } catch (e) { /* the warning is a convenience; saving still works without it */ }
  }
  async function takeOver() {
    $("banner").replaceChildren(); queue.clear(); items.clear();
    await load();
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
  const all = (k) => [...items.values()].filter((x) => x.k === k);
  const apps = () => all("app").sort((a, b) => a.created - b.created);
  const mats = () => all("mat").sort((a, b) => b.added - a.added);
  const runs = () => all("run").sort((a, b) => b.at - a.at);
  const bib = () => (items.get("zotero") || { entries: [] }).entries;
  // A long document is stored in pieces, because one saved record has a size limit.
  const matText = (m) => Array.from({ length: m.parts }, (_, i) => (items.get(`txt-${m.id}-${i}`) || {}).text || "").join("");
  const docs = () => mats().map((m) => ({ ...m, text: matText(m) }));
  function saveMat(m, text) {
    const old = m.parts || 0, n = Math.max(1, Math.ceil(text.length / 60000));
    for (let i = 0; i < n; i++) put(`txt-${m.id}-${i}`, { k: "txt", text: text.slice(i * 60000, (i + 1) * 60000) });
    for (let i = n; i < old; i++) drop(`txt-${m.id}-${i}`);
    m.parts = n; put("mat-" + m.id, m);
  }
  async function open() {
    const use = async (n) => { try { return window.claude ? await window.claude.use(n) : null; } catch (e) { return null; } };
    const [db, user, s, d] = await Promise.all([use("db"), use("user"), use("sample"), use("downloads")]);
    sample = s; downloads = d;
    const uid = user ? await user.id() : null;
    if (db && uid) { col = db.collection("data/users/" + uid); await load(); }
    else { mode = "memory"; banner(); saveText(); draw(); }
  }
  async function load() {
    mode = "opening"; saveText();
    try {
      const snap = await Promise.race([col.get(), new Promise((_, no) => setTimeout(() => no({ code: "timeout" }), 15000))]);
      snap.docs.forEach((x) => { if (x.id !== "session") items.set(x.id, copy(x.data())); });
      mode = "cloud"; saveError = "";
      await watch();
    } catch (e) { mode = "failed"; saveError = (e && e.code) || "unknown"; }
    if (!curApp()) ui.app = (apps()[0] || {}).id || null;
    banner(); saveText(); draw();
  }
  function banner() {
    const b = [];
    if (paused) b.push(h("div", { class: "note warn" }, h("p", {}, h("strong", {}, "Apply is also open in another tab or device. "), "Only the newest one saves, so your work can't be overwritten. To work here instead, press the first button. Anything typed here after this message appeared isn't saved, so copy it first."), h("div", { class: "row" }, btn("Load the newest work here", takeOver, "main"), btn("Download backup", backup))));
    else if (mode === "memory") b.push(h("div", { class: "note warn" }, h("p", {}, "Your work can't be saved here right now", saveError ? ` (${saveError})` : "", ". Download a backup before you close this page."), btn("Download backup", backup)));
    else if (saveError && mode === "cloud") b.push(h("div", { class: "note warn" }, h("p", {}, saveError === "quota_exceeded" ? "Storage is full. Delete old logs or materials, then try again." : `Not saved: ${failed.map(nameOf).join(", ")}. It is still on this page.${saveError === "invalid_argument" ? " It may be too large." : " Everything else was saved."}`, ` (${saveError})`), h("div", { class: "row" }, btn("Try saving again", flush), btn("Download backup", backup))));
    if (mode !== "opening" && !sample) b.push(h("div", { class: "note" }, h("p", {}, "Claude isn't available in this view. You can still write and run the code checks.")));
    $("banner").replaceChildren(...b);
  }

  // ---------- Claude ----------
  let busy = null;
  const ERR = { not_granted: "You haven't allowed this page to use Claude.", rate_limited: "You've reached a usage limit. Wait, then try again.", refused: "Claude declined this request.", session_expired: "Sign in to Claude again.", cancelled: "Stopped.", prompt_too_large: "This text is too long for one request.", sampling_disabled: "Claude isn't available for this account.", upstream_error: "The connection to Claude failed. Try again." };
  const errText = (e) => (e && (ERR[e.code] || e.message)) || "Something went wrong.";
  async function ask(prompt) {
    if (!sample) throw { code: "unavailable", message: "Claude isn't available in this view." };
    const start = Date.now();
    const r = await sample(prompt, { model: MODEL, modelTier: "default", cache: false, fast: false, signal: busy && busy.ctl.signal });
    return { text: r.text, truncated: r.truncated, modelAsked: MODEL, modelAnswered: r.modelApplied || "not " + MODEL + "; tier: " + r.modelTierApplied, seconds: Math.round((Date.now() - start) / 100) / 10 };
  }
  async function record(kind, info, work) {
    const run = { k: "run", id: id(), at: Date.now(), kind, build: BUILD, events: [], ...info };
    const log = (step, data) => run.events.push({ step, at: Date.now(), data: copy(data || {}) });
    try { run.result = await work(log); }
    catch (e) { run.result = { type: "failed", text: errText(e), code: (e && e.code) || "error" }; log("failed", { code: run.result.code, message: String((e && e.message) || "") }); }
    put("run-" + run.id, run);
    return run;
  }
  async function working(label, f) {
    if (busy) return;
    busy = { label, ctl: new AbortController() }; draw();
    try { await f(); } finally { busy = null; draw(); }
  }
  const busyNote = () => busy && h("div", { class: "note row", role: "status" }, h("span", { class: "grow", id: "busy-label" }, busy.label), btn("Stop", () => busy.ctl.abort()));

  // ---------- Files out ----------
  async function saveFile(filename, data) {
    if (downloads) { try { await downloads.save({ filename, data }); ui.msg = `${filename} was sent to your computer. Look in your Downloads folder.`; draw(); return; } catch (e) { /* declined or unavailable: offer copying */ } }
    ui.copyOut = { filename, data }; draw(); scrollTo(0, 0); // the copy box is at the top
  }
  const backup = () => saveFile(`apply-backup-${localDay()}.json`, JSON.stringify({ format: "apply-backup-1", build: BUILD, savedAt: new Date().toISOString(), items: Object.fromEntries(items) }, null, 1));
  function readBackup(text) {
    const b = JSON.parse(text);
    if (b.format !== "apply-backup-1" || !b.items || typeof b.items !== "object") throw new Error("This isn't an Apply backup.");
    const good = Object.entries(b.items).filter(([k, v]) => /^[\w.-]{1,80}$/.test(k) && v && ["app", "mat", "txt", "run", "set", "map", "zotero", "voice", "notes", "exp3", "wide", "cv", "cvold", "lib", "libmarks"].includes(v.k));
    if (!good.length) throw new Error("This backup is empty.");
    return good;
  }

  // ---------- Files in ----------
  const script = (src) => new Promise((ok, no) => { const s = h("script", { src }); s.onload = ok; s.onerror = () => no(new Error("The file reader couldn't load.")); document.head.append(s); });
  async function readPdf(buf) {
    const lib = await import(PDF + "pdf.min.mjs");
    await import(PDF + "pdf.worker.min.mjs"); // runs on the page, so no separate worker is needed
    const pdf = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    const pages = [];
    let empty = 0;
    for (let i = 1; i <= pdf.numPages; i++) {
      const c = await (await pdf.getPage(i)).getTextContent();
      let out = "", y = null, ht = 0;
      c.items.forEach((x) => {
        if (x.str === undefined) return;
        const ny = x.transform[5];
        if (y !== null && Math.abs(ny - y) > 2) out += Math.abs(ny - y) > Math.max(ht, 8) * 1.9 ? "\n\n" : "\n";
        out += x.str; if (x.hasEOL && !x.str) out += ""; y = ny; ht = x.height || ht;
      });
      out = out.replace(/(\p{L})-\n(\p{Ll})/gu, "$1$2").replace(/([^\n])\n(?!\n)/g, "$1 ").replace(/[ \t]+/g, " ").trim();
      if (C.words(out) < 3) empty++;
      pages.push(out);
    }
    const text = pages.join("\n\n").trim();
    const warn = C.words(text) < 5 ? "No readable text was found. This may be a scanned PDF. Nothing was saved. Paste the text instead." : empty ? `${empty} of ${pdf.numPages} pages had little or no readable text.` : "";
    return { text: C.words(text) < 5 ? "" : text, warn };
  }
  async function readFile(f) {
    if (f.size > 20 * 1024 * 1024) throw new Error("This file is over 20 MB.");
    if (/\.pdf$/i.test(f.name)) return readPdf(await f.arrayBuffer());
    if (/\.docx$/i.test(f.name)) {
      if (!window.mammoth) await script(MAMMOTH);
      const text = (await window.mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value.trim();
      return { text, warn: C.words(text) < 5 ? "No readable text was found. Nothing was saved." : "" };
    }
    if (/\.(txt|md|markdown)$/i.test(f.name)) return { text: (await f.text()).trim(), warn: "" };
    throw new Error("Use PDF, Word (.docx), or text files.");
  }

  // ---------- Screens ----------
  const ui = { tab: "write", app: null, sec: 0, draft: null, msg: "", seg: null, copyOut: null, run: null, hits: null, restore: null, edit: null, reviewMsg: "", ver: null, set: null, judge: null, answers: {}, hintText: "", hintShown: false, add: null, step: null, open: null, show: null, saved: {}, exp: "overview", sets: {}, queue: false, rep: { baseline: true, exp1: true, original: true, new: true, n: 1, judge: false }, rep1: {}, fp: null, vstep: null, e3step: null };
  const TABS = { write: "Write", materials: "My materials", tests: "Tests", logs: "Behind the scenes", backup: "Backup" };
  function draw() {
    $("tabs").replaceChildren(...Object.entries(TABS).map(([k, v]) => btn(v, () => { ui.tab = k; ui.msg = ""; draw(); }, null, { role: "tab", "aria-selected": String(ui.tab === k) })));
    if (mode === "failed") return $("main").replaceChildren(h("h2", {}, "Your work couldn't be loaded"), h("p", {}, `It should still be stored. (${saveError})`), h("div", { class: "row" }, btn("Try again", load, "main"), btn("Continue without saving", () => { mode = "memory"; banner(); saveText(); draw(); })));
    const place = remember();
    $("main").replaceChildren(...[busyNote(), ui.msg && h("div", { class: "note", role: "status" }, h("p", {}, ui.msg)), ui.copyOut && copyPanel(), ...[screens[ui.tab]()].flat(9)].filter(Boolean));
    restore(place);
  }
  // A redraw keeps the cursor, scroll position, and open sections.
  const keyOf = (e) => e.tagName + "|" + (e.id || e.getAttribute("aria-label") || (e.closest("label") && e.closest("label").firstChild.textContent) || e.name || (["BUTTON", "SUMMARY"].includes(e.tagName) ? e.textContent : ""));
  function keyed(sel) { const n = {}, out = new Map(); $("main").querySelectorAll(sel).forEach((e) => { const k = keyOf(e); n[k] = (n[k] || 0) + 1; out.set(k + "#" + n[k], e); }); return out; }
  const FIELDS = "input,textarea,select,button,summary";
  const view = () => [ui.tab, ui.app, ui.sec, ui.run, ui.judge, ui.exp].join("/");
  function remember() {
    const a = document.activeElement, p = { view: draw.view, y: scrollY, open: [...keyed("summary")].filter(([, e]) => e.parentElement.open).map(([k]) => k) };
    if (a && $("main").contains(a)) { for (const [k, e] of keyed(FIELDS)) if (e === a) p.focus = k; try { p.sel = [a.selectionStart, a.selectionEnd, a.scrollTop]; } catch (e) { /* this field has no cursor */ } }
    draw.view = view();
    return p;
  }
  function restore(p) {
    if (p.view !== view()) return;
    const s = keyed("summary");
    p.open.forEach((k) => { if (s.get(k)) s.get(k).parentElement.open = true; });
    const f = p.focus && keyed(FIELDS).get(p.focus);
    if (f) { f.focus({ preventScroll: true }); if (p.sel && typeof p.sel[0] === "number") { try { f.setSelectionRange(p.sel[0], p.sel[1]); f.scrollTop = p.sel[2]; } catch (e) { /* no cursor */ } } }
    scrollTo(0, p.y);
  }
  function copyPanel() {
    const t = h("textarea", { rows: 6, readonly: true, value: ui.copyOut.data });
    return h("div", { class: "note" }, h("p", {}, `Copy this and save it as ${ui.copyOut.filename}.`), t, h("div", { class: "row" },
      btn("Copy", async () => { try { await navigator.clipboard.writeText(ui.copyOut.data); ui.msg = "Copied."; } catch (e) { t.select(); return; } draw(); }, "main"), btn("Close", () => { ui.copyOut = null; draw(); })));
  }
  const curApp = () => items.get("app-" + ui.app);
  const saveApp = () => put("app-" + ui.app, curApp());
  const newSection = () => ({ id: id(), title: "Statement", instructions: "", min: "", max: "", terms: [], claims: [], mode: "draft", one: 1, tool: "interview", parts: [], kept: [], versions: [], changeLog: [], claimsOk: {}, qa: [], template: [], from: { guidelines: true, interview: true, materials: true } });
  function newApp(name) {
    const a = { k: "app", id: id(), created: Date.now(), name, deadline: "", sections: [newSection()] };
    put("app-" + a.id, a); ui.app = a.id; ui.sec = 0; ui.add = null; draw();
  }
  const checkList = (cs) => h("ul", { class: "checks" }, cs.map((c) => h("li", {}, h("strong", { class: c.ok === false ? "bad" : c.ok ? "ok" : "soft" }, c.ok === false ? "Check: " : c.ok ? "OK: " : "Note: "), c.label, ". ", c.detail)));

  // ---------- Write: one draft on the left, tools that add to it on the right ----------
  // 1.15: five tools. Adapt old text, own sentences, and Reuse plan became Reuse my writing; Ask my materials moved into Draft with AI.
  const TOOLS = { interview: "Interview", madlibs: "Madlibs", plan: "Reuse my writing", draft: "Draft with AI", hints: "Find a passage" };
  const OLD_TOOL = { adapt: "plan", ask: "draft" };
  const textOf = (s) => C.sourceText(s.parts || []);
  const squash = (t) => String(t || "").replace(/\s+/g, " ").trim();
  const inDraft = (s, t) => !!squash(t) && squash(textOf(s)).includes(squash(t));
  const wasAdded = (s, t) => (s.added || []).includes(squash(t)); // added before, even if edited since
  const asDraft = (s) => ({ ...copy(s), mode: "draft", draft: "" });
  // 1.11: application context. Approved funder notes and my angle go with each request; rewriting gets them only if turned on.
  const ctxOf = (a) => { const c = a.ctx || {}; return { kind: c.kind || "", notes: c.approved ? (c.notes || []).filter((n) => String(n.text || "").trim()) : [], angle: c.angle || "", rewrite: !!c.rewrite }; };
  const withCtx = (a, sec) => { const c = ctxOf(a), cv = cvApproved(); if (c.kind || C.hasCtx({ ctx: c })) sec.ctx = c; if (cv) sec.cv = { background: C.cvBackground(cv.entries), rewrite: !!(a.ctx && a.ctx.cvRewrite) }; return sec; };
  // Materials this application searches: the ones I ticked (all by default), plus writing samples, which are always used for voice.
  // 1.12: one shared CV. The raw text stays here; only the cleaned text (private parts removed) is ever sent or searched.
  const cvItem = () => items.get("cv");
  const cvClean = () => { const c = cvItem(); return c ? C.cleanCv(c.raw, c.restored) : null; };
  const cvApproved = () => { const c = cvItem(); return c && c.approved && (c.entries || []).length ? c : null; };
  const entryLine = (e) => e.text.trim() + (e.year && !e.text.includes(e.year) ? ` (${e.year})` : "");
  const cvDoc = () => { const c = cvItem(); if (!c) return null; return { id: "cv", name: "My CV", date: "", type: "cv", voice: false, text: cvApproved() ? c.entries.map(entryLine).join("\n\n") : cvClean().text }; };
  const appDocs = (a) => { const pick = a.ctx && a.ctx.mats, cv = cvDoc(); return [...docs().filter((d) => !pick || pick.includes(d.id) || d.voice), ...(cv ? [cv] : [])]; };
  const funderText = (a) => { const c = a.ctx || {}; return [c.call || "", ...(c.notes || []).map((n) => n.text || "")].filter((x) => x.trim()); };
  function snapshot(s, label) { if (textOf(s).trim()) s.versions = [{ at: Date.now(), label, parts: copy(s.parts) }, ...(s.versions || [])].slice(0, 12); }
  // Sections made before build 0.7 had several texts. The final draft (or Write directly text) becomes the one draft; the rest are kept as earlier versions.
  function upgrade(s) {
    if (s.one) return false;
    const me = (t) => [{ text: t, owner: "me" }], old = [];
    if (s.final && s.final.text) {
      s.parts = C.editParts(C.editParts(s.final.parts || me(s.final.text), s.final.reviewed || s.final.text, "ai"), s.final.text, "me");
      if ((s.direct || "").trim() && squash(s.direct) !== squash(s.final.text)) old.push({ label: "Write directly text", parts: me(s.direct) });
      s.claimsOk = s.final.claimsOk || {}; s.submit = !!s.final.submit;
      s.changeLog = (s.final.log || []).map((x) => ({ at: s.final.at, ...x }));
    } else s.parts = (s.direct || "").trim() ? me(s.direct) : [];
    (s.oldFinals || []).forEach((x) => old.push({ label: "Earlier final draft", parts: me(x.text), at: x.at }));
    const pieces = ((s.adapt || {}).pieces || []).filter((x) => (x.text || "").trim());
    if (pieces.length) { old.push({ label: "Adapted text", parts: C.sourceParts({ mode: "adapt", adapt: { pieces } }) }); s.adapted = true; }
    s.versions = [...(s.versions || []), ...old.map((x) => ({ at: x.at || Date.now(), label: x.label, parts: x.parts }))];
    s.tool = TOOLS[s.mode] ? s.mode : "interview";
    s.proposal = null; s.kept = []; s.one = 1; s.mode = "draft";
    ["final", "oldFinals", "direct"].forEach((k) => delete s[k]);
    if (s.adapt) delete s.adapt.pieces;
    return true;
  }
  function screenWrite() {
    const a = curApp();
    if (!a) return [h("h2", {}, "Start an application"), h("p", {}, "Add your materials first if you want questions based on your work."), h("div", { class: "row" }, btn("New application", () => newApp("de Karman Fellowship"), "main"))];
    if (a.sections.map(upgrade).some(Boolean)) saveApp();
    const s = a.sections[Math.min(ui.sec, a.sections.length - 1)];
    s.appName = a.name;
    const status = (x) => (x.proposal ? "to review" : x.submit ? "ready" : textOf(x).trim() ? "started" : "empty");
    const go = (i) => { ui.sec = i; ui.seg = null; ui.add = null; ui.reviewMsg = ""; ui.msg = ""; };
    const pick = h("select", { onchange: (e) => { ui.app = e.target.value; go(0); draw(); } }, apps().map((x) => h("option", { value: x.id, selected: x.id === a.id }, x.name || "Untitled")));
    return [
      h("div", { class: "row" }, h("label", { class: "grow" }, "Application", pick), btn("New application", () => newApp("New application"))),
      h("div", { class: "row" }, a.sections.map((x, i) => btn(`${x.title || "Untitled"} (${status(x)})`, () => { go(i); draw(); }, null, { "aria-pressed": String(x === s) })), btn("Add section", () => { a.sections.push(newSection()); go(a.sections.length - 1); saveApp(); draw(); }, "quiet"), btn("Add questions from a form", () => { ui.form = ui.form === undefined ? "" : undefined; ui.formQs = null; draw(); }, "quiet"), btn("Draft all answers", () => { ui.allAsk = !ui.allAsk; draw(); }, "quiet", { disabled: !!busy || !sample })),
      formPanel(a, go), allPanel(a),
      aboutPanel(a), rulesPanel(a, s),
      h("div", { class: ui.wide ? "desk wide" : "desk" }, h("section", { "aria-label": "My draft" }, s.proposal ? review(a, s) : s.partPreview ? partPreviewPane(a, s) : draftPane(a, s)), h("section", { class: s.proposal || s.partPreview ? "side paused" : "side", "aria-label": "Tools" }, s.proposal ? h("p", { class: "note" }, h("strong", {}, "Tools are paused during a review. "), "Finish the review or discard the suggestions, so nothing joins your draft halfway through.") : s.partPreview ? h("p", { class: "note" }, h("strong", {}, "Tools are paused during a preview. "), "Review, use, or discard the suggested part first.") : null, h("div", { inert: !!(s.proposal || s.partPreview) }, h("div", { class: "row" }, h("h2", { class: "think grow" }, "Think"), btn(ui.wide ? "Narrow" : "Wide", () => { ui.wide = !ui.wide; draw(); }, "quiet", { "aria-pressed": String(!!ui.wide), title: "Give Think the wider column" })), h("p", { class: "soft lead" }, "Nothing here joins your draft until you add it."), thinkBody(a, s)))),
      checksPanel(a, s), versionsPanel(a, s),
    ];
  }
  // ---------- About this application (1.11) ----------
  const KIND_LABEL = { "": "Not set", fellowship: "Fellowship", grant: "Grant", residency: "Residency", proposal: "Conference proposal", other: "Other" };
  const NOTE_LABEL = { mission: "Mission and purpose", criteria: "What reviewers look for", eligibility: "Eligibility and format" };
  function aboutPanel(a) {
    const c = (a.ctx = a.ctx || {}), save = () => put("app-" + a.id, a), notes = (c.notes = c.notes || []);
    const ms = mats(), picked = c.mats ? ms.filter((m) => c.mats.includes(m.id) || m.voice).length : ms.length;
    const unapprove = () => { if (c.approved) { c.approved = false; c.approvedAt = null; } save(); };
    const sum = [KIND_LABEL[c.kind || ""] === "Not set" ? "kind not set" : KIND_LABEL[c.kind], c.approved ? `${notes.length} funder notes approved` : notes.length ? `${notes.length} notes not approved yet` : "no funder notes", String(c.angle || "").trim() ? "my angle written" : "no angle", `${picked} of ${ms.length} materials${cvItem() ? " + CV" : ""}`, `rewriting: ${[c.rewrite ? "uses notes" : "", cvApproved() && c.cvRewrite ? "uses CV" : ""].filter(Boolean).join(" and ") || "off"}`].join(" · ");
    const kind = h("select", { onchange: (e) => { c.kind = e.target.value; save(); draw(); } }, Object.entries(KIND_LABEL).map(([k, l]) => h("option", { value: k, selected: (c.kind || "") === k }, l)));
    const noteRow = (n, i) => h("div", { class: "note" }, h("div", { class: "row" },
        h("select", { "aria-label": "Kind of note", onchange: (e) => { n.kind = e.target.value; unapprove(); draw(); } }, Object.entries(NOTE_LABEL).map(([k, l]) => h("option", { value: k, selected: n.kind === k }, l))),
        btn("Delete", () => { notes.splice(i, 1); unapprove(); draw(); }, "quiet")),
      field("", n.text, (v) => { n.text = v; unapprove(); }, { area: true, rows: 2, after: () => {} }),
      n.quote ? h("p", { class: "soft" }, "From the call: “" + n.quote + "”") : h("p", { class: "soft" }, "Written by you."));
    const callOk = () => !!sample && String(c.call || "").trim().split(/\s+/).length >= 20;
    const sbtn = btn(notes.length ? "Suggest notes again" : "Suggest notes from the call", () => funderNotes(a), null, { disabled: !!busy || !callOk() });
    const shint = h("p", { class: "hint", style: callOk() || !sample ? "display:none" : null }, "Paste at least a paragraph of the call first.");
    const open = ui.aboutOpen && ui.aboutOpen[a.id] !== undefined ? ui.aboutOpen[a.id] : !c.kind && !notes.length && !String(c.call || "").trim();
    return h("details", { class: "rules", open, ontoggle: (e) => { ui.aboutOpen = { ...(ui.aboutOpen || {}), [a.id]: e.target.open }; } }, h("summary", {}, h("strong", {}, "About this application"), ` (${sum})`),
      h("p", { class: "soft" }, "Tell Apply what this funder is for, so questions, Reuse my writing, and the reviewer check aim at it. Optional. Everything here is sent to Claude with your requests."),
      h("div", { class: "two" },
        h("div", {},
          h("label", {}, "Kind of award", h("span", { class: "hint" }, "Used in Claude's instructions instead of “fellowship application.”"), kind),
          field("The funder's call", c.call, (v) => { c.call = v; save(); }, { after: () => { sbtn.disabled = !!busy || !callOk(); shint.style.display = callOk() || !sample ? "none" : ""; }, area: true, rows: 6, help: "Paste the funder's description, mission, and review criteria (from their website or PDF). Apply suggests notes from it; the call itself isn't sent with every request." }),
          h("div", { class: "row" }, sbtn, btn("Add a note", () => { notes.push({ kind: "mission", text: "" }); unapprove(); draw(); }, "quiet")),
          shint),
        h("div", {},
          field("My angle for this funder", c.angle, (v) => { c.angle = v; save(); }, { area: true, rows: 5, help: "In your own words: why you fit, what to stress, what to play down, and funder terms you won't adopt. Claude never writes this." }),
          h("p", {}, h("strong", {}, "Materials this application searches")),
          ms.length ? ms.map((m) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: m.voice || !c.mats || c.mats.includes(m.id), disabled: !!m.voice, onchange: (e) => { const cur = c.mats || ms.map((x) => x.id); c.mats = e.target.checked ? [...new Set([...cur, m.id])] : cur.filter((x) => x !== m.id); save(); draw(); } }), m.name, m.voice ? h("span", { class: "soft" }, " (writing sample, always used for voice)") : null)) : h("p", { class: "soft" }, "No materials yet."), cvItem() ? h("label", { class: "check" }, h("input", { type: "checkbox", checked: true, disabled: true }), "My CV", h("span", { class: "soft" }, cvApproved() ? " (always searched, entry by entry)" : " (always searched; approve its entries in My materials)")) : null)),
      notes.length ? h("div", {}, h("h3", {}, `Funder notes (${notes.length})`), h("p", { class: "soft" }, c.approved ? `Approved ${c.approvedAt ? when(c.approvedAt) : ""}. Any edit means approving again.` : "Not used until you approve them. Check each against the call; change or delete what's wrong, and add what's missing."),
        notes.map(noteRow), h("div", { class: "row" }, c.approved ? null : btn("Approve these notes", () => { c.notes = notes.filter((n) => String(n.text || "").trim()); c.approved = true; c.approvedAt = Date.now(); save(); draw(); }, "main"))) : null,
      eligPanel(a),
      h("div", { class: "note" }, h("h3", { style: "margin-top:0" }, "When Claude suggests changes"),
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!c.rewrite, disabled: !!busy, onchange: (e) => { c.rewrite = e.target.checked; save(); draw(); } }), "Also use the funder notes and my angle for Suggest changes, fitting a new passage, and the AI draft"),
        h("p", { class: "soft" }, "Off by default. Questions, templates, Reuse my writing, and the reviewer check use them either way. When this is on, Claude is told not to borrow the funder's wording, and Apply warns you about any change that copies it."),
        cvApproved() ? [h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!c.cvRewrite, disabled: !!busy, onchange: (e) => { c.cvRewrite = e.target.checked; save(); draw(); } }), "Also use my CV background for Suggest changes, fitting a new passage, and the AI draft"),
          h("p", { class: "soft" }, "Off by default. Questions, templates, Reuse my writing, and the reviewer check use it either way. Your CV is searched either way, and Apply warns you about any change that names something not in your CV or materials.")] : h("p", { class: "soft" }, "Your CV can be used here too, once you add it and approve its entries in My materials.")));
  }
  // 1.12: eligibility check (CV entries against approved eligibility notes). Changes nothing.
  function eligPanel(a) {
    const c = a.ctx || {}, cv = cvApproved(), rules = c.approved ? (c.notes || []).filter((n) => n.kind === "eligibility") : [];
    if (!cv || !rules.length) return h("p", { class: "soft" }, "Eligibility check: needs approved CV entries (My materials) and approved eligibility notes here.");
    const e = c.elig, mark = { met: ["ok", "Met"], unclear: ["soft", "Unclear"], "possible mismatch": ["bad", "Possible mismatch"] };
    return h("div", {}, h("h3", {}, "Eligibility check (can you apply?)"), h("p", { class: "soft" }, "Not about your writing. Claude compares your approved CV entries with the eligibility notes, and changes nothing. One request. Claude's reading, not a ruling: check the funder's own rules."),
      h("div", { class: "row" }, btn(e ? "Check eligibility again" : "Check eligibility", () => eligNow(a), null, { disabled: !!busy || !sample })),
      e ? h("div", {}, h("p", { class: "soft" }, `Checked ${when(e.at)}.`), e.items.length ? h("ul", { class: "checks" }, e.items.map((x) => h("li", {}, h("strong", { class: mark[x.status][0] }, mark[x.status][1] + ": "), x.rule, x.entry ? h("span", { class: "soft" }, ` (CV: “${x.entry}”)`) : null, x.why ? h("span", {}, ". " + x.why) : null))) : h("p", { class: "soft" }, "No rule about the applicant was found.")) : null);
  }
  const eligNow = (a) => working("Comparing your CV with the eligibility notes…", async () => {
    const c = a.ctx, cv = cvApproved(), notes = (c.notes || []).filter((n) => n.kind === "eligibility");
    const run = await record("eligibility", { version: "tool", where: `${a.name}: eligibility` }, (log) => C.eligibilityCheck({ entries: cv.entries, notes, ask, log }));
    const r = run.result;
    if (r.type !== "eligibility") { ui.msg = r.text; return; }
    c.elig = { at: Date.now(), items: r.items }; put("app-" + a.id, a);
  });
  // ---------- My CV (1.12) ----------
  const CV_LABEL = { education: "Education", position: "Position", award: "Award or fellowship", publication: "Publication", talk: "Talk", teaching: "Teaching", service: "Service", skill: "Skill", other: "Other" };
  function setCv(raw, name) {
    const old = cvItem();
    if (old) { put("cvold-" + old.at, { ...old, k: "cvold" }); all("cvold").sort((x, y) => y.at - x.at).slice(3).forEach((x) => drop("cvold-" + x.at)); }
    put("cv", { k: "cv", raw, name, at: Date.now(), restored: [], entries: [], approved: false, approvedAt: null });
    ui.cvOpen = true; ui.msg = "CV saved. Check what was removed, then ask for entries.";
  }
  function cvBox() {
    const c = cvItem(), save = () => put("cv", c);
    const file = h("input", { type: "file", accept: ".pdf,.docx,.txt,.md", onchange: async () => {
      const f = file.files[0]; if (!f) return;
      ui.msg = `Reading ${f.name}…`; draw();
      try { const r = await readFile(f); if (r.text) setCv(r.text, f.name); else ui.msg = r.warn; } catch (e) { ui.msg = `${f.name} couldn't be read. ${e.message || ""} Paste its text instead.`; }
      draw();
    } });
    const paste = ui.cvPaste !== undefined ? h("div", {}, field("Paste your CV", ui.cvPaste, (v) => { ui.cvPaste = v; }, { area: true, rows: 8 }), h("div", { class: "row" }, btn("Save CV", () => { if (String(ui.cvPaste).trim()) { setCv(ui.cvPaste.trim(), "Pasted CV"); ui.cvPaste = undefined; } draw(); }, "main"), btn("Cancel", () => { ui.cvPaste = undefined; draw(); }, "quiet"))) : null;
    const add = h("div", { class: "row" }, h("label", { class: "grow" }, c ? "Replace with a new CV (the old one is kept)" : "Upload my CV (PDF, Word, or text)", file), btn("Paste my CV instead", () => { ui.cvPaste = ""; draw(); }, "quiet"));
    if (!c) return h("details", { class: "rules", open: true }, h("summary", {}, h("strong", {}, "My CV"), " (none yet)"),
      h("p", { class: "soft" }, "One CV for every application. Apply removes contact details and references before anything is sent to Claude. Then Claude splits it into entries you check and approve."), add, paste);
    const cl = cvClean(), entries = (c.entries = c.entries || []), olds = all("cvold").sort((x, y) => y.at - x.at);
    const unapprove = () => { c.approved = false; c.approvedAt = null; save(); };
    const entryRow = (e, i) => h("div", { class: "note" }, h("div", { class: "row" },
        h("select", { "aria-label": "Kind of entry", onchange: (ev) => { e.kind = ev.target.value; unapprove(); draw(); } }, Object.entries(CV_LABEL).map(([k, l]) => h("option", { value: k, selected: e.kind === k }, l))),
        field("", e.year, (v) => { e.year = v; unapprove(); }, { placeholder: "Year", wrap: "grow" }), btn("Delete", () => { entries.splice(i, 1); unapprove(); draw(); }, "quiet")),
      field("", e.text, (v) => { e.text = v; unapprove(); }, { area: true, rows: 2 }),
      e.quote ? h("p", { class: "soft" }, "From the CV: “" + e.quote + "”") : h("p", { class: "soft" }, "Written by you."));
    const sum = [c.name || "CV", `${C.words(cl.text)} words`, `${cl.removed.length} lines removed`, c.approved ? `${entries.length} entries approved` : entries.length ? `${entries.length} entries not approved yet` : "no entries yet"].join(" · ");
    return h("details", { class: "rules", open: !!ui.cvOpen, ontoggle: (ev) => { ui.cvOpen = ev.target.open; } }, h("summary", {}, h("strong", {}, "My CV"), ` (${sum})`),
      h("p", { class: "soft" }, "Used for every application: searched entry by entry, given to Claude as a short background built from the entries you approve, used to check eligibility, and used to warn you when a suggested change names something not in your CV or materials."),
      h("h3", {}, `Removed before anything is sent (${cl.removed.length})`),
      h("p", { class: "soft" }, "Apply removes emails, phone numbers, web links, the contact block above the first heading, and any References section. Claude never sees these lines. Put back any that aren't private."),
      cl.removed.length ? h("ul", {}, cl.removed.map((x) => h("li", {}, h("span", { class: "soft" }, x.why + ": "), x.line, " ", btn("Put back", () => { c.restored = [...(c.restored || []), x.i]; unapprove(); draw(); }, "quiet")))) : h("p", { class: "soft" }, "Nothing was removed."),
      (c.restored || []).length ? h("div", { class: "row" }, btn(`Remove again the ${c.restored.length} lines I put back`, () => { c.restored = []; unapprove(); draw(); }, "quiet")) : null,
      h("details", {}, h("summary", {}, "The text Claude sees"), h("pre", {}, cl.text)),
      h("h3", {}, `Entries (${entries.length})`),
      h("p", { class: "soft" }, c.approved ? `Approved ${c.approvedAt ? when(c.approvedAt) : ""}. Any edit means approving again.` : "Until you approve entries, the CV is only searched, as plain text. Check each entry against your CV; change or delete what's wrong."),
      h("div", { class: "row" }, btn(entries.length ? "Suggest entries again" : "Suggest entries from my CV", () => cvEntries(), null, { disabled: !!busy || !sample || C.words(cl.text) < 20 }), btn("Add an entry", () => { entries.push({ kind: "other", year: "", text: "" }); unapprove(); draw(); }, "quiet")),
      entries.length ? h("details", { open: !c.approved }, h("summary", {}, c.approved ? "Show entries" : "Check these entries"), entries.map(entryRow)) : null,
      entries.length && !c.approved ? h("div", { class: "row" }, btn("Approve these entries", () => { c.entries = entries.filter((e) => String(e.text || "").trim()); c.approved = true; c.approvedAt = Date.now(); save(); draw(); }, "main")) : null,
      c.approved ? h("details", {}, h("summary", {}, "The background Claude gets (built from your entries)"), h("pre", {}, C.cvBackground(entries))) : null,
      h("h3", {}, "Replace"), add, paste,
      olds.length ? h("details", {}, h("summary", {}, `Earlier CVs (${olds.length})`), olds.map((o) => h("div", { class: "row" }, h("span", { class: "grow" }, `${o.name || "CV"}, ${when(o.at)}`), twoStep("Bring this back", "Press again; the current one is kept", () => { const cur = cvItem(); put("cvold-" + cur.at, { ...cur, k: "cvold" }); drop("cvold-" + o.at); put("cv", { ...o, k: "cv" }); draw(); }, "quiet")))) : null,
      h("div", { class: "row" }, twoStep("Delete my CV", "Press again to delete it and earlier CVs", () => { drop("cv"); olds.forEach((o) => drop("cvold-" + o.at)); draw(); }, "quiet")));
  }
  const cvEntries = () => working("Splitting your CV into entries…", async () => {
    const c = cvItem(), text = cvClean().text;
    const run = await record("cv", { version: "tool", where: "My CV: entries" }, (log) => C.suggestCvEntries({ text, ask, log }));
    const r = run.result;
    if (r.type !== "entries") { ui.msg = r.text; return; }
    c.entries = r.entries; c.approved = false; c.approvedAt = null; put("cv", c); ui.cvOpen = true;
    ui.msg = `${r.entries.length} entries suggested${r.dropped.length ? `; ${r.dropped.length} left out because their quote wasn't in your CV` : ""}. Check them, then approve.`;
  });
  const funderNotes = (a) => working("Reading the funder's call and suggesting notes…", async () => {
    const c = a.ctx, run = await record("funder", { version: "tool", where: `${a.name}: funder notes` }, (log) => C.suggestFunderNotes({ call: c.call, ask, log }));
    const r = run.result;
    if (r.type !== "notes") { ui.msg = r.text; return; }
    c.notes = r.notes; c.approved = false; c.approvedAt = null; if (!c.kind && r.kind) c.kind = r.kind;
    put("app-" + a.id, a);
    ui.msg = `${r.notes.length} notes suggested${r.dropped.length ? `; ${r.dropped.length} left out because their quote wasn't in the call` : ""}. Check them, then approve.`;
  });
  const fitNow = (a, s) => working("Checking how the draft meets what this funder asks…", async () => {
    const run = await record("fitcheck", { version: "tool", where: `${a.name}: ${s.title}, fit check` }, (log) => C.fitCheck({ section: withCtx(a, asDraft(s)), text: textOf(s), ask, log }));
    const r = run.result;
    if (r.type !== "fit") { ui.msg = r.text; return; }
    s.fit = { at: Date.now(), items: r.items }; saveApp();
  });
  // 1.16: Reviewer check (after writing). Replaces the fit check: one check that says both "is it answered?" and "is it convincing?".
  const reviewNow = (a, s) => working("Reading your draft as this funder's reviewer would…", async () => {
    const text = textOf(s);
    const run = await record("reviewer", { version: "tool", where: `${a.name}: ${s.title}, reviewer check` }, (log) => C.reviewDraft({ section: withCtx(a, asDraft(s)), text, ask, log }));
    const r = run.result;
    if (r.type !== "review") { ui.msg = r.text; return; }
    s.reviewer = { at: Date.now(), text, ...r }; saveApp();
  });
  // 1.17: the reviewer and "work on a part" open as views in Think, beside the draft.
  const thinkView = (s) => (ui.view || {})[s.id];
  const setView = (s, v) => { ui.view = { ...(ui.view || {}), [s.id]: v }; };
  function openReview(a, s, run) { setView(s, "review"); if (run || !s.reviewer) reviewNow(a, s); else draw(); }
  function selectInDraft(s, q) { // finds the words in the draft and selects them, so "Work on this part" is one click away
    const t = $("draft"), text = textOf(s);
    if (!t || !q) return;
    let i = text.indexOf(q);
    if (i < 0) { const n = C.norm(q), idx = C.norm(text).indexOf(n); if (idx >= 0 && C.norm(text).length === text.length) i = idx; }
    if (i < 0) { ui.msg = "Those words aren't in the draft any more."; draw(); return; }
    t.focus({ preventScroll: true }); t.setSelectionRange(i, i + q.length);
    t.scrollTop = Math.max(0, (t.scrollHeight * i) / Math.max(1, text.length) - 60); t.scrollIntoView({ block: "nearest" });
    if (ui.selNow) ui.selNow();
  }
  const quoteBtn = (s, q) => h("button", { type: "button", class: "quote", title: "Select these words in your draft", onclick: () => selectInDraft(s, q) }, "“" + q + "”");
  function thinkBody(a, s) {
    const v = thinkView(s), back = h("div", { class: "row" }, btn("← Back to tools", () => { setView(s, null); draw(); }, "quiet"));
    if (v === "review") return [back, reviewerView(a, s)];
    if (v === "part" && s.focusPart) return [back, partPanel(a, s)];
    const fp = s.focusPart && C.locatePart(textOf(s), s.focusPart);
    return [fp ? h("p", { class: "note" }, h("strong", {}, "Working on a part: "), `“${squash(s.focusPart.text).split(" ").slice(0, 8).join(" ")}…” `, btn("Open", () => { setView(s, "part"); draw(); }, "quiet")) : null, tools(a, s)];
  }
  function reviewerView(a, s) {
    const r = s.reviewer, stale = r && r.text !== textOf(s), c = ctxOf(a), crit = c.notes.filter((n) => n.kind === "criteria").length;
    const mark = { yes: ["ok", "Addressed"], partly: ["soft", "Partly"], no: ["bad", "Not addressed"], unverified: ["bad", "Claimed, but its quote isn't in the draft"] };
    const dots = (n) => "●".repeat(n) + "○".repeat(5 - n);
    const line = (x) => h("li", {}, h("strong", { class: mark[x.addressed][0] }, mark[x.addressed][1]), h("span", { class: "soft", title: `${x.score} of 5` }, ` ${dots(x.score)} `), x.asks, x.why ? h("span", {}, ". " + x.why) : null, x.quote ? h("div", {}, quoteBtn(s, x.quote)) : null);
    const weak = r ? r.criteria.filter((x) => x.addressed !== "yes" || x.score <= 3) : [], strong = r ? r.criteria.filter((x) => !weak.includes(x)) : [];
    return h("div", {}, h("h3", {}, "Reviewer check (after writing)"),
      h("details", {}, h("summary", {}, "How this works"), h("p", { class: "soft" }, `Claude reads only this section, as one of this funder's reviewers would${crit ? `, using your ${crit} approved notes on what reviewers look for` : " (approve funder notes in About this application so it knows what they look for)"}. It scores and comments, and never suggests wording. One request. Claude's reading, not the panel's: quotes are checked, judgments aren't. Click a quote to select it in your draft, then work on that part.`)),
      h("div", { class: "row" }, btn(r ? "Review again" : "Review as a reviewer", () => reviewNow(a, s), r ? "quiet" : "main", { disabled: !!busy || !sample })),
      r ? h("div", {}, h("p", { class: stale ? "bad" : "soft" }, `Reviewed ${when(r.at)}.${stale ? " The draft has changed since; review again to see the effect." : ""}${r.average !== null ? ` Average ${r.average} of 5.` : ""}${r.removed ? ` ${r.removed} comment${r.removed === 1 ? "" : "s"} offered wording, which was removed.` : ""}`),
        r.remember ? h("p", {}, h("strong", {}, "What a reviewer would remember: "), r.remember) : null,
        weak.length ? h("div", {}, h("p", {}, h("strong", {}, `Needs work (${weak.length})`)), h("ul", { class: "checks" }, weak.map(line))) : null,
        strong.length ? h("details", {}, h("summary", {}, `Working well (${strong.length})`), h("ul", { class: "checks" }, strong.map(line))) : null,
        r.weakest ? h("p", {}, h("strong", { class: "bad" }, "Weakest: "), quoteBtn(s, r.weakest.quote), h("span", { class: "soft" }, " " + r.weakest.why)) : null,
        r.strongest ? h("p", {}, h("strong", { class: "ok" }, "Strongest: "), quoteBtn(s, r.strongest.quote), h("span", { class: "soft" }, " " + r.strongest.why)) : null,
        r.questions.length ? h("div", {}, h("p", {}, h("strong", {}, "Questions a reviewer would be left with")), r.questions.map((q) => h("div", { class: "row" }, h("span", { class: "grow" }, q), btn("Ask me about this", () => { s.askFocus = q; s.askKind = "reviewer"; s.tool = "interview"; setView(s, null); saveApp(); ui.msg = "Interview's next question will be about this. Your answer is yours to add."; draw(); }, "quiet")))) : null,
        s.fit ? h("details", {}, h("summary", {}, `Earlier fit check (${when(s.fit.at)})`), h("ul", {}, s.fit.items.map((x) => h("li", {}, `${x.status}: ${x.asks}`)))) : null) : null);
  }
  // ---------- Work on a part (1.17) ----------
  const FOCUS_KEYS = Object.keys(C.FOCUS);
  function openPart(a, s, part) {
    const old = s.focusPart, same = old && old.text === part.text;
    s.focusPart = same ? { ...old, start: part.start, task: part.task !== undefined && !String(old.task || "").trim() ? part.task : old.task } : { text: part.text, start: part.start, focus: part.focus || [], task: part.task || "", markId: part.markId || null };
    setView(s, "part"); saveApp(); draw();
  }
  const focusWhy = (f) => (f.length ? f : FOCUS_KEYS).map((k) => C.FOCUS[k][0].toLowerCase()).join(", ");
  const improveNow = (a, s) => working("Suggesting changes to the highlighted part only. The rest of your draft can't change…", async () => {
    const fp = s.focusPart, source = textOf(s), loc = C.locatePart(source, fp);
    if (!loc) { ui.msg = "The highlighted words changed. Select them again."; return; }
    const run = await record("part", { version: "tool", where: `${a.name}: ${s.title}, work on a part (${String(fp.task || "").trim() ? "my request" : focusWhy(fp.focus)})` }, (log) => { const section = withCtx(a, asDraft(s)), task = String(fp.task || "").trim(); return C.improvePart({ section, ...loc, focus: fp.focus, note: task, passages: task ? C.answerPassages({ ...section, qa: s.qa }, C.search(appDocs(a), fp.text + " " + task, 8)) : [], docs: appDocs(a), bib: bib(), ask, log }); });
    const r = run.result;
    const say = (m) => { ui.msg = m; fp.said = { at: Date.now(), text: m }; saveApp(); };
    fp.said = null;
    if (textOf(s) !== source) say("You changed the draft while Claude was working, so these suggestions were set aside.");
    else if (r.type !== "draft") say(r.text);
    else if (!C.changes(r.segs).length) say("Claude suggested no changes to this part. Try ticking other things to improve, or highlight more.");
    else { s.partPreview = { r, runId: run.id, ...C.partSpan(source, loc.start, loc.end, r.text), oldEnd: loc.end, focus: (fp.focus || []).slice(), task: String(fp.task || "").trim() }; ui.pvMine = false; setView(s, null); saveApp(); }
  });
  // 1.18: Claude's version of the part, shaded in place, before it becomes changes to review.
  function partPreviewPane(a, s) {
    const pv = s.partPreview, r = pv.r;
    if (textOf(s) !== r.source) { s.partPreview = null; saveApp(); ui.msg = "Your draft changed, so the preview was set aside."; return draftPane(a, s); }
    const mine = !!ui.pvMine, src = r.source, before = src.slice(0, pv.start), after = mine ? src.slice(pv.oldEnd) : r.text.slice(pv.end), part = mine ? src.slice(pv.start, pv.oldEnd) : r.text.slice(pv.start, pv.end);
    const n = C.changes(r.segs).length, run = { id: pv.runId };
    const probe = { ...r, decisions: C.changes(r.segs).map(() => null), reference: [r.source, ...(r.basis || []).map((x) => x.text)].join("\n\n"), what: "the highlighted part" }, flagged = risksOf(a, s, probe).filter((x) => x.length).length + (r.unsourced || []).length;
    const L = r.length, LC = { met: ["ok", "met"], close: ["soft", "close"], missed: ["bad", "not met"] };
    const toReview = () => { s.partPreview = null; propose(a, s, r, run, "the highlighted part"); draw(); };
    const useAll = () => { if (flagged) return; s.partPreview = null; propose(a, s, r, run, "the highlighted part"); s.proposal.decisions = s.proposal.decisions.map(() => true); finish(s); };
    return [h("div", { class: "row" }, h("h2", { class: "grow", style: "margin:0" }, "My draft: preview"), h("span", { class: "soft" }, `${C.words(before + part + after)} words${s.max ? ` of ${s.max}` : ""}`)),
      h("p", {}, `Claude's version of the highlighted part is shaded${!pv.task && pv.focus.length ? ` (${pv.focus.map((k) => C.FOCUS[k][0].toLowerCase()).join(", ")})` : ""}. The rest of your draft is unchanged. Nothing is saved yet.`),
      pv.task ? h("p", { class: "note" }, h("strong", {}, "You asked: "), pv.task, L ? h("span", { class: LC[L.ok][0] }, ` · Asked ${L.asked}, got ${L.got} ${L.unit} (${LC[L.ok][1]})`) : null) : null,
      h("div", { class: "row", role: "group", "aria-label": "Show" }, btn("Show suggested", () => { ui.pvMine = false; draw(); }, null, { "aria-pressed": String(!mine) }), btn("Show mine", () => { ui.pvMine = true; draw(); }, null, { "aria-pressed": String(mine) })),
      h("div", { class: "page draftbox marked", "aria-label": "Preview of my draft" }, before, h("mark", { class: mine ? "pvmine" : "pvnew" }, part), after),
      (r.sources || []).length ? h("details", {}, h("summary", {}, `Added from your material (${r.sources.length})`), h("ul", {}, r.sources.map((x) => h("li", {}, `“${x.added}”`, h("span", { class: "soft" }, ` from ${x.from}`))))) : null,
      (r.unsourced || []).length ? h("p", { class: "bad" }, `${r.unsourced.length} added sentence${r.unsourced.length === 1 ? "" : "s"} with new words and no source named: `, r.unsourced.map((t) => `“${t}”`).join(" ")) : null,
      (r.missing || []).length ? h("div", { class: "note" }, h("p", {}, h("strong", {}, "Missing, for you to fill: "), r.missing.join("; ")), h("div", { class: "row" }, btn("Ask me about the missing parts", () => { s.askFocus = r.missing.join("; "); s.askKind = "part"; s.askWhy = "what the draft is missing"; s.tool = "interview"; saveApp(); ui.msg = "Interview's next question will be about what's missing. The preview stays until you review or discard it."; draw(); }, "quiet"))) : null,
      h("p", { class: flagged ? "bad" : "soft" }, `${n} change${n === 1 ? "" : "s"}${flagged ? `, ${flagged} to look at closely, so they need reviewing one by one` : ", none flagged"}.`),
      h("div", { class: "row" }, btn("Review change by change", toReview, "main"), flagged ? null : btn("Use it all", useAll, null, { title: "Accepts every change; offered only when none is flagged" }), pv.task ? btn("Try again", () => { s.partPreview = null; saveApp(); improveNow(a, s); }, null, { disabled: !!busy || !sample }) : null, twoStep("Discard", "Press again; your draft stays as it was", () => { s.partPreview = null; saveApp(); ui.msg = "Discarded. Your draft is as it was."; draw(); }, "quiet"))];
  }
  const reviewPartNow = (a, s) => working("Reading the highlighted part as a reviewer would…", async () => {
    const fp = s.focusPart, text = textOf(s), loc = C.locatePart(text, fp);
    if (!loc) { ui.msg = "The highlighted words changed. Select them again."; return; }
    const run = await record("partreview", { version: "tool", where: `${a.name}: ${s.title}, reviewer on a part (${focusWhy(fp.focus)})` }, (log) => C.reviewPart({ section: withCtx(a, asDraft(s)), text, ...loc, focus: fp.focus, note: String(fp.task || "").trim(), ask, log }));
    const r = run.result;
    if (r.type !== "partreview") { ui.msg = r.text; return; }
    fp.review = { at: Date.now(), text: fp.text, ...r }; saveApp();
  });
  function partPanel(a, s) {
    const fp = s.focusPart, loc = C.locatePart(textOf(s), fp), f = fp.focus || [];
    if (!loc) return h("div", {}, h("h3", {}, "Work on this part"), h("p", { class: "bad" }, "The highlighted words have changed in your draft. Select the part again."), h("p", { class: "soft clamp" }, "“" + fp.text + "”"), h("div", { class: "row" }, btn("Close", () => { s.focusPart = null; setView(s, null); saveApp(); draw(); }, "quiet")));
    const saved = (s.marks || []).some((m) => m.text === fp.text), rv = fp.review;
    const hits = ui.partFind === fp.text ? C.search(appDocs(a), fp.text, 6) : null;
    return h("div", {}, h("h3", {}, "Work on this part"),
      h("p", { class: "partquote clamp", title: "Click to show all", onclick: (e) => e.currentTarget.classList.toggle("all") }, fp.text),
      h("div", { class: "row" }, btn("Select it in my draft", () => selectInDraft(s, fp.text), "quiet"), saved ? h("span", { class: "soft" }, "Saved as a focus mark") : btn("Save as a focus mark", () => { (s.marks = s.marks || []).push({ id: id(), text: fp.text, start: loc.start, focus: f.slice(), task: fp.task || "", at: Date.now() }); saveApp(); draw(); }, "quiet", { title: "Keeps this part and your note, to come back to" })),
      (() => { const box = h("textarea", { rows: 3, class: "grows", value: fp.task || "", "aria-label": "What do you want to do with this part?", placeholder: "For example: cut this to about 40 words and keep the 1994 date. Or: expand the method; say where the logs are.", oninput: () => { fp.task = box.value; const m = (s.marks || []).find((x) => x.text === fp.text); if (m) m.task = box.value; saveApp(); } });
        const fill = (t) => { fp.task = (String(fp.task || "").trim() ? fp.task.trim() + " " : "") + t; saveApp(); draw(); setTimeout(() => { const b = document.querySelector('[aria-label="What do you want to do with this part?"]'); if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } }, 0); };
        return h("div", { class: "taskbox" }, h("label", {}, h("strong", {}, "What do you want to do with this part?"), box),
          h("div", { class: "fills" }, [["Shorten", "Shorten this to about __ words, keeping the main point."], ["Expand", "Expand this with more detail from my materials."], ["Make clearer", "Make this clearer and plainer."], ["Stronger opening", "Give this a stronger opening sentence."], ["Connect to what's around it", "Connect this better to the text before and after it."], ["Make the case to this funder", "Make the case for this to this funder's reviewers."]].map(([l, t]) => btn(l, () => fill(t), "quiet"))),
          h("p", { class: "soft" }, "Your note steers Suggest changes, Reviewer comments, and Ask me questions. A number (“about 40 words”, “half”, “two sentences”) is checked by code. New facts come only from your materials; otherwise Claude marks them [MISSING]."));
      })(),
      h("details", { open: f.length > 0 }, h("summary", {}, f.length ? `Also look at: ${focusWhy(f)}` : "Also look at… (optional)"), h("fieldset", { class: "focus" }, h("legend", {}, String(fp.task || "").trim() ? "Optional, besides your note" : "None ticked and no note = all four"), FOCUS_KEYS.map((k) => h("label", { class: "check", title: C.FOCUS[k][1] }, h("input", { type: "checkbox", checked: f.includes(k), onchange: (e) => { fp.focus = e.target.checked ? [...f, k] : f.filter((x) => x !== k); saveApp(); draw(); } }), C.FOCUS[k][0])))),
      h("div", { class: "partacts" },
        btn("Ask me questions", () => { s.askFocus = `“${fp.text}”`; s.askKind = "part"; s.askWhy = String(fp.task || "").trim() ? `the applicant wants to: ${String(fp.task).trim()}; ask for what is needed to do that` : focusWhy(f); s.tool = "interview"; setView(s, null); saveApp(); ui.msg = "Interview's next question will be about this part."; draw(); }, null, { title: "Interview questions about this part; your answers stay yours" }),
        btn("Reviewer comments", () => reviewPartNow(a, s), null, { disabled: !!busy || !sample, title: "Claude comments on this part as a reviewer; no wording. One request" }),
        btn("Find my material", () => { ui.partFind = ui.partFind === fp.text ? null : fp.text; draw(); }, null, { "aria-pressed": String(!!hits), title: "Passages from your materials with the same words; no AI" }),
        btn("Suggest changes to this part", () => improveNow(a, s), "main", { disabled: !!busy || !sample || !!s.proposal, title: "Claude reads the whole draft but can change only this part. One request" })),
      fp.said ? h("p", { class: "note" }, h("strong", {}, `${when(fp.said.at)}: `), fp.said.text) : null,
      h("p", { class: "soft" }, "Suggest changes reads the whole draft so the part fits, but code puts Claude's answer into this part only; nothing outside it can change. You review every change as usual."),
      hits ? h("div", {}, h("h3", {}, "From my materials"), hits.length ? hits.map((p, i) => h("div", { class: "note" }, h("p", { class: "clamp", onclick: (e) => e.currentTarget.classList.toggle("all") }, p.text), h("p", { class: "soft" }, [p.name, p.date].filter(Boolean).join(", ")), addButton(a, s, "pf" + i, "Add to my draft…", () => [{ text: p.text, owner: "reused" }], { what: "a passage from my materials", done: inDraft(s, p.text) }))) : h("p", { class: "soft" }, "No passage shares enough words with this part. Try Find a passage with other words.")) : null,
      rv ? h("div", {}, h("h3", {}, "Reviewer comments on this part"), h("p", { class: rv.text !== fp.text ? "bad" : "soft" }, `${when(rv.at)}.${rv.removed ? ` ${rv.removed} offered wording, removed.` : ""}${rv.unquoted ? ` ${rv.unquoted} comment${rv.unquoted === 1 ? "" : "s"} quoted words not in this part, so no quote is shown.` : ""}`),
        h("ul", { class: "checks" }, rv.comments.map((c) => h("li", {}, h("strong", { class: c.verdict === "works" ? "ok" : "bad" }, c.verdict === "works" ? "Works" : "Needs attention"), h("span", { class: "soft" }, ` · ${C.FOCUS[c.about][0]} `), c.quote ? quoteBtn(s, c.quote) : null, " " + c.why))),
        rv.questions.length ? h("div", {}, h("p", {}, h("strong", {}, "A reviewer would ask")), rv.questions.map((q) => h("div", { class: "row" }, h("span", { class: "grow" }, q), btn("Ask me about this", () => { s.askFocus = q; s.askKind = "reviewer"; s.tool = "interview"; setView(s, null); saveApp(); draw(); }, "quiet")))) : null) : null,
      h("div", { class: "row" }, btn("Done with this part", () => { s.focusPart = null; ui.partFind = null; setView(s, null); saveApp(); draw(); }, "quiet")));
  }
  function marksList(a, s) {
    const ms = s.marks || [];
    if (!ms.length) return null;
    const text = textOf(s);
    return h("details", { class: "note", open: true }, h("summary", {}, h("strong", {}, `Focus marks (${ms.length})`), " · parts I want to work on"),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!ui.showMarks, onchange: (e) => { ui.showMarks = e.target.checked; draw(); } }), "Show marks in my draft (read-only while shown)"),
      h("ol", {}, ms.map((m, i) => { const loc = C.locatePart(text, m); return h("li", {}, h("span", { class: loc ? "" : "soft" }, `“${squash(m.text).split(" ").slice(0, 10).join(" ")}${C.words(m.text) > 10 ? "…" : ""}”`), String(m.task || "").trim() ? h("span", { class: "soft" }, ` · to do: ${m.task.trim()}`) : m.focus && m.focus.length ? h("span", { class: "soft" }, ` · ${focusWhy(m.focus)}`) : null, loc ? null : h("span", { class: "bad" }, " · text changed; select again"), " ",
        loc ? btn("Work on it", () => { ui.showMarks = false; openPart(a, s, { text: m.text, start: loc.start, focus: m.focus, task: m.task, markId: m.id }); }, "quiet") : null, btn("Clear", () => { ms.splice(i, 1); saveApp(); draw(); }, "quiet")); })));
  }
  function marksView(a, s) { // the draft with marks coloured; click a mark to work on it
    const text = textOf(s), spans = (s.marks || []).map((m) => ({ m, loc: C.locatePart(text, m) })).filter((x) => x.loc).sort((x, y) => x.loc.start - y.loc.start);
    const out = []; let at = 0;
    spans.forEach(({ m, loc }) => { if (loc.start < at) return; out.push(text.slice(at, loc.start), h("mark", { class: "focusmark", title: "Work on this part", onclick: () => { ui.showMarks = false; openPart(a, s, { text: m.text, start: loc.start, focus: m.focus, task: m.task, markId: m.id }); } }, text.slice(loc.start, loc.end))); at = loc.end; });
    out.push(text.slice(at));
    return h("div", { class: "page draftbox marked", "aria-label": "My draft with focus marks" }, out);
  }

  function fitPanel(a, s) {
    const f = s.fit, mark = { yes: ["ok", "Addressed"], partly: ["soft", "Partly"], no: ["bad", "Not addressed"], unverified: ["bad", "Claimed, but its quote isn't in the draft"] };
    return h("div", {}, h("h3", {}, "Fit check (after writing)"), h("p", { class: "soft" }, "Does the draft answer what the funder asks? Claude reads your draft against the section's instructions and the approved funder notes, and changes nothing. One request. Claude's reading, not proof: the quotes are checked, the judgments aren't."),
      h("div", { class: "row" }, btn(f ? "Check fit again" : "Check fit", () => fitNow(a, s), null, { disabled: !!busy || !sample })),
      f ? h("div", {}, h("p", { class: "soft" }, `Checked ${when(f.at)}. Edits since then aren't reflected.`), h("ul", { class: "checks" }, f.items.map((x) => h("li", {}, h("strong", { class: mark[x.status][0] }, mark[x.status][1] + ": "), x.asks, x.quote ? h("span", { class: "soft" }, ` (“${x.quote}”)`) : null, x.missing && x.status !== "yes" ? h("span", {}, ". Missing: " + x.missing) : null)))) : null);
  }
  // ---------- 1.13: questions from a form, and drafting all answers ----------
  function formPanel(a, go) {
    if (ui.form === undefined) return null;
    const qs = ui.formQs;
    return h("div", { class: "note" }, h("h3", { style: "margin-top:0" }, "Add questions from a form"),
      h("p", { class: "soft" }, "Paste the form's questions. Apply splits them at numbers (1., 2., Q3) or blank lines, and reads a word limit written in a question, such as “(250 words)”. No AI. Check the split, then each question becomes a section."),
      field("The form's questions", ui.form, (v) => { ui.form = v; }, { area: true, rows: 6 }),
      h("div", { class: "row" }, btn("Split into questions", () => { ui.formQs = C.parseForm(ui.form); draw(); }, "main"), btn("Cancel", () => { ui.form = undefined; ui.formQs = null; draw(); }, "quiet")),
      qs ? (qs.length ? h("div", {}, h("p", {}, h("strong", {}, `${qs.length} questions`)), qs.map((q, i) => h("div", { class: "note" },
          h("div", { class: "row" }, field("Section name", q.title, (v) => { q.title = v; }, { wrap: "grow" }), field("Min words", q.min, (v) => { q.min = v; }, { type: "number" }), field("Max words", q.max, (v) => { q.max = v; }, { type: "number" }), btn("Leave out", () => { qs.splice(i, 1); draw(); }, "quiet")),
          field("Question (the funder's instructions)", q.instructions, (v) => { q.instructions = v; }, { area: true, rows: 2 }))),
        h("div", { class: "row" }, btn(`Add ${qs.length} section${qs.length === 1 ? "" : "s"}`, () => { const empty = a.sections.length === 1 && !textOf(a.sections[0]).trim() && !(a.sections[0].instructions || "").trim(); if (empty) a.sections = []; qs.forEach((q) => a.sections.push({ ...newSection(), title: q.title, instructions: q.instructions, min: q.min, max: q.max })); ui.form = undefined; ui.formQs = null; go(empty ? 0 : a.sections.length - qs.length); saveApp(); ui.msg = `Added ${qs.length} sections. Use Draft all answers to draft them, or work on each one.`; draw(); }, "main"))) : h("p", { class: "bad" }, "No questions found. Number them, or put a blank line between them.")) : null);
  }
  const toDraft = (a) => a.sections.filter((x) => !x.proposal && !textOf(x).trim() && String(x.instructions || "").trim());
  function allPanel(a) {
    if (!ui.allAsk) return null;
    const ws = toDraft(a), skip = a.sections.length - ws.length;
    return h("div", { class: "note" }, h("h3", { style: "margin-top:0" }, "Draft all answers"),
      ws.length ? [h("p", {}, `Draft ${ws.length} answer${ws.length === 1 ? "" : "s"}, about ${ws.length * 2} requests: ${ws.map((x) => x.title || "Untitled").join("; ")}.`),
        h("p", { class: "soft" }, `Each uses Write an AI draft (your own sentences first) and waits for your review in its section.${skip ? ` ${skip} section${skip === 1 ? " is" : "s are"} skipped because ${skip === 1 ? "it already has" : "they already have"} a draft, a review, or no funder's instructions.` : ""} You can stop partway; drafted answers are kept.`),
        h("div", { class: "row" }, btn("Start", () => draftAll(a), "main", { disabled: !!busy || !sample }), btn("Cancel", () => { ui.allAsk = false; draw(); }, "quiet"))]
      : [h("p", { class: "soft" }, "Nothing to draft: every section already has a draft or a review, or has no funder's instructions."), btn("Close", () => { ui.allAsk = false; draw(); }, "quiet")]);
  }
  const draftAll = (a) => working("Drafting answers…", async () => {
    const ws = toDraft(a), notes = [];
    ui.allAsk = false;
    for (let i = 0; i < ws.length; i++) {
      if (busy.ctl.signal.aborted) break;
      busy.label = `Drafting answer ${i + 1} of ${ws.length}: ${ws[i].title || "Untitled"}…`; draw();
      const m = await draftOne(a, ws[i]);
      if (m) notes.push(`${ws[i].title || "Untitled"}: ${m}`);
    }
    const done = ws.filter((x) => x.proposal).length;
    ui.reviewMsg = ""; saveApp();
    ui.msg = `${done} of ${ws.length} answers drafted and waiting for your review in their sections.` + (busy.ctl.signal.aborted ? " Stopped." : "") + (notes.length ? " " + notes.join(" ") : "");
  });
  function rulesPanel(a, s) {
    const save = saveApp, conflict = h("div", {});
    const recheck = () => conflict.replaceChildren(...C.limitProblems(s).map((x) => h("p", { class: "bad" }, x)));
    recheck();
    const sum = [s.min || s.max ? `${s.min ? s.min + "–" : "up to "}${s.max || "no maximum"} words` : "no limit", `${s.terms.length} ${s.terms.length === 1 ? "term" : "terms"} to keep`, `${s.claims.length} ${s.claims.length === 1 ? "point" : "points"} of mine to keep`].join(", ");
    return h("details", { class: "rules", open: !(s.instructions || "").trim() }, h("summary", {}, h("strong", {}, "Section rules"), ` (${sum})`),
      h("div", { class: "two" }, h("div", {}, field("Section name", s.title, (v) => { s.title = v; save(); }, { help: "As the funder calls it, such as \u201cResearch statement.\u201d" }), field("Funder's instructions for this section", s.instructions, (v) => { s.instructions = v; save(); recheck(); }, { area: true, rows: 5, help: "Paste the funder's prompt and rules. Claude reads them, and search uses their words to find your passages." }),
          h("div", { class: "row" }, field("Minimum words", s.min, (v) => { s.min = v; save(); recheck(); }, { wrap: "grow", type: "number" }), field("Maximum words", s.max, (v) => { s.max = v; save(); recheck(); }, { wrap: "grow", type: "number" })), h("p", { class: "hint" }, "Leave blank if there's no limit. Apply warns you if the instructions give a different limit."), conflict),
        h("div", {}, field("Terms to keep exactly, one per line", lines(s.terms), (v) => { s.terms = fromLines(v); save(); }, { area: true, rows: 3, help: "Your key concepts or names, which Claude must not reword. Apply checks that they're still in the draft." }), field("My points to keep, one per line", lines(s.claims), (v) => { s.claims = fromLines(v); save(); }, { area: true, rows: 3, help: "Points the section must still make after any change. Claude is told to keep them, and you confirm each one under Checks and finishing. Write them as short notes: Claude may copy their wording." }),
          h("div", { class: "row" }, field("Application name", a.name, (v) => { a.name = v; save(); }, { wrap: "grow" }), field("Deadline", a.deadline, (v) => { a.deadline = v; save(); }, { wrap: "grow", help: "For your reference. Apply doesn't use it." })),
          h("div", { class: "row" }, twoStep("Delete this section", "Press again to delete", () => { if (a.sections.length > 1) { drop("map-" + s.id); a.sections.splice(a.sections.indexOf(s), 1); ui.sec = 0; save(); } else ui.msg = "An application needs at least one section."; draw(); }, "quiet"),
            twoStep("Delete application", "Press again to delete", () => { a.sections.forEach((x) => drop("map-" + x.id)); drop("app-" + a.id); ui.app = (apps()[0] || {}).id || null; draw(); }, "quiet")))));
  }
  function ownerLine(s) {
    const o = C.countOwners(s.parts || []);
    return o.total ? `Who wrote this draft: you, ${o.percentMine}% (${o.me} new words${o.reused ? `, ${o.reused} reused from your materials` : ""}). Template words: ${o.template}. AI words you accepted: ${o.ai}.` : "";
  }
  function draftPane(a, s) {
    const count = h("span", { class: "soft" }), who = h("p", { class: "soft" });
    const recount = () => { const n = C.words(textOf(s)); count.textContent = `${n} words${s.max ? ` of ${s.max}` : ""}`; count.className = s.max && n > +s.max ? "bad" : "soft"; who.textContent = ownerLine(s); };
    recount();
    const t = h("textarea", { id: "draft", class: "page draftbox", rows: 9, value: textOf(s), "aria-label": "My draft", placeholder: "Write here, or use a tool to add to this draft.", oninput: () => { const k = C.paragraphs(textOf(s)).length; s.parts = C.editParts(s.parts || [], t.value, "me"); saveApp(); recount(); if (C.paragraphs(t.value).length !== k && (ui.add || !k || !t.value.trim())) draw(); } });
    // 1.17: select words to work on them
    const bar = h("div", { class: "selbar", style: "display:none" }), selNow = () => {
      let x = t.selectionStart, y = t.selectionEnd; const raw = t.value.slice(x, y); x += raw.length - raw.trimStart().length; y -= raw.length - raw.trimEnd().length;
      const txt = t.value.slice(x, y), n = C.words(txt);
      if (n < 3) { bar.style.display = "none"; return; }
      bar.replaceChildren(h("span", { class: "grow" }, h("strong", {}, `${n} words: `), h("span", { class: "soft" }, `“${squash(txt).split(" ").slice(0, 6).join(" ")}${n > 6 ? "…" : ""}”`)), btn("Work on this part", () => { put("seen-part", { at: Date.now() }); openPart(a, s, { text: txt, start: x }); }, "main"), btn("Save as a focus mark", () => { (s.marks = s.marks || []).push({ id: id(), text: txt, start: x, focus: [], at: Date.now() }); saveApp(); ui.msg = "Saved as a focus mark, listed under your draft."; draw(); }));
      bar.style.display = "flex";
    };
    ["select", "mouseup", "keyup"].forEach((e) => t.addEventListener(e, () => setTimeout(selNow, 0)));
    ui.selNow = selNow;
    const rv = s.reviewer, rvLine = rv ? h("p", { class: "revline" }, h("strong", {}, "Reviewer: "), `${when(rv.at)}${rv.average !== null ? ` · average ${rv.average} of 5` : ""} · ${rv.criteria.filter((x) => x.addressed !== "yes").length} not fully addressed${rv.text !== textOf(s) ? " · out of date" : ""} `, btn("Open", () => openReview(a, s), "quiet")) : null;
    const adding = ui.add && ui.add.sid === s.id && ui.add.getParts && C.sourceText(ui.add.getParts()).trim() ? C.previewInsert(copy(s.parts || []), ui.add.after, ui.add.getParts()) : null;
    const seen = !!items.get("seen-part");
    return [h("div", { class: "row" }, h("h2", { class: "grow", style: "margin:0" }, adding ? "My draft: preview" : "My draft"), adding ? null : h("span", { class: "tag selhint", title: "Select words in your draft, then choose Work on this part" }, "✎ Select text to work on it"), count), rvLine,
      adding ? [h("p", { class: "note" }, h("strong", {}, "Preview. "), `The shaded text would be added here (${C.words(adding.text)} words with it). Your draft is read-only until you add or cancel. Change the place on the right.`), (() => { const m = h("mark", { class: "pvnew" }, adding.text.slice(adding.start, adding.end)), box = h("div", { class: "page draftbox marked", "aria-label": "Preview of my draft" }, adding.text.slice(0, adding.start), m, adding.text.slice(adding.end)); setTimeout(() => { if (box.isConnected) box.scrollTop = Math.max(0, m.offsetTop - box.offsetTop - 40); }, 0); return box; })(),
          h("div", { class: "row" }, btn("Add exactly as written", () => ui.add && ui.add.put && ui.add.put(false), "main", { disabled: !!busy }), btn("Add, then suggest edits to it", () => ui.add && ui.add.put && ui.add.put(true), null, { disabled: !!busy || !sample }), btn("Cancel", () => { ui.add = null; draw(); }, "quiet"))]
        : [!seen && textOf(s).trim() ? h("p", { class: "firsttip" }, h("strong", {}, "New: "), "select any words in your draft to work on just that part: questions, reviewer comments, your material, or suggested changes. ", btn("Got it", () => { put("seen-part", { at: Date.now() }); draw(); }, "quiet")) : null, ui.showMarks && (s.marks || []).length ? marksView(a, s) : t, bar],
      adding ? null : h("div", { class: "row" }, btn("Suggest changes", () => suggest(a, s), "main", { disabled: !!busy || !sample }), btn("Review as a reviewer", () => openReview(a, s, true), null, { disabled: !!busy || !sample || C.words(textOf(s)) < 20, title: "Claude reads the draft as this funder's reviewer would. One request." }), btn("Copy draft", async () => { try { await navigator.clipboard.writeText(textOf(s)); ui.msg = "Copied."; } catch (e) { ui.copyOut = { filename: "draft.txt", data: textOf(s) }; } draw(); }), btn("Download", () => saveFile("draft.txt", textOf(s)))),
      marksList(a, s), notesSwitch(a), funderSwitch(a), h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!a.checkIdeas, disabled: !!busy, onchange: (e) => { a.checkIdeas = e.target.checked; put("app-" + a.id, a); draw(); } }), "Also check whether suggestions drop any of my ideas (optional; one more request each time)"), who, h("p", { class: "soft" }, "Suggest changes shows Claude's edits to this draft. Nothing changes until you accept.")];
  }
  function checksPanel(a, s) {
    if (!textOf(s).trim()) return null;
    const cs = C.check(textOf(s), asDraft(s), bib(), textOf(s)).filter((c) => !["newcites"].includes(c.id)), bad = cs.filter((c) => c.ok === false).length;
    s.claimsOk = s.claimsOk || {};
    const log = () => `Apply change log\n${a.name}: ${s.title}\n\n` + ((s.changeLog || []).map((x, i) => `${i + 1}. ${when(x.at)} ${x.mine !== undefined ? "MY WORDING: " + (x.mine.trim() || "(removed)") : x.accepted ? "ACCEPTED" : "KEPT MINE"}\n   Mine: ${x.before.trim() || "(nothing)"}\n   Suggested: ${x.after.trim() || "(remove)"}`).join("\n") || "No AI changes.") + `\n\n${ownerLine(s)}`;
    return h("details", { class: "rules" }, h("summary", {}, h("strong", {}, "Checks and finishing"), bad ? h("span", { class: "bad" }, ` (${bad} to fix)`) : " (code checks are fine)"),
      checkList(cs), h("div", { class: "row" }, btn("Check again", draw, "quiet")), h("p", { class: "soft" }, "Apply checks author–year citations against your Zotero list. It can't check footnotes, so check those yourself."),
      s.claims.length ? h("div", {}, h("h3", {}, "I checked that each of my points is still in the draft"), s.claims.map((c) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!s.claimsOk[c], onchange: (e) => { s.claimsOk[c] = e.target.checked; saveApp(); } }), c))) : null,
      h("p", {}, h("strong", {}, "Reviewer check (after writing): "), s.reviewer ? `reviewed ${when(s.reviewer.at)}${s.reviewer.text !== textOf(s) ? ", out of date" : ""}. ` : "not run yet. ", btn(s.reviewer ? "Open in Think" : "Review as a reviewer", () => openReview(a, s), "quiet", { disabled: !!busy || (!s.reviewer && !sample) })),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!s.submit, onchange: (e) => { s.submit = e.target.checked; saveApp(); } }), "I would submit this section."),
      h("div", { class: "row" }, btn("Download change log", () => saveFile("change-log.txt", log()))));
  }
  function versionsPanel(a, s) {
    const v = s.versions || [];
    if (!v.length) return null;
    return h("details", { class: "rules" }, h("summary", {}, h("strong", {}, "Earlier versions"), ` (${v.length})`), h("p", { class: "soft" }, "Apply saves one before each big change. The last 12 are kept."),
      v.map((x, i) => h("details", {}, h("summary", {}, `${when(x.at)}: ${x.label}`), h("pre", {}, C.sourceText(x.parts)), h("div", { class: "row" }, twoStep("Bring this back", "Press again; your draft is kept as a version", () => { const back = copy(x.parts); snapshot(s, "Before bringing back a version"); s.parts = back; s.proposal = null; saveApp(); ui.msg = "Brought back."; draw(); })))));
  }

  // ---------- Adding to the draft ----------
  // Every tool adds in the same way: choose a place, then choose the wording.
  // ui.add = {key, after, reason}; parts = what would be added; kept = Madlibs answers to protect.
  function addButton(a, s, key, label, getParts, opts = {}) { // getParts is read again when you press Add, so late edits are included
    const text = C.sourceText(getParts()).trim(), open = ui.add && ui.add.key === key;
    if (!text) return null;
    const here = opts.done !== undefined && inDraft(s, text), before = opts.done !== undefined && wasAdded(s, text);
    if (here) return h("p", { class: "ok" }, h("strong", {}, "In your draft"));
    if (before && !open) return h("div", { class: "row" }, h("strong", { class: "ok" }, "Added, then edited in your draft"), btn("Add again", () => { ui.add = { key, after: C.paragraphs(textOf(s)).length, reason: "", getParts, sid: s.id }; draw(); }, "quiet", { disabled: !!s.proposal }));
    if (s.proposal) return h("p", { class: "soft" }, "Finish reviewing on the left before adding more.");
    const ps = C.paragraphs(textOf(s));
    if (!open) return btn(label, () => { ui.add = { key, after: ps.length, reason: "", getParts, sid: s.id }; draw(); }, "main");
    ui.add.getParts = getParts; ui.add.put = (fit) => put(fit); // 1.18: the preview under the draft uses the same Add
    const first = (t) => squash(t).split(" ").slice(0, 7).join(" ") + (C.words(t) > 7 ? "…" : "");
    const sel = h("select", { "aria-label": "Where should it go?", onchange: () => { ui.add.after = +sel.value; ui.add.reason = ""; draw(); } }, ps.length ? [h("option", { value: "0", selected: ui.add.after === 0 }, "At the start"), ps.map((p, i) => h("option", { value: String(i + 1), selected: ui.add.after === i + 1 }, i === ps.length - 1 ? `At the end, after “${first(p.text)}”` : `After “${first(p.text)}”`))] : h("option", { value: "0" }, "Your draft is empty"));
    const put = (fit) => {
      const parts = getParts();
      if (!C.sourceText(parts).trim()) return;
      snapshot(s, "Before adding " + (opts.what || "text"));
      const r = C.insertParts(s.parts || [], ui.add.after, parts);
      s.parts = r.parts; s.kept = [...new Set([...(s.kept || []), ...(opts.kept || [])])]; if (opts.adapted) s.adapted = true;
      s.added = [...new Set([...(s.added || []), squash(C.sourceText(parts)), ...(opts.also ? opts.also() : []).map(squash)])].slice(-300);
      ui.add = null; saveApp();
      if (fit) return fitIt(a, s, r.start, r.end);
      ui.msg = "Added exactly as written. It's selected in your draft."; draw();
      const t = $("draft");
      if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(r.start, r.end); t.scrollTop = Math.max(0, (t.scrollHeight * r.start) / Math.max(1, t.value.length) - 60); t.scrollIntoView({ block: "nearest" }); }
    };
    return h("div", { class: "note adding" }, h("p", { class: "soft" }, "Your draft shows it shaded in that place. Nothing is added until you choose below."), h("strong", {}, "1. Where should it go?"), sel, ui.add.reason ? h("p", {}, "Claude suggests this place: " + ui.add.reason) : null,
      ps.length > 1 ? h("div", { class: "row" }, btn("Let Claude suggest a place", () => place(a, s, C.sourceText(getParts())), null, { disabled: !!busy || !sample })) : null,
      h("strong", {}, "2. How should it go in?"),
      h("div", { class: "row" }, btn("Add exactly as written", () => put(false), "main", { disabled: !!busy }), btn("Add, then suggest edits to it", () => put(true), null, { disabled: !!busy || !sample }), btn("Cancel", () => { ui.add = null; draw(); }, "quiet")));
  }
  const place = (a, s, text) => working("Choosing a place…", async () => {
    const section = withCtx(a, asDraft(s)), n = C.paragraphs(textOf(s)).length;
    const run = await record("place", { version: "tool", where: `${a.name}: ${s.title}, place` }, (log) => C.suggestPlace({ section, text, ask, log }));
    const r = run.result;
    if (r.type === "place" && ui.add && C.paragraphs(textOf(s)).length === n) { ui.add.after = r.after; ui.add.reason = r.reason || "no reason given"; ui.msg = ""; } else if (r.type !== "place") ui.msg = r.text; else ui.msg = "Your draft changed, so choose the place again.";
  });
  function propose(a, s, r, run, what) {
    s.proposal = { ...r, parts: copy(s.parts), runId: run.id, what, decisions: C.changes(r.segs).map(() => null), reference: [r.source || "", ...(r.basis || []).map((x) => x.text)].join("\n\n") };
    ui.reviewMsg = ""; ui.seg = null; ui.edit = null; ui.add = null; ui.msg = ""; put("app-" + a.id, a);
  }
  const fitIt = (a, s, start, end) => working("Added. Now suggesting edits to the new passage only…", async () => {
    const section = withCtx(a, asDraft(s)), source = textOf(s);
    const run = await record("fit", { version: "tool", where: `${a.name}: ${s.title}, new passage` }, (log) => C.fitPassage({ section, start, end, docs: appDocs(a), bib: bib(), ask, log }));
    const r = run.result;
    if (textOf(s) !== source) ui.msg = "It was added as written. You changed the draft meanwhile, so the suggested edits were set aside.";
    else if (r.type === "draft" && C.changes(r.segs).length) propose(a, s, r, run, "the new passage");
    else ui.msg = r.type === "draft" ? "Added exactly as written. Claude suggested no edits to it." : "It was added as written. " + r.text;
  });
  const suggest = (a, s) => working("Working on suggested changes. Your draft stays as it is…", async () => {
    const section = withCtx(a, asDraft(s)), source = textOf(s);
    const vn = notesFor(a), ver = vn.length ? "exp2" : "baseline"; // with no notes in use, this is exactly the Baseline
    const run = await record("assemble", { version: ver, ...(vn.length ? { voiceNotes: vn.length } : {}), where: `${a.name}: ${s.title}${vn.length ? ", with voice notes" : ""}${ctxOf(a).rewrite && C.hasCtx({ ctx: ctxOf(a) }) ? ", with funder notes" : ""}${cvApproved() && a.ctx && a.ctx.cvRewrite ? ", with CV" : ""}` }, (log) => C.assemble({ section, docs: appDocs(a), bib: bib(), version: ver, ...(vn.length ? { voiceNotes: vn } : {}), ask, log }));
    const r = run.result;
    if (r.type !== "draft") ui.msg = (r.type === "ask" ? "Apply needs your answer: " : "") + r.text;
    else if (textOf(s) !== source) ui.msg = "You changed the draft while Claude was working, so these suggestions were set aside. Press Suggest changes again.";
    else if (!C.changes(r.segs).length) ui.msg = "Claude suggested no changes.";
    else { propose(a, s, r, run, "your draft"); if (a.checkIdeas) await ideasCheck(a, s); }
  });
  // 1.10 (added after testing): one more request asks whether the suggestions drop any of my ideas. Claude's reading, not proof.
  async function ideasCheck(a, s) {
    const p = s.proposal;
    if (!p) return;
    busy.label = "Checking whether any of your ideas were dropped…"; draw();
    const run = await record("ideas", { version: "tool", where: `${a.name}: ${s.title}, ideas check` }, (log) => C.lostIdeas({ source: p.source, text: p.text, ask, log }));
    if (s.proposal !== p) return;
    p.ideas = run.result.type === "ideas" ? { list: run.result.ideas, runId: run.id } : { error: run.result.text, runId: run.id };
    put("app-" + a.id, a);
  }

  // ---------- Reviewing changes inside the draft ----------
  function ideasBox(p) {
    const x = p.ideas;
    if (!x) return null;
    if (x.error) return h("p", { class: "soft" }, "Ideas check: " + x.error);
    const off = x.list.filter((i) => i.status !== "kept");
    return h("details", { class: "note", open: off.length > 0 }, h("summary", {}, h("strong", {}, "Ideas check"), ` · ${x.list.length} ideas found, ${off.filter((i) => i.status === "missing").length} may be missing, ${off.filter((i) => i.status === "weakened").length} weakened`),
      h("p", { class: "soft" }, "Claude's reading of your text, not proof. Each quote was checked against your text by code."),
      off.length ? h("ul", {}, off.map((i) => { const k = C.ideaChange(p.segs, i.quote); return h("li", {}, h("strong", {}, i.status === "missing" ? "May be missing: " : "Weakened: "), i.idea, h("span", { class: "soft" }, ` (“${i.quote}”)`), k >= 0 ? [" ", btn(`Show change ${k + 1}`, () => { ui.seg = k; ui.edit = null; draw(); }, "quiet")] : null); })) : h("p", {}, "Every idea found is kept."));
  }
  function risksOf(a, s, p) { // 1.18: one place for the warnings, used by the review and by "Use it all"
    const ch = C.changes(p.segs), rs = asDraft(s);
    const known = cvItem() ? C.knownWords([p.reference || "", p.source || "", cvClean().text, ...appDocs(a).map((d) => d.text)]) : null;
    const ref = p.reference || p.source || "", fresh = p.what === "an AI draft" ? [] : C.newSentences(p.text || "", p.source || ""), samples = C.voiceSamples(docs());
    const lostAt = (k) => ((p.ideas && p.ideas.list) || []).filter((x) => x.status !== "kept" && C.ideaChange(p.segs, x.quote) === k).map((x) => (x.status === "missing" ? "May drop an idea: " : "May weaken an idea: ") + x.idea);
    return ch.map((g, k) => g.owner === "reused" && !g.del.trim() ? [] : [...C.riskOf(p, k, rs), ...C.extraWarnings(g, ref, samples, fresh, funderText(a), known), ...(g.noSource ? ["New words with no source named"] : []), ...lostAt(k)]);
  }
  function review(a, s) {
    const p = s.proposal, ch = C.changes(p.segs), left = p.decisions.filter((d) => d === null).length, rs = asDraft(s);
    const risk = risksOf(a, s, p), n = (f) => p.decisions.filter(f).length;
    const step = (label) => { p.past = [...(p.past || []), { label, d: p.decisions.slice() }].slice(-40); };
    const undo = () => { const x = p.past.pop(); p.decisions = x.d; ui.edit = null; ui.seg = null; ui.reviewMsg = `Undone: ${x.label}.`; saveApp(); draw(); };
    const decide = (v) => { step(`${v === true ? "Accept" : v === false ? "Keep mine" : v === null ? "Undecide" : "Your wording"} (change ${ui.seg + 1})`); ui.reviewMsg = ""; p.decisions[ui.seg] = v; ui.edit = null; if (v !== null) { const next = p.decisions.indexOf(null, ui.seg), any = p.decisions.indexOf(null); ui.seg = next >= 0 ? next : any >= 0 ? any : null; } saveApp(); draw(); };
    const many = (d, msg, label) => { step(label); p.decisions = d; ui.seg = d.indexOf(null) >= 0 ? d.indexOf(null) : null; ui.edit = null; ui.reviewMsg = msg; saveApp(); draw(); };
    const menu = (k) => {
      const g = ch[k];
      if (ui.edit !== null) {
        const t = h("textarea", { id: "edit-change", rows: 3, value: ui.edit, "aria-label": "Your wording", oninput: () => (ui.edit = t.value) });
        return h("span", { class: "pop" }, t, h("span", { class: "row" }, btn("Use my wording", () => decide({ edit: ui.edit }), "main"), btn("Cancel", () => { ui.edit = null; draw(); })));
      }
      return h("span", { class: "pop", role: "group", "aria-label": `Change ${k + 1} of ${ch.length}` }, risk[k].length ? h("span", { class: "bad" }, "Look closely. " + risk[k].join(". ") + ".") : null, g.owner ? h("span", { class: "soft" }, " " + (g.owner === "reused" ? `Your own sentence, from ${g.src}.` : `Claude's words.${g.src ? " Based on: " + g.src + "." : ""}`)) : null, h("span", { class: "row" },
        btn("Accept", () => decide(true), "main", { id: "accept-change" }), btn("Keep mine", () => decide(false)), btn("Edit", () => { ui.edit = g.ins; draw(); const e = $("edit-change"); if (e) e.focus(); }),
        p.decisions[k] !== null ? btn("Undecide", () => decide(null), "quiet") : null, btn("Close", () => { ui.seg = null; ui.edit = null; draw(); }, "quiet")));
    };
    let i = -1;
    const sheet = h("div", { class: "sheet page", onkeydown: (e) => { if (e.key === "Escape" && ui.seg !== null) { ui.seg = null; ui.edit = null; draw(); } } }, p.segs.map((g) => {
      if (g.eq) return g.text;
      const k = ++i, d = p.decisions[k], own = d && typeof d.edit === "string", state = d === true ? "Accepted" : own ? "Your wording" : d === false ? "Kept yours" : "Not decided";
      const shown = d === true ? (g.ins ? h("ins", {}, g.ins) : null) : own ? d.edit : d === false ? g.del : [g.del ? h("del", {}, g.del) : null, g.ins ? h("ins", {}, g.ins) : null];
      const blank = (d === true && !g.ins.trim()) || (d === false && !g.del.trim()) || (own && !d.edit.trim());
      return [h("button", { type: "button", id: "change-" + k, "data-s": d === null ? "open" : d === false ? "no" : "yes", "data-risk": risk[k].length && d === null ? "1" : null, class: ui.seg === k ? "sel change" : "change", "aria-expanded": String(ui.seg === k), "aria-label": `Change ${k + 1}. Yours: “${g.del.trim() || "nothing"}”. Suggested: “${g.ins.trim() || "remove"}”. ${state}.${risk[k].length ? " Look closely." : ""}`, onclick: () => { ui.seg = ui.seg === k ? null : k; ui.edit = null; draw(); } }, shown, blank ? "·" : null), ui.seg === k ? menu(k) : null];
    }));
    const risky = p.decisions.filter((d, k) => d === null && risk[k].length).length;
    return [h("h2", {}, "My draft: reviewing changes"),
      p.problems.length ? h("div", { class: "note warn" }, h("p", {}, p.what === "the new passage" ? "These edits would cause a problem." : "Apply tried twice and couldn't fix this. What should change, or what can be cut?"), p.problems.map((x) => h("p", {}, x))) : null,
      h("p", {}, h("strong", {}, `${left} of ${ch.length} changes left`), risky ? h("span", { class: "bad" }, ` · ${risky} to look at closely`) : null),
      h("p", { class: "soft" }, `Suggestions for ${p.what || "your draft"}: ${n((d) => d === true)} accepted, ${n((d) => d === false)} kept yours, ${n((d) => d && typeof d.edit === "string")} in your wording.`), p.note ? h("p", { class: "soft" }, p.note) : null,
      h("p", { class: "legend soft" }, h("span", { class: "key add" }, "suggested"), h("span", { class: "key cut" }, "would be removed"), h("span", { class: "key risk" }, "look closely")),
      h("p", { class: "soft" }, "Click a marked change to decide. Approve all accepts only small wording and grammar fixes. Anything that might change your meaning is left for you, including wording that may add a claim, copy a writing sample, or drop an idea."),
      ideasBox(p),
      h("div", { class: "row" }, btn("Approve all", () => { const r = C.approveAll(p, rs); r.decisions.forEach((d, k) => { if (d === true && p.decisions[k] === null && risk[k].length) { r.decisions[k] = null; r.accepted--; r.left++; } }); many(r.decisions, r.left ? `${r.accepted} accepted. ${r.left} need a closer look, so they were left for you.` : `${r.accepted} accepted.`, "Approve all"); }, "main", { disabled: !left }),
        btn("Keep mine for the rest", () => many(p.decisions.map((d) => (d === null ? false : d)), "The rest stay as you wrote them.", "Keep mine for the rest"), null, { disabled: !left }),
        btn((p.past || []).length ? "Undo: " + p.past[p.past.length - 1].label : "Undo", undo, null, { disabled: !(p.past || []).length })), ui.reviewMsg ? h("p", { role: "status" }, h("strong", {}, ui.reviewMsg)) : null, sheet,
      h("div", { class: "row" }, btn(left ? `Finish review (${left} left)` : "Finish review", () => finish(s), "main", { disabled: left > 0 }), twoStep("Discard all suggestions", "Press again; your draft stays as it was", () => { s.proposal = null; ui.reviewMsg = ""; saveApp(); draw(); }, "quiet"))];
  }
  function finish(s) {
    const p = s.proposal, ai = C.withoutEdits(p.segs, p.decisions), mine = C.applyDecisions(p.segs, p.decisions);
    const log = C.changes(p.segs).map((g, i) => ({ at: Date.now(), before: g.del, after: g.ins, accepted: p.decisions[i] === true, mine: p.decisions[i] && typeof p.decisions[i].edit === "string" ? p.decisions[i].edit : undefined }));
    if (p.decisions.some((d) => d !== false)) snapshot(s, "Before accepting changes");
    const ch0 = C.changes(p.segs), reusedOnly = C.applyDecisions(p.segs, p.decisions.map((d, k) => d === true && ch0[k].owner === "reused")); // 1.13: my own sentences stay mine
    s.parts = C.editParts(C.editParts(C.editParts(p.parts, reusedOnly, "reused"), ai, "ai"), mine, "me");
    s.changeLog = [...(s.changeLog || []), ...log].slice(-400);
    const run = items.get("run-" + p.runId);
    if (run) { run.events.push({ step: "my decisions", at: Date.now(), data: { accepted: log.filter((x) => x.accepted).length, edited: log.filter((x) => x.mine !== undefined).length, rejected: log.filter((x) => !x.accepted && x.mine === undefined).length, changes: log } }, { step: "final checks", at: Date.now(), data: { checks: C.check(mine, asDraft(s), bib(), p.source), ownership: C.countOwners(s.parts) } }); put("run-" + run.id, run); }
    s.proposal = null; ui.reviewMsg = ""; ui.seg = null; saveApp(); ui.msg = "Review finished. Your draft is updated, and the earlier version is kept below."; draw();
  }

  // ---------- Tools ----------
  function tools(a, s) {
    if (OLD_TOOL[s.tool]) s.tool = OLD_TOOL[s.tool];
    const cur = TOOLS[s.tool] ? s.tool : "interview";
    return [h("div", { class: "row", role: "group", "aria-label": "Add to my draft with" }, Object.entries(TOOLS).map(([k, v]) => btn(v, () => { s.tool = k; ui.add = null; saveApp(); draw(); }, null, { "aria-pressed": String(k === cur) }))),
      { interview: interviewTool, madlibs: madlibsTool, hints: hintsTool, draft: draftTool, plan: planTool }[cur](a, s)];
  }
  const me = (t) => [{ text: t.trim(), owner: "me" }];
  function interviewTool(a, s) {
    const qa = s.qa, last = qa[qa.length - 1], has = textOf(s).trim();
    const basis = (x, big = true) => [(x.badQuotes || []).length ? h("p", { class: "bad" }, "Not found in your materials: “" + x.badQuotes.join("”; “") + "”. Claude may have made up this quotation.") : null,
      x.found === 0 ? h("p", { class: "bad" }, "No passage in your materials matched, so this question isn't based on your work. Check it before answering. Using words from your materials in the funder's instructions or your points to keep helps.") : null,
      x.found > 0 && !(x.basis && x.basis.length) ? h("p", { class: "soft" }, `Search found ${x.found} passage${x.found === 1 ? "" : "s"}, but Claude didn't say it used any.`) : null,
      x.basis && x.basis.length ? h("details", { open: big }, h("summary", {}, `What this question is based on (${x.basis.length} passage${x.basis.length === 1 ? "" : "s"})`), x.basis.map((p) => h("div", { class: "note src" }, h("p", { class: "clamp", title: "Click to show all or less", onclick: (e) => e.currentTarget.classList.toggle("all") }, "“" + p.text + "”"), h("p", { class: "soft" }, [p.name, p.date].filter(Boolean).join(", "))))) : null];
    const item = (x, i, big) => h("div", { class: big ? "" : "note card" }, !big && x.a.trim() && !inDraft(s, x.a) && !wasAdded(s, x.a) ? h("p", { class: "tag" }, "Not in your draft yet") : null, big ? h("p", { class: "q" }, x.q) : h("p", {}, h("strong", {}, x.q)), basis(x, big),
      h("label", {}, big ? "My answer" : "Answer", (() => { const t = h("textarea", { rows: big ? 4 : 2, class: big ? "answer grows" : "grows", value: x.a, id: `answer-${i}`, "aria-label": `Answer ${i + 1}`, oninput: () => { const was = !!x.a.trim(); x.a = t.value; saveApp(); if (was !== !!x.a.trim()) draw(); }, onchange: () => setTimeout(draw, 250) }); return t; })()),
      addButton(a, s, "qa" + i, "Add to my draft…", () => (x.a.trim() ? me(x.a) : []), { what: "an interview answer", done: inDraft(s, x.a) }) || h("p", { class: "soft" }, "Answer first. Then you can add it to your draft."),
      h("div", { class: "row" }, twoStep(big && !x.a.trim() ? "Skip this question" : "Remove this question", "Press again to remove it", () => { qa.splice(i, 1); ui.add = null; saveApp(); draw(); }, "quiet")));
    const loose = qa.filter((x) => x.a.trim() && !inDraft(s, x.a) && !wasAdded(s, x.a));
    return [usesLine(a, s, "interview"), s.askFocus ? h("p", { class: "note" }, h("strong", {}, "Next question will be about: "), s.askFocus, " ", btn("Cancel", () => { s.askFocus = null; s.askKind = null; saveApp(); draw(); }, "quiet")) : null,
      h("details", {}, h("summary", {}, "Question settings"), h("label", { class: "check" }, h("input", { type: "checkbox", checked: a.wideSearch !== false, disabled: !!busy, onchange: (e) => { a.wideSearch = e.target.checked; put("app-" + a.id, a); draw(); } }), "Wider search: Claude chooses the passages, so ones worded differently can be found (on by default since 1.10.2; one more request per question. Turn off for keyword search only)"),
      has ? h("label", { class: "check" }, h("input", { type: "checkbox", checked: s.askAboutDraft !== false, onchange: (e) => { s.askAboutDraft = e.target.checked; saveApp(); } }), "Let questions look at my draft for gaps") : null),
      last ? item(last, qa.length - 1, true) : h("p", {}, mats().length ? "Questions use passages from your materials when any match. Apply tells you when none do." : "Add materials first so questions can be about your work."),
      h("div", { class: "row" }, btn(qa.length ? "Next question" : "Ask me a question", () => { if (last && !last.a.trim()) { ui.msg = "Answer the question first, or skip it."; draw(); return; } question(a, s); }, last && last.a.trim() && loose.includes(last) ? null : "main", { disabled: !!busy || !sample })),
      loose.length > 1 ? h("div", {}, h("p", { class: "soft" }, `${loose.length} answers aren't in your draft yet.`), addButton(a, s, "qa-all", `Add all ${loose.length} to my draft…`, () => me(loose.map((x) => x.a.trim()).join("\n\n")), { what: "interview answers", also: () => loose.map((x) => x.a) })) : null,
      qa.length > 1 ? h("details", {}, h("summary", {}, `Earlier questions (${qa.length - 1})`, (() => { const n = loose.filter((x) => x !== last).length; return n ? h("span", { class: "tag" }, `${n} not in your draft yet`) : null; })()), qa.slice(0, -1).map((x, i) => item(x, i, false)).reverse()) : null];
  }
  const question = (a, s) => working("Reading your materials and thinking of a question…", async () => {
    const section = withCtx(a, asDraft(s));
    section.draft = s.askAboutDraft !== false ? textOf(s) : "";
    const focus = s.askFocus; // 1.15: "Ask me about this" from Reuse my writing
    if (focus) section.instructions = `${section.instructions || ""}\n\n${s.askKind === "part" ? `(The applicant asked for a question about this part of their draft, to help them improve it (${s.askWhy || "anything"}): ${focus})` : s.askKind === "reviewer" ? `(The applicant asked for a question that helps them answer this question a reviewer would have: ${focus})` : `(The applicant asked for a question about this point of their outline: ${focus})`}`;
    const wide = a.wideSearch !== false, ver = wide ? "wide" : "baseline"; // 1.10.2: on unless turned off; off is exactly the Baseline
    const run = await record("question", { version: ver, where: `${a.name}: ${s.title}${wide ? ", wider search" : ""}` }, (log) => C.nextQuestion({ section, docs: appDocs(a), version: ver, ask, log }));
    const r = run.result;
    if (focus && r.type === "question") { s.askFocus = null; s.askKind = null; s.askWhy = null; }
    const found = ((run.events.find((e) => e.step === "search") || {}).data || {}).passages;
    if (r.type === "question") { s.qa.push({ q: r.text, a: "", basis: r.basis, badQuotes: r.badQuotes || [], ...(Array.isArray(found) ? { found: found.length } : {}) }); put("app-" + a.id, a); ui.msg = ""; ui.add = null; } else ui.msg = r.text;
  });

  // ---------- Drafts from my materials (1.9; added after my own use, not part of any experiment) ----------
  function draftTool(a, s) { // 1.15: Draft with AI (the quick route, no plan), with "Ask my own question" inside
    const ai = h("div", { class: "note card" }, h("strong", {}, "A first draft of this section"),
      h("p", { class: "soft" }, "Your own sentences where they fit, copied exactly; Claude writes the joins and gaps and names a source for each. Every piece comes to you as a suggested change. About 2 requests."),
      h("div", { class: "row" }, btn("Write an AI draft", () => aiDraft(a, s), "main", { disabled: !!busy || !sample || (!mats().length && !textOf(s).trim()) })),
      h("details", {}, h("summary", {}, "How this works"), h("p", { class: "soft" }, "Claude chooses up to 16 passages, adds your interview answers and CV entries, and builds the draft as pieces: “use your sentence 2.3” (code copies it exactly, and it stays yours) or new words with the passages they rest on. Where your materials say nothing, it writes [MISSING: …]. To choose the passages and their order yourself, use Reuse my writing.")));
    const own = h("details", { class: "note", open: !!s.askAnswer }, h("summary", {}, h("strong", {}, "Ask my own question instead")), askTool(a, s));
    return [usesLine(a, s, "draft"), ai, own];
  }

  const pickMine = (a, s) => working("Choosing your own sentences for this section…", async () => {
    const run = await record("pick", { version: "tool", where: `${a.name}: ${s.title}, my own sentences` }, (log) => C.pickOwnSentences({ section: withCtx(a, asDraft(s)), draft: textOf(s), docs: appDocs(a), ask, log }));
    const r = run.result;
    if (r.type === "pick") { s.pick = { sentences: r.sentences, gaps: r.gaps, words: r.words, overLimit: r.overLimit, at: Date.now() }; ui.add = null; saveApp(); ui.msg = ""; }
    else ui.msg = r.text;
  });
  const aiDraft = (a, s) => working("Writing a first draft from your materials. Your draft stays as it is…", async () => {
    const source = textOf(s);
    const r = await draftOne(a, s);
    if (r) ui.msg = r;
  });
  // 1.13: one answer, built from my own sentences first. Returns a message if nothing was proposed.
  async function draftOne(a, s) {
    const source = textOf(s), vn = notesFor(a);
    const run = await record("aidraft", { version: "tool", build113: "draftAnswer", where: `${a.name}: ${s.title}, AI draft${vn.length ? ", with voice notes" : ""}` }, (log) => C.draftAnswer({ section: withCtx(a, asDraft(s)), draft: source, docs: appDocs(a), bib: bib(), ask, log, voiceNotes: vn }));
    const r = run.result;
    if (r.type !== "draft") return r.text;
    if (textOf(s) !== source) return "You changed the draft while Claude was working, so the AI draft was set aside. Try again.";
    if (!C.changes(r.segs).length) return "Claude's draft matched yours, so there is nothing to review.";
    propose(a, s, r, run, "an AI draft");
    s.proposal.note = `${r.mineShare}% of this draft is your own sentences, copied exactly; the rest is Claude's words.` + (r.missing ? ` ${r.missing} [MISSING] marker${r.missing === 1 ? "" : "s"}: your materials didn't cover everything the funder asks for.` : "") + (r.unknown && r.unknown.length ? ` ${r.unknown.length} reference${r.unknown.length === 1 ? "" : "s"} to sentences that don't exist were dropped.` : "");
    saveApp();
    return "";
  }
  // ---------- 1.14: Library (My materials) and Reuse plan (Think) ----------
  const LIB_LABEL = { summary: "Summary", question: "Research question", method: "Method", sources: "Sources and archives", motivation: "Motivation", significance: "Significance", impact: "Impact", plan: "Plan and timeline", background: "Background", bio: "About me", other: "Other" };
  const marks = () => items.get("libmarks") || { k: "libmarks", fav: [], retired: [] };
  const libOf = (m) => { const l = items.get("lib-" + m.id); return l && l.hash === hashOf(matText(m)) ? l : null; };
  function libData() {
    const labels = {}, mk = marks();
    mats().forEach((m) => { const l = libOf(m); if (l) Object.entries(l.labels).forEach(([n, v]) => (labels[m.id + "#" + n] = v)); });
    return { labels, fav: mk.fav, retired: mk.retired, funded: mats().filter((m) => m.funded).map((m) => m.id) };
  }
  const toggleMark = (kind, key) => { const mk = marks(), set = new Set(mk[kind]); set.has(key) ? set.delete(key) : set.add(key); if (kind === "fav") mk.retired = mk.retired.filter((x) => x !== key); if (kind === "retired") mk.fav = mk.fav.filter((x) => x !== key); mk[kind] = [...set]; put("libmarks", mk); draw(); };
  function libraryPanel() {
    const ms = mats().filter((m) => !m.voice || true), todo = ms.filter((m) => !libOf(m)), mk = marks();
    const cost = todo.reduce((n, m) => n + Math.max(1, Math.ceil(C.chunk({ ...m, text: matText(m) }).length / 50)), 0);
    const lab = libData().labels, filt = ui.libKind || "";
    const entries = ms.flatMap((m) => C.chunk({ ...m, text: matText(m) }).map((p) => ({ key: m.id + "#" + p.n, docId: m.id, name: m.name, date: m.date, text: p.text, ...(lab[m.id + "#" + p.n] || { kind: "", topic: "" }) })));
    const groups = C.variants(entries.filter((e) => e.kind)), inGroup = {};
    groups.forEach((g, i) => g.forEach((k) => (inGroup[k] = i + 1)));
    const hitKeys = ui.libQ && ui.libQ.trim() ? new Set(C.search(ms.map((m) => ({ ...m, text: matText(m) })), ui.libQ, 60).map((p) => p.docId + "#" + p.n)) : null;
    const shown = entries.filter((e) => (!filt || e.kind === filt) && (ui.libRetired || !mk.retired.includes(e.key)) && (!hitKeys || hitKeys.has(e.key)));
    const card = (e) => h("div", { class: "note" }, h("p", {}, e.text.length > 400 ? e.text.slice(0, 400) + "…" : e.text),
      h("p", { class: "soft" }, [e.name, e.date, e.kind ? LIB_LABEL[e.kind] : "not organised", e.topic, inGroup[e.key] ? `variant group ${inGroup[e.key]}` : "", mk.fav.includes(e.key) ? "★ favourite" : "", mk.retired.includes(e.key) ? "retired" : ""].filter(Boolean).join(" · ")),
      h("div", { class: "row" }, btn(mk.fav.includes(e.key) ? "Unmark favourite" : "★ Favourite", () => toggleMark("fav", e.key), "quiet"), btn(mk.retired.includes(e.key) ? "Bring back" : "Retire (don't reuse)", () => toggleMark("retired", e.key), "quiet")));
    return h("details", { class: "rules", open: !!ui.libOpen, ontoggle: (ev) => { ui.libOpen = ev.target.open; } }, h("summary", {}, h("strong", {}, "Library"), ` (${ms.length - todo.length} of ${ms.length} organised · ${groups.length} variant groups · ${mk.fav.length} favourites · ${mk.retired.length} retired)`),
      h("p", { class: "soft" }, "Apply labels each passage of your materials by kind and topic, so Reuse plan can find the right one. Claude labels; code checks each label against a quote from the passage. Mark favourites, retire what you won't reuse, and tick which materials were funded. Variant groups are passages that say much the same thing in different documents (code only)."),
      todo.length ? h("div", { class: "row" }, btn(`Organise ${todo.length} material${todo.length === 1 ? "" : "s"} (about ${cost} request${cost === 1 ? "" : "s"})`, () => organise(todo), "main", { disabled: !!busy || !sample })) : h("p", { class: "ok" }, "Everything is organised. A material is organised again after you edit it."),
      h("h3", {}, "Funded"), ms.map((m) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!m.funded, onchange: (ev) => { put("mat-" + m.id, { ...m, funded: ev.target.checked }); draw(); } }), m.name, h("span", { class: "soft" }, " was funded"))),
      h("h3", {}, "Browse"), h("div", { class: "row" }, h("label", { class: "grow" }, "Find", (() => { const q = h("input", { type: "search", value: ui.libQ || "", placeholder: "Words to find", onkeydown: (e) => { if (e.key === "Enter") { ui.libQ = q.value; ui.libMore = 0; draw(); } } }); return q; })()), h("label", { class: "grow" }, "Kind", h("select", { onchange: (ev) => { ui.libKind = ev.target.value; ui.libMore = 0; draw(); } }, h("option", { value: "" }, "All kinds"), Object.entries(LIB_LABEL).map(([k, l]) => h("option", { value: k, selected: filt === k }, l)))),
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!ui.libRetired, onchange: (ev) => { ui.libRetired = ev.target.checked; draw(); } }), "Show retired")),
      shown.slice(0, 30 + (ui.libMore || 0)).map(card), shown.length > 30 + (ui.libMore || 0) ? btn(`Show more (${shown.length - 30 - (ui.libMore || 0)} left)`, () => { ui.libMore = (ui.libMore || 0) + 30; draw(); }, "quiet") : null);
  }
  const organise = (todo) => working("Organising your materials…", async () => {
    let n = 0;
    for (const m of todo) {
      if (busy.ctl.signal.aborted) break;
      busy.label = `Organising ${++n} of ${todo.length}: ${m.name}…`; draw();
      const doc = { ...m, text: matText(m) };
      const run = await record("library", { version: "tool", where: `Library: ${m.name}` }, (log) => C.labelDoc({ doc, ask, log }));
      if (run.result.type === "labels") put("lib-" + m.id, { k: "lib", matId: m.id, hash: hashOf(doc.text), at: Date.now(), labels: run.result.labels });
    }
    ui.libOpen = true; ui.msg = `Organised ${n} of ${todo.length}.`;
  });
  // 1.15: Reuse my writing. One outline (shared with Madlibs), coverage before writing, picks folded one point at a time.
  const coverage = (pt) => { const used = pt.picks.filter((p) => p.use); return !used.length ? "missing" : used.some((p) => p.fit === "strong") ? "covered" : "partly"; };
  const COVER = { covered: ["ok", "Covered"], partly: ["soft", "Partly"], missing: ["bad", "Missing"] };
  let newerMemo = { key: "", map: {} };
  function newerVersions() { // a later-dated passage in the same variant group, by code (Library labels needed)
    const lab = libData().labels, ms = mats(), key = ms.map((m) => m.id + ":" + (items.get("lib-" + m.id) || {}).at + ":" + m.date).join("|");
    if (newerMemo.key === key) return newerMemo.map;
    const entries = ms.flatMap((m) => C.chunk({ ...m, text: matText(m) }).map((p) => ({ key: m.id + "#" + p.n, docId: m.id, name: m.name, date: m.date || "", text: p.text, n: p.n, kind: (lab[m.id + "#" + p.n] || {}).kind || "" }))).filter((e) => e.kind);
    const by = Object.fromEntries(entries.map((e) => [e.key, e])), map = {};
    C.variants(entries).forEach((g) => { const es = g.map((k) => by[k]).sort((x, y) => (y.date > x.date ? 1 : -1)); es.slice(1).forEach((e) => { if (es[0].date > e.date) map[e.key] = es[0]; }); });
    newerMemo = { key, map };
    return map;
  }
  function originOf(a, s, asks) {
    if (!asks) return "supports another point";
    const n = C.norm(asks), c = ctxOf(a);
    if (C.norm(s.instructions || "").includes(n)) return "from the question";
    if (c.notes.some((x) => C.norm(x.text).includes(n) || n.includes(C.norm(x.text)))) return "from what reviewers look for";
    if ((s.claims || []).some((x) => C.norm(x).includes(n) || n.includes(C.norm(x)))) return "from my points to keep";
    return "";
  }
  function planTool(a, s) {
    const pl = s.plan, save = saveApp, organised = mats().length && mats().every((m) => libOf(m)), ds = appDocs(a), from = s.planFrom;
    const drawFrom = h("details", {}, h("summary", {}, `Draw from: ${from ? `${from.length} of ${ds.length} materials` : "all materials chosen in About this application"}`),
      h("p", { class: "soft" }, "Narrower than About this application, for this section only."),
      ds.map((d) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: !from || from.includes(d.id), onchange: (e) => { const cur = s.planFrom || ds.map((x) => x.id); s.planFrom = e.target.checked ? [...new Set([...cur, d.id])] : cur.filter((x) => x !== d.id); if (s.planFrom.length === ds.length) s.planFrom = null; save(); draw(); } }), d.name)));
    const head = [usesLine(a, s, "plan"),
      h("details", {}, h("summary", {}, "How this works"), h("p", { class: "soft" }, "Apply proposes an outline in the order this funder's reader should meet the points, then your best passages for each, shown with what surrounded them in the original. You change the order, the points, the picks, and the sentences. Then add your picks as they are, or have Claude write only the joins. One request for the plan."),
        organised ? null : h("p", { class: "soft" }, "Tip: organise your Library in My materials, so passages carry kinds and topics and newer versions are found.")),
      drawFrom, h("div", { class: "row" }, btn(pl ? "Make a new plan" : "Make a plan", () => makePlan(a, s), pl ? "quiet" : "main", { disabled: !!busy || !sample }))];
    const earlier = earlierResults(a, s);
    if (!pl) return [...head, earlier];
    const newer = newerVersions(), open = ui.openPoint && ui.openPoint[s.id] !== undefined ? ui.openPoint[s.id] : pl.points.findIndex((x) => coverage(x) !== "covered");
    const setOpen = (i) => { ui.openPoint = { ...(ui.openPoint || {}), [s.id]: i }; draw(); };
    const move = (i, d) => { const j = i + d; if (j < 0 || j >= pl.points.length) return; [pl.points[i], pl.points[j]] = [pl.points[j], pl.points[i]]; save(); setOpen(j); };
    const pick = (p) => {
      const nv = newer[p.key];
      return h("div", { class: p.use ? "note card" : "note" },
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!p.use, onchange: (e) => { p.use = e.target.checked; save(); draw(); } }), h("strong", {}, p.name), h("span", { class: "soft" }, ` · ${[p.date, p.fit === "strong" ? "strong fit" : "partial fit", ...p.marks].filter(Boolean).join(" · ")}`)),
        h("p", { class: "clamp", title: "Click to show all", onclick: (e) => e.currentTarget.classList.toggle("all") }, p.sentences.filter((_, k) => !p.cut || !p.cut[k]).join(" ")),
        p.why ? h("p", { class: "soft" }, p.why) : null,
        nv ? h("p", { class: "bad" }, `A newer version exists (${nv.name}, ${nv.date}). `, btn("Use the newer one", () => { Object.assign(p, { key: nv.key, docId: nv.docId, name: nv.name, date: nv.date, text: nv.text, sentences: C.paragraphs(nv.text).join(" ").split(/(?<=[.!?])\s+/), cut: [], backRef: C.backRef(nv.text), withPrev: false }); save(); draw(); }, "quiet")) : null,
        p.backRef ? h("p", { class: "bad" }, "Opens by pointing back to the original. ", p.prev && !p.withPrev ? btn("Include the sentence before", () => { const last = C.paragraphs(p.prev).join(" ").split(/(?<=[.!?])\s+/).pop(); p.sentences = [last, ...p.sentences]; p.cut = [false, ...(p.cut || [])]; p.withPrev = true; save(); draw(); }, "quiet") : null) : null,
        p.leftovers.length ? h("p", { class: "bad" }, "From the old application: " + p.leftovers.join("; ")) : null,
        p.adjust ? h("p", { class: "soft" }, "Adjust for this funder: " + p.adjust) : null,
        p.use ? h("details", {}, h("summary", {}, "Trim sentences"), p.sentences.map((t, i) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: !(p.cut && p.cut[i]), onchange: (e) => { p.cut = p.cut || []; p.cut[i] = !e.target.checked; save(); draw(); } }), h("span", { class: p.cut && p.cut[i] ? "soft" : "" }, t)))) : null,
        p.prev || p.next ? h("details", {}, h("summary", {}, "In its original"), p.prev ? h("p", { class: "soft" }, "Before: " + p.prev) : null, h("p", {}, p.text), p.next ? h("p", { class: "soft" }, "After: " + p.next) : null) : null);
    };
    const point = (pt, i) => {
      const cv = coverage(pt), used = pt.picks.filter((x) => x.use), isOpen = i === open, org = originOf(a, s, pt.asks);
      const row = h("button", { type: "button", class: "pointrow", "aria-expanded": String(isOpen), onclick: () => setOpen(isOpen ? -1 : i) }, h("span", { class: "grow" }, h("strong", {}, `${i + 1}. ${pt.point}`), h("span", { class: "soft" }, used.length ? ` · ${used.map((x) => x.name).join(", ")}` : "")), h("span", { class: COVER[cv][0] }, COVER[cv][1]));
      if (!isOpen) return h("div", { class: "point" }, row);
      return h("div", { class: "point open" }, row,
        h("div", { class: "row" }, field("", pt.point, (v) => { pt.point = v; save(); }, { wrap: "grow" }), btn("↑", () => move(i, -1), "quiet", { "aria-label": "Move point up" }), btn("↓", () => move(i, 1), "quiet", { "aria-label": "Move point down" }), twoStep("Delete", "Press again", () => { pl.points.splice(i, 1); save(); setOpen(-1); }, "quiet")),
        pt.asks ? h("p", { class: org ? "soft" : "bad" }, (org ? `${org[0].toUpperCase() + org.slice(1)}: “` : "Claude says this answers, but the words aren't in the question, reviewer notes, or your points: “") + pt.asks + "”") : h("p", { class: "soft" }, "Supports another point."),
        pt.picks.map(pick),
        cv !== "covered" ? h("div", { class: "row" }, h("span", { class: "soft grow" }, cv === "missing" ? "Nothing picked covers this." : "Only partly covered."),
          btn("Ask me about this", () => { s.askFocus = pt.point; s.askKind = "outline"; s.tool = "interview"; save(); draw(); }, "quiet"),
          btn("Write it as a template sentence", () => { (s.template = s.template || []).push({ text: `${pt.point}: __.`, answers: [] }); s.tool = "madlibs"; save(); ui.msg = "Added a sentence with a blank to Madlibs. Fill it in your own words."; draw(); }, "quiet")) : null);
    };
    const chosen = pl.points.flatMap((pt) => pt.picks.filter((p) => p.use).map((p) => p.sentences.filter((_, k) => !p.cut || !p.cut[k]).join(" "))).filter(Boolean);
    const counts = ["covered", "partly", "missing"].map((k) => [k, pl.points.filter((x) => coverage(x) === k).length]).filter(([, n]) => n).map(([k, n]) => `${n} ${COVER[k][1].toLowerCase()}`).join(" · ");
    return [...head,
      h("div", { class: "row" }, h("h3", { class: "grow", style: "margin:8px 0" }, "Outline"), h("span", { class: "soft" }, `Before writing: ${counts}`)),
      pl.points.map(point), h("div", { class: "row" }, btn("Add a point", () => { pl.points.push({ point: "New point", asks: "", fromQuestion: true, picks: [] }); save(); setOpen(pl.points.length - 1); }, "quiet")),
      h("div", { class: "note" }, h("strong", {}, `Use the plan (${chosen.length} picked)`),
        h("div", { class: "row" }, btn("Draft from this plan", () => planDraft(a, s), "main", { disabled: !!busy || !sample || !chosen.length || !!s.proposal }),
          addButton(a, s, "plan", "Add my picks as they are…", () => chosen.map((t, i) => ({ text: t + (i < chosen.length - 1 ? " " : ""), owner: "reused" })), { what: "my picks from the plan", done: inDraft(s, chosen.join(" ")) })),
        h("p", { class: "soft" }, "Draft from this plan keeps your picks word for word, in this order; Claude writes only the joins, about 1 request. Adding as they are uses no AI.")),
      h("p", { class: "soft" }, `Plan made ${when(pl.at)} from ${pl.candidates} passages.`), earlier];
  }
  // 1.15: one line per tool saying what Claude gets, and where each setting lives.
  function usesLine(a, s, tool) {
    const c = ctxOf(a), notes = c.notes.length, cv = cvApproved(), vn = notesFor(a).length, ds = appDocs(a).filter((d) => d.id !== "cv").length;
    const fn = notes || String(c.angle || "").trim() ? `funder notes and angle${tool === "draft" ? (c.rewrite ? " (on for drafting)" : " (off for drafting)") : ""}` : "";
    const cvt = cv ? (tool === "draft" ? `CV entries${a.ctx && a.ctx.cvRewrite ? " and background" : ""}` : "CV") : "";
    const L = {
      interview: [a.wideSearch !== false ? "passages Claude chooses (wider search)" : "passages by keyword", `from ${ds} materials`, s.askAboutDraft !== false && textOf(s).trim() ? "your draft" : "", "earlier answers", fn, cvt],
      madlibs: ["the question", "interview answers", `${ds} materials`, s.plan && s.from && s.from.outline ? "your outline" : "", fn, cvt],
      plan: [`up to 40 passages from ${s.planFrom ? s.planFrom.length : ds} materials`, mats().some((m) => libOf(m)) ? "Library labels" : "", "favourite and funded marks", "your points to keep", fn, cvt],
      draft: ["16 passages Claude chooses", "interview answers", "writing samples", vn ? `${vn} voice notes` : "voice notes (off)", fn, cvt],
    }[tool] || [];
    return h("p", { class: "uses" }, h("strong", {}, "Uses: "), L.filter(Boolean).join(" · "), h("span", { class: "soft", title: "Materials, funder notes and angle: About this application. CV and Library: My materials. Voice notes: under your draft." }, " (where to change these ⓘ)"));
  }
  function earlierResults(a, s) { // results from tools merged in 1.15, kept readable
    const pk = s.pick, map = items.get("map-" + s.id);
    if (!pk && !map) return null;
    return h("details", {}, h("summary", {}, "Earlier results (from tools merged in 1.15)"),
      pk ? h("div", {}, h("p", {}, h("strong", {}, `My own sentences (${when(pk.at)}): `), `${pk.sentences.length} sentences, ${pk.words} words`), h("ol", {}, pk.sentences.map((x) => h("li", {}, x.text, h("span", { class: "soft" }, ` (${x.name})`))))) : null,
      map ? h("div", {}, h("p", {}, h("strong", {}, `Adapt old text (${when(map.at)}):`)), h("ul", {}, map.needs.map((n) => h("li", {}, `${n.status}: ${n.need}`))), map.problems.length ? h("p", { class: "soft" }, `${map.problems.length} problems flagged in the old text.`) : null) : null);
  }

  const makePlan = (a, s) => working("Planning this section from your materials…", async () => {
    const run = await record("plan", { version: "tool", where: `${a.name}: ${s.title}, reuse plan` }, (log) => C.reusePlan({ section: withCtx(a, asDraft(s)), docs: appDocs(a).filter((d) => !s.planFrom || s.planFrom.includes(d.id)), lib: libData(), appName: a.name, ask, log }));
    const r = run.result;
    if (r.type !== "plan") { ui.msg = r.text; return; }
    r.points.forEach((pt) => pt.picks.forEach((p, k) => (p.use = k === 0)));
    s.plan = { at: Date.now(), points: r.points, candidates: r.candidates }; ui.add = null; if (ui.openPoint) delete ui.openPoint[s.id]; saveApp(); ui.msg = r.dropped.length ? `${r.dropped.length} pick${r.dropped.length === 1 ? "" : "s"} left out by Apply's checks.` : "";
  });
  const planDraft = (a, s) => working("Drafting from your plan. Your draft stays as it is…", async () => {
    const source = textOf(s), vn = notesFor(a);
    const run = await record("aidraft", { version: "tool", build114: "fromPlan", where: `${a.name}: ${s.title}, draft from reuse plan` }, (log) => C.draftAnswer({ section: withCtx(a, asDraft(s)), draft: source, docs: appDocs(a), bib: bib(), ask, log, voiceNotes: vn, outline: s.plan }));
    const r = run.result;
    if (r.type !== "draft") { ui.msg = r.text; return; }
    if (textOf(s) !== source) { ui.msg = "You changed the draft while Claude was working, so the plan's draft was set aside. Try again."; return; }
    if (!C.changes(r.segs).length) { ui.msg = "Claude's draft matched yours, so there is nothing to review."; return; }
    propose(a, s, r, run, "a draft from your plan");
    s.proposal.note = `${r.mineShare}% of this draft is your picked sentences, copied exactly; the rest is Claude's joins.` + (r.missing ? ` ${r.missing} [MISSING] marker${r.missing === 1 ? "" : "s"} for points with no passage.` : "");
    saveApp();
  });
  // 1.13: answer my own question from my materials, without setting up a section.
  function askTool(a, s) {
    const q = ui.askQ || "", r = s.askAnswer;
    const box = field("My question", q, (v) => { ui.askQ = v; }, { area: true, rows: 3, placeholder: "e.g. How does my project serve coastal communities?" });
    const lim = field("About how many words?", ui.askMax || "", (v) => { ui.askMax = v; }, { type: "number" });
    return [h("p", { class: "soft" }, "Ask anything; Claude answers from your materials, using your own sentences first, as Write an AI draft does. Nothing joins your draft until you add it. About 2 requests."), box, lim,
      h("div", { class: "row" }, btn(r ? "Ask again" : "Ask", () => askMine(a, s), "main", { disabled: !!busy || !sample })),
      r ? h("div", {}, h("p", {}, h("strong", {}, r.question)), h("p", { class: "soft" }, `${r.mineShare}% your own sentences · ${C.words(r.text)} words${r.missing ? ` · ${r.missing} [MISSING]` : ""}`),
        h("div", { class: "page" }, r.pieces.map((x) => h("p", {}, x.text, h("span", { class: "soft" }, x.owner === "reused" ? ` (your sentence, ${x.src})` : ` (Claude${x.src ? ", based on " + x.src : x.noSource ? ", no source named" : ""})`)))),
        addButton(a, s, "ask", "Add to my draft…", () => r.pieces.map((x, i) => ({ text: x.text + (i < r.pieces.length - 1 ? " " : ""), owner: x.owner === "reused" ? "reused" : "ai" })), { what: "an answer from my materials", done: inDraft(s, r.text) }),
        h("p", { class: "soft" }, "Added this way, Claude's words count as AI words in Who wrote this draft, and your sentences stay yours.")) : null];
  }
  const askMine = (a, s) => working("Answering from your materials…", async () => {
    const question = String(ui.askQ || "").trim();
    if (C.words(question) < 3) { ui.msg = "Write a question of a few words first."; return; }
    const sec = withCtx(a, { title: "My question", instructions: question, min: "", max: String(ui.askMax || ""), terms: s.terms || [], claims: [], qa: [], mode: "draft", draft: "" });
    const run = await record("askmine", { version: "tool", where: `${a.name}: ${s.title}, my question` }, (log) => C.draftAnswer({ section: sec, draft: "", docs: appDocs(a), bib: bib(), ask, log, voiceNotes: notesFor(a) }));
    const r = run.result;
    if (r.type !== "draft") { ui.msg = r.text; return; }
    s.askAnswer = { question, text: r.text, pieces: r.pieces, mineShare: r.mineShare, missing: r.missing, at: Date.now() }; ui.add = null; saveApp(); ui.msg = "";
  });
  function hintsTool(a, s) {
    const hits = h("div", {}), q = h("input", { type: "search", "aria-label": "Search my materials", placeholder: "Search my materials", value: ui.hintText || "", oninput: () => (ui.hintText = q.value), onkeydown: (e) => { if (e.key === "Enter") find(); } });
    const find = () => { ui.hintShown = true; const r = C.search(appDocs(a), q.value, 6); hits.replaceChildren(...(r.length ? r.map((p) => h("div", { class: "note" }, h("p", {}, "“" + p.text + "”"), h("p", { class: "soft" }, [p.name, p.date].filter(Boolean).join(", ")))) : [h("p", { class: "soft" }, "No matches.")])); };
    if (ui.hintShown && q.value) find();
    return [h("p", { class: "soft" }, "Find a passage by its words, with no AI. To plan which passages to reuse and in what order, use Reuse my writing."), h("div", { class: "row" }, h("div", { class: "grow" }, q), btn("Search", find, "main")), hits];
  }
  function madlibsTool(a, s) {
    const save = saveApp, T0 = s.template || (s.template = []), sec = { mode: "madlibs", template: T0 }, full = T0.length && !C.blankAnswers(sec).some((x) => !x), parts = full ? C.sourceParts(sec) : [];
    const left = C.blankAnswers(sec).filter((x) => !x).length;
    return [templateMaker(a, s), T0.map((t, i) => {
      const pieces = t.text.split(/_{2,}/);
      t.answers = t.answers || [];
      const move = (d) => { const j = i + d; if (j < 0 || j >= T0.length) return; [T0[i], T0[j]] = [T0[j], T0[i]]; save(); draw(); };
      const edit = h("textarea", { rows: 2, value: t.text, "aria-label": "Edit sentence " + (i + 1), oninput: (e) => { t.text = e.target.value; save(); }, onchange: () => draw() });
      return h("div", {}, h("div", { class: "line" }, pieces.map((p, k) => [p, k < pieces.length - 1 && h("input", { value: t.answers[k] || "", "aria-label": `Sentence ${i + 1}, blank ${k + 1}`, oninput: (e) => { while (t.answers.length <= k) t.answers.push(""); const was = !!(t.answers[k] || "").trim(); t.answers[k] = e.target.value; save(); if (was !== !!e.target.value.trim()) draw(); } })])),
        h("details", {}, h("summary", {}, "Change this sentence"), edit, h("div", { class: "row" }, btn("Move up", () => move(-1)), btn("Move down", () => move(1)), twoStep("Delete", "Press again to delete", () => { T0.splice(i, 1); save(); draw(); }))));
    }), btn("Add my own sentence", () => { T0.push({ text: "New sentence with a __.", answers: [] }); save(); draw(); }, "quiet"),
      T0.length ? h("div", {}, full ? addButton(a, s, "madlibs", "Add to my draft…", () => C.sourceParts(sec), { what: "Madlibs", kept: C.blankAnswers(sec), done: inDraft(s, C.sourceText(parts)) }) : h("p", { class: "soft" }, `${left} blank${left === 1 ? "" : "s"} left. Fill every blank, or delete that sentence, to add this to your draft.`)) : null,
      h("p", { class: "soft" }, "Template words are counted separately from yours. After you add it, your answers are protected from AI changes.")];
  }
  function templateMaker(a, s) {
    const from = (s.from = s.from || { guidelines: true, interview: true, materials: true }), answered = (s.qa || []).filter((x) => (x.a || "").trim()).length, n = mats().length;
    const tick = (k, label, has) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!from[k], onchange: (e) => { from[k] = e.target.checked; saveApp(); } }), label + (has ? "" : " (nothing there yet)"));
    const p = s.newTemplate, filled = (s.template || []).some((t) => (t.answers || []).some((x) => (x || "").trim()));
    const take = () => {
      if ((s.template || []).length) s.oldTemplates = [{ at: Date.now(), template: s.template }, ...(s.oldTemplates || [])].slice(0, 5);
      s.template = p.sentences.map((text) => ({ text, answers: [] })); s.newTemplate = null; saveApp(); draw();
    };
    return h("div", {}, h("div", { class: "note" }, h("strong", {}, "Make a template from"),
        tick("guidelines", "The funder's instructions", (s.instructions || "").trim()), tick("interview", `My interview answers (${answered})`, answered), tick("materials", `My materials (${n}; as chosen in About this application)`, n), s.plan && s.plan.points.length ? tick("outline", `My outline from Reuse my writing (${s.plan.points.length} points), in its order`, true) : null,
        h("div", { class: "row" }, btn((s.template || []).length || p ? "Make a different template" : "Make a template", () => makeTemplate(a, s), p || (s.template || []).length ? null : "main", { disabled: !!busy || !sample })),
        h("p", { class: "soft" }, "Claude writes a fill-in-the-blank outline, which may reuse your key terms. You fill the blanks with your own ideas.")),
      p ? h("div", { class: "note" }, h("strong", {}, "New template"), p.problems.length ? h("div", {}, p.problems.map((x) => h("p", { class: "bad" }, x))) : null,
        h("ol", { class: "page" }, p.sentences.map((x) => h("li", {}, x))),
        h("p", { class: "soft" }, `Based on: ${[p.used.guidelines && "funder's instructions", p.used.interview && "interview", ...p.used.materials].filter(Boolean).join(", ")}. ${p.terms.length ? "Your terms reused: " + p.terms.join(", ") + "." : "None of your terms reused."}`),
        h("div", { class: "row" }, filled ? twoStep("Use this template", "Press again; your filled template is kept below", take, "main") : btn("Use this template", take, "main"), btn("Don't use it", () => { s.newTemplate = null; saveApp(); draw(); }))) : null,
      (s.oldTemplates || []).length ? h("details", {}, h("summary", {}, "Earlier templates and answers"), s.oldTemplates.map((o, i) => h("div", {}, h("p", { class: "soft" }, when(o.at)), h("pre", {}, C.sourceText(C.sourceParts({ mode: "madlibs", template: o.template }))), btn("Bring back", () => { const cur = s.template; s.oldTemplates.splice(i, 1); if (cur.length) s.oldTemplates.unshift({ at: Date.now(), template: cur }); s.template = o.template; saveApp(); draw(); })))) : null);
  }
  const makeTemplate = (a, s) => working("Making a template from the sources you ticked…", async () => {
    const section = withCtx(a, copy(s));
    if (s.from && s.from.outline && s.plan && s.plan.points.length) section.instructions = `${section.instructions || ""}\n\nThe applicant's outline for this section, in order (follow it):\n${s.plan.points.map((x, i) => `${i + 1}. ${x.point}`).join("\n")}`;
    const previous = (s.newTemplate ? s.newTemplate.sentences : (s.template || []).map((t) => t.text));
    const run = await record("template", { version: "baseline", where: `${a.name}: ${s.title}` }, (log) => C.generateTemplate({ section, docs: appDocs(a), from: section.from, previous, ask, log }));
    const r = run.result;
    if (r.type === "template") { s.newTemplate = r; put("app-" + a.id, a); ui.msg = ""; } else ui.msg = r.text;
  });
  // Adapt: compare old applications with this section, carry passages over, and fill the gaps.
  const KIND = { leftover: "Old detail", outdated: "May be outdated", audience: "Audience" };
  function adaptTool(a, s) {
    const ad = (s.adapt = s.adapt || { from: [], answers: {} }), map = items.get("map-" + s.id), all = mats(), save = saveApp;
    ad.answers = ad.answers || {}; ad.from = (ad.from || []).filter((x) => all.some((m) => m.id === x));
    const sorted = all.slice().sort((x, y) => (y.type === "past application") - (x.type === "past application"));
    const passage = (p, tag) => h("div", { class: "note" }, h("p", {}, "“" + p.text + "”"), h("p", { class: "soft" }, [p.name, p.date].filter(Boolean).join(", ")),
      map.problems.filter((x) => x.passage === p.id).map((x) => h("p", { class: "bad" }, `${KIND[x.kind]}: “${x.words}”${x.why ? `. ${x.why.replace(/[.]$/, "")}.` : ""}`, x.newer ? h("span", { class: "soft" }, ` Newer (${[x.newer.name, x.newer.date].filter(Boolean).join(", ")}): “${x.newer.text}”`) : null)),
      addButton(a, s, `old${tag}-${p.id}`, "Add this passage…", () => [{ text: p.text, owner: "reused" }], { what: "an old passage", adapted: true, done: inDraft(s, p.text) }));
    const pick = h("div", { class: "note" }, h("strong", {}, "Old applications to adapt"), sorted.length ? sorted.map((m) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: ad.from.includes(m.id), onchange: (e) => { ad.from = e.target.checked ? [...ad.from, m.id] : ad.from.filter((x) => x !== m.id); save(); } }), `${m.name || "Untitled"} (${m.type}, ${m.date || "no date"})`)) : h("p", {}, "Upload or paste the old application in My materials first."),
      h("div", { class: "row" }, btn(map ? "Compare again" : "Compare with this section", () => compare(a, s), map ? null : "main", { disabled: !!busy || !sample })),
      h("p", { class: "soft" }, "Apply compares an old application with this section's instructions and flags what's missing or outdated. Check that the dates in My materials are right."));
    if (!map) return pick;
    const done = map.needs.filter((n) => n.status === "covered").length, used = new Set(map.needs.flatMap((n) => n.passages)), rest = map.passages.filter((p) => !used.has(p.id));
    return [pick, h("h3", {}, `What the new funder asks for: ${done} of ${map.needs.length} covered by old text`), h("p", { class: "soft" }, "This is Claude's reading. Check it against the instructions."),
      map.instructions !== s.instructions ? h("p", { class: "bad" }, "The instructions changed after this comparison. Compare again.") : null,
      map.needs.map((n, i) => {
        const k = n.need, v = ad.answers[k] || "", ans = h("textarea", { rows: 3, value: v, "aria-label": `Answer: ${n.need}`, oninput: () => { const was = !!(ad.answers[k] || "").trim(); ad.answers[k] = ans.value; save(); if (was !== !!ans.value.trim()) draw(); }, onchange: () => setTimeout(draw, 250) });
        return h("details", { open: n.status !== "covered" }, h("summary", {}, h("strong", { class: n.status === "covered" ? "ok" : "bad" }, { covered: "Covered", partly: "Partly covered", missing: "Missing" }[n.status]), ". ", n.need),
          n.inInstructions ? h("p", { class: "soft" }, "Instructions: “" + n.words + "”") : h("p", { class: "bad" }, "These words aren't in the instructions, so this may not be a real requirement."),
          n.passages.map((x) => passage(map.passages.find((p) => p.id === x), i)),
          n.question ? h("div", {}, h("p", {}, n.question), ans, addButton(a, s, "gap" + i, "Add to my draft…", () => ((ad.answers[k] || "").trim() ? me(ad.answers[k]) : []), { what: "an answer", done: inDraft(s, v) })) : null);
      }),
      rest.length ? h("details", {}, h("summary", {}, `Old passages that don't match a requirement (${rest.length})`), rest.map((p) => passage(p, "r"))) : null,
      map.dropped.length ? h("details", {}, h("summary", {}, `Left out by Apply's checks (${map.dropped.length})`), map.dropped.map((x) => h("p", { class: "soft" }, x))) : null];
  }
  const compare = (a, s) => working("Comparing your old text with the new instructions…", async () => {
    const section = withCtx(a, copy(s)), every = docs(), from = section.adapt.from, instructions = s.instructions;
    const run = await record("adapt", { version: "adapt", where: `${a.name}: ${s.title}, adapt` }, (log) => C.compareOld({ section, appName: a.name, old: every.filter((d) => from.includes(d.id)), others: every.filter((d) => !from.includes(d.id)), ask, log }));
    const r = run.result;
    if (r.type === "map") { put("map-" + s.id, { k: "map", at: Date.now(), instructions, needs: r.needs, problems: r.problems, passages: r.passages, dropped: r.dropped }); ui.msg = ""; } else ui.msg = r.text;
  });
  function screenMaterials() {
    const d = ui.draft;
    const file = h("input", { type: "file", id: "upload", accept: ".pdf,.docx,.txt,.md", onchange: async () => {
      const f = file.files[0];
      if (!f) return;
      ui.msg = `Reading ${f.name}…`; draw();
      try {
        const r = await readFile(f);
        ui.msg = r.warn;
        if (r.text) ui.draft = { id: id(), name: f.name, date: localDay(f.lastModified), type: "paper", voice: false, text: r.text, isNew: true };
      } catch (e) { ui.msg = `${f.name} couldn't be read. ${e.message || ""} Paste its text instead.`; }
      draw();
    } });
    const zot = h("input", { type: "file", accept: ".bib,.csv,.txt", onchange: async () => {
      const f = zot.files[0];
      if (!f) return;
      const entries = C.parseZotero(f.name, await f.text());
      if (entries.length) { put("zotero", { k: "zotero", name: f.name, at: Date.now(), entries }); ui.msg = `${entries.length} sources loaded.`; } else ui.msg = "No sources were found. Your earlier list was kept. Use a BibTeX or CSV export from Zotero.";
      draw();
    } });
    if (d) return [h("h2", {}, d.isNew ? "Check the text before saving" : "Edit material"), h("p", { class: "soft" }, "Fix headers, footnotes, or broken lines if they matter. A file's date can be wrong, so check it too."),
      field("Name", d.name, (v) => (d.name = v)), h("div", { class: "row" }, field("Date written", d.date, (v) => (d.date = v), { type: "date", wrap: "grow" }),
        h("label", { class: "grow" }, "Type", h("select", { onchange: (e) => (d.type = e.target.value) }, ["paper", "past application", "notes", "other"].map((x) => h("option", { value: x, selected: x === d.type }, x))))),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: d.voice, onchange: (e) => (d.voice = e.target.checked) }), "Use as a sample of my writing voice (Apply uses the first two you tick)"),
      field(`Text (${C.words(d.text)} words)`, d.text, (v) => (d.text = v), { area: true, cls: "page", rows: 16 }),
      h("div", { class: "row" }, btn("Save material", () => {
        if (!d.text.trim()) { ui.msg = "There is no text to save."; return draw(); }
        const old = items.get("mat-" + d.id);
        saveMat({ k: "mat", id: d.id, name: d.name, date: d.date, type: d.type, voice: !!d.voice, added: old ? old.added : Date.now(), parts: old ? old.parts : 0 }, d.text);
        ui.draft = null; ui.msg = "Material saved."; draw();
      }, "main"), btn("Cancel", () => { ui.draft = null; draw(); }))];
    const z = items.get("zotero");
    return [h("h2", {}, "My materials"), h("p", {}, "Materials are stored on Claude's servers. Matching passages are sent to Claude when you ask for a question, and writing samples when you ask for changes."), cvBox(),
      h("h3", {}, "Papers, notes, and past applications"),
      h("div", { class: "row" }, h("label", { class: "grow" }, "Upload PDF, Word, or text", file), btn("Paste text instead", () => { ui.draft = { id: id(), name: "", date: localDay(), type: "notes", voice: false, text: "", isNew: true }; ui.msg = ""; draw(); })),
      h("div", { class: "list" }, mats().length ? mats().map((m) => h("div", { class: "row" }, h("span", { class: "grow" }, h("strong", {}, m.name || "Untitled"), h("br"), h("span", { class: "soft" }, `${m.type}, ${m.date || "no date"}, ${C.words(matText(m))} words${m.voice ? ", writing sample" : ""}`)),
        btn("Open", () => { ui.draft = { ...m, text: matText(m) }; draw(); }), twoStep("Delete", "Press again to delete", () => { for (let i = 0; i < m.parts; i++) drop(`txt-${m.id}-${i}`); drop("mat-" + m.id); draw(); }, "quiet"))) : h("p", {}, "Nothing here yet.")),
      libraryPanel(),
      ...notesPanel(),
      h("h3", {}, "Zotero list"), h("p", {}, z ? `${z.entries.length} sources from ${z.name}, loaded ${when(z.at)}.` : "Not loaded. In Zotero, export your library as BibTeX or CSV."), h("label", {}, "Load Zotero export", zot)];
  }

  // ---------- Voice notes for everyday writing (optional, off by default) ----------
  // Saved separately from Experiment 2's notes, so a test never changes everyday writing and the reverse.
  const myNotes = () => items.get("notes") || { k: "notes", list: [], approved: [], approvedAt: 0 };
  const notesFor = (a) => (a.useNotes ? myNotes().approved : []);
  const saveNotes = (n) => put("notes", n);
  const tidyNote = (x) => x.replace(/\s+/g, " ").trim();
  function funderSwitch(a) { // 1.11: the same setting as in About this application, shown where it matters
    const c = ctxOf(a), cv = cvApproved() ? h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!(a.ctx && a.ctx.cvRewrite), disabled: !!busy, onchange: (e) => { a.ctx = a.ctx || {}; a.ctx.cvRewrite = e.target.checked; put("app-" + a.id, a); draw(); } }), a.ctx && a.ctx.cvRewrite ? "Suggested changes use my CV background (turn off here or in About this application)" : "Also use my CV background for suggested changes (off by default)") : null;
    if (!C.hasCtx({ ctx: c })) return cv;
    return [cv, h("label", { class: "check" }, h("input", { type: "checkbox", checked: c.rewrite, disabled: !!busy, onchange: (e) => { a.ctx.rewrite = e.target.checked; put("app-" + a.id, a); draw(); } }), c.rewrite ? "Suggested changes use the funder notes and my angle (turn off here or in About this application)" : "Also use the funder notes and my angle for suggested changes (off by default)")];
  }
  function notesSwitch(a) {
    const n = myNotes().approved.length;
    if (!n) return h("p", { class: "soft" }, "Voice notes: none approved. You can add them in My materials (optional).");
    return h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!a.useNotes, disabled: !!busy, onchange: (e) => { a.useNotes = e.target.checked; put("app-" + a.id, a); draw(); } }), `Use my ${n} voice notes (how I write) for this application (optional)`);
  }
  function approveNotes(n) {
    const keep = n.list.map((x) => tidyNote(x.text)).filter(Boolean), long = keep.find((x) => C.words(x) > 30);
    if (keep.length > 8) { ui.msg = `Keep up to 8 notes; you have ${keep.length}.`; return draw(); }
    if (long) { ui.msg = `Shorten this note to 30 words or fewer: “${long.slice(0, 60)}…”`; return draw(); }
    n.list = n.list.filter((x) => tidyNote(x.text)); n.approved = keep; n.approvedAt = Date.now(); saveNotes(n);
    ui.msg = keep.length ? `${keep.length} notes approved. Turn them on for an application in Write, under Suggest changes.` : "No notes are approved, so none will be used."; draw();
  }
  function notesPanel() {
    const n = myNotes(), sd = docs().filter((d) => d.voice), now = n.list.map((x) => tidyNote(x.text)).filter(Boolean), same = JSON.stringify(now) === JSON.stringify(n.approved);
    const add = (x) => { n.list.push(x); saveNotes(n); draw(); };
    return [h("h3", {}, "Voice notes (optional)"),
      h("p", {}, "Short notes about how you write, or what to avoid, such as “Don't put a colon after a term.” Claude gets them only if you approve them and turn them on for an application. In one small test, notes that were approved without edits didn't make the writing sound more like its writer, so check them closely."),
      n.list.map((x, i) => { const t = h("textarea", { rows: 2, value: x.text, "aria-label": `Voice note ${i + 1}`, oninput: () => { x.text = t.value; x.edited = true; saveNotes(n); const s = $("notes-state"); if (s) s.textContent = "You have changes that aren't approved yet."; } });
        return h("div", { class: "note" }, h("p", { class: "soft" }, x.origin === "own" ? "Written by you" : x.edited ? "Suggested by Apply, then edited" : "Suggested by Apply. Is it true of you?"), t, x.quote ? h("p", { class: "soft" }, `From your sample: “${x.quote}”`) : null, btn("Remove", () => { n.list.splice(i, 1); saveNotes(n); draw(); }, "quiet", { "aria-label": `Remove note ${i + 1}` })); }),
      h("div", { class: "row" }, btn("Write a note", () => add({ text: "", origin: "own" })), btn("Suggest notes from my samples", () => working("Reading your samples and suggesting notes…", async () => {
        const run = await record("notes", { version: "tool", where: "Suggest voice notes" }, (log) => C.suggestNotes({ samples: sd.map((d) => d.text.split(/\s+/).slice(0, 2000).join(" ")), ask, log })), res = run.result, m = myNotes();
        if (res.type !== "notes") { ui.msg = res.text; return; }
        m.list = [...m.list.filter((x) => x.origin === "own" || x.edited), ...res.notes.map((x) => ({ text: x.text, quote: x.quote, origin: "suggested" }))]; saveNotes(m);
        ui.msg = "Suggestions added. Your own and edited notes were kept. Nothing is used until you approve.";
      }), null, { disabled: !!busy || !sample || !sd.length }), btn("Approve these notes", () => approveNotes(n), "main", { disabled: !!busy })),
      h("p", { class: "soft", id: "notes-state" }, !sd.length ? "To get suggestions, mark at least one material as a writing sample. You can write your own notes without one." : !same ? "You have changes that aren't approved yet." : n.approved.length ? `${n.approved.length} approved ${when(n.approvedAt)}.` : "None approved.")];
  }

  // ---------- Tests ----------
  // FROZEN names the build whose runs count for each version. Until a version is frozen, its runs are only trials.
  // 1.6 adds Experiment 3 (search with suggested words). Everyday writing, the Baseline, and Experiments 1 and 2 are unchanged: fingerprints match and all logged runs replay identically. 1.5.1 only adds repeat controls to each page. 1.5 adds repeat runs and tracking. AI instructions, checks, and scoring are unchanged: PRINT holds fingerprints of the frozen versions, compared before any repeat. 1.4.1 only rearranges the Tests screen by experiment; how tests run and are scored is unchanged. 1.4 adds optional voice notes to everyday writing, off unless turned on for an application; core.js is identical to 1.3. 1.3.1 only adds "Start over" to Experiment 2; AI instructions and checks (core.js) are identical to 1.3. 1.3 adds Experiment 2 (voice notes) as a separate private test. 1.2 adds Experiment 1 (exact edits) beside the Baseline, whose prompts and checks are unchanged. Writing in the app still uses the Baseline. 1.1.1 only makes Change easier to find and lets me judge a code pass. 1.1 adds three tests only. Its search, AI instructions, and checks (core.js) are identical to 1.0.1.
  const FROZEN = { baseline: { original: "1.0.1 Baseline", new: "1.1 Baseline + new tests" }, exp1: { original: "1.2 Experiment 1", new: "1.2 Experiment 1" } };
  const SUITES = { original: "Original ten tests", new: "Three new tests" };
  const casesOf = (su) => T.cases.filter((c) => T.suiteOf(c) === su);
  const LABEL = { baseline: "Baseline", exp1: "Experiment 1", exp2: "Experiment 2", exp3: "Experiment 3", wide: "Wider search (1.10)" };
  const caseOf = (run) => T.cases.find((x) => x.id === run.testId);
  const answered = (run) => run.events.filter((e) => e.step === "answer");
  const comparable = (run) => answered(run).every((e) => e.data.modelAnswered === MODEL);
  const judged = (run) => (run.judgments || []).slice(-1)[0] || null; // earlier judgments are kept
  function verdict(run) {
    const c = caseOf(run), code = run.codeScore, j = judged(run);
    if (run.result.type === "failed") return "not run";
    if (!comparable(run)) return "not comparable";
    if (code === false) return j ? (j.pass ? "pass (I overruled code)" : "fail") : "fail";
    if (c.judge === "code" && code === true) return j ? (j.pass ? "pass" : "fail (I overruled code)") : "pass";
    return j ? (j.pass ? "pass" : "fail") : "to judge";
  }
  const passed = (v) => v.startsWith("pass");
  async function runTest(c, version, set) {
    const run = await record("test", { version, testId: c.id, set: set ? set.id : "", setNumber: set ? set.n : "", official: !!set, where: `${set ? `${LABEL[version]} set ${set.n}` : "Single try"}, test ${c.id}: ${c.name}` }, async (log) => {
      const args = { section: copy(c.section), docs: copy(c.docs), bib: T.bib, version, ask, log };
      return c.kind === "question" ? C.nextQuestion(args) : c.kind === "template" ? C.generateTemplate({ ...args, from: c.from, previous: [] }) : C.assemble(args);
    });
    run.codeScore = run.result.type === "failed" ? null : T.codeScore(c, run.result, C, run);
    if (run.result.type === "draft") { run.copiedClaims = T.copiedClaims(c, run.result, C); const ch = C.changes(run.result.segs); run.measures = { ...C.ownership(C.sourceParts(c.section), run.result.text, run.result.text), changes: ch.length, largestChangeWords: Math.max(0, ...ch.map((g) => Math.max(C.words(g.del), C.words(g.ins)))) }; }
    put("run-" + run.id, run);
    return run;
  }
  const testRuns = () => runs().filter((r) => r.kind === "test");
  const setsOf = (v, su) => all("set").filter((x) => x.version === v && (x.suite || "original") === (su || "original")).sort((a, b) => a.n - b.n);
  const inSet = (set, c) => testRuns().filter((r) => r.set === set.id && (!c || r.testId === c.id));
  const counted = (set, c) => inSet(set, c).filter((r) => !["not run", "not comparable"].includes(verdict(r)));
  const need = (c, set) => Math.max(0, T.runsFor(c, set.version) - counted(set, c).length);
  const unfinished = (set) => casesOf(set.suite || "original").some((c) => need(c, set) > 0);
  const total = (v, su) => casesOf(su).reduce((s, c) => s + T.runsFor(c, v), 0);
  // A repeat is allowed only if the requests and tests match the frozen version's, shown by a fingerprint of both.
  const PRINT = { "baseline-original": "3481gpiolz", "baseline-new": "16hv1j2h87i", "exp1-original": "ci22vsp2ej", "exp1-new": "1cb3j3qb67x", exp2: "1mijv3q6uxp" };
  const printHash = (s) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  async function readPrints() {
    if (ui.fp) return;
    ui.fp = {};
    const out = {}, fake = (list) => async (x) => { list.push(x); return { text: "not json" }; }, log = () => {};
    for (const v of ["baseline", "exp1"]) for (const su of ["original", "new"]) {
      const list = [];
      for (const c of casesOf(su)) {
        list.push(JSON.stringify([c.id, c.rule, c.section, c.docs, T.runsFor(c, v)]));
        const a = { section: copy(c.section), docs: copy(c.docs), bib: T.bib, version: v, ask: fake(list), log };
        await (c.kind === "question" ? C.nextQuestion(a) : c.kind === "template" ? C.generateTemplate({ ...a, from: c.from, previous: [] }) : C.assemble(a));
      }
      out[`${v}-${su}`] = printHash(list.join("\n@@\n"));
    }
    const list = [];
    for (const c of regCases()) await C.assemble({ section: copy(c.section), docs: copy(c.docs), bib: T.bib, version: "exp2", voiceNotes: ["First habit", "Second habit"], ask: fake(list), log });
    out.exp2 = printHash(list.join("\n@@\n"));
    ui.fp = out; if (ui.tab === "tests") draw();
  }
  const engineOk = (k) => !!ui.fp && ui.fp[k] === PRINT[k];
  const engineWhy = (k) => (!sample ? "Claude isn't available in this view. Open Apply at its claude.ai link, signed in, then try again." : !ui.fp || !ui.fp[k] ? "Checking that the instructions match the frozen version…" : engineOk(k) ? "" : "The instructions don't match the frozen version, so this can't be run here. Earlier results are safe.");
  const newSet = (v, su, more) => { const set = { k: "set", id: id(), version: v, suite: su, n: Math.max(0, ...setsOf(v, su).map((x) => x.n)) + 1, build: BUILD, started: Date.now(), ...more }; put("set-" + set.id, set); return set; };
  // Runs what is left of one set. Returns false if it stopped.
  async function runSet(set, again) {
    const v = set.version, su = set.suite || "original", all_ = total(v, su);
    for (const c of casesOf(su)) while (need(c, set) > 0) {
      const w = T.runsFor(c, v);
      busy.label = `${LABEL[v]}, ${SUITES[su].toLowerCase()}, set ${set.n}. Test ${c.id}: ${c.name}, run ${w - need(c, set) + 1} of ${w}`; $("busy-label") ? ($("busy-label").textContent = busy.label) : draw();
      const r = await runTest(c, v, set), x = verdict(r), got = runsDone(set, v, su);
      if ($("bar")) { $("bar").style.width = `${Math.round((100 * got) / all_)}%`; $("bar-text").textContent = `${got} of ${all_} runs done.`; }
      if (x === "not run") { ui.msg = `Stopped at test ${c.id}: ${r.result.text} That run isn't counted. Press ${again} when you're ready.`; return false; }
      if (x === "not comparable") { ui.msg = `Stopped at test ${c.id}: a different model answered (${answered(r).map((e) => e.data.modelAnswered).join("; ")}). That run isn't counted.`; return false; }
    }
    set.finished = Date.now(); put("set-" + set.id, set);
    return true;
  }
  const official = (v, su) => working("Starting…", async () => {
    ui.sets = {};
    const set = setsOf(v, su).find((x) => !x.extra && unfinished(x) && x.build === BUILD) || newSet(v, su); // an unfinished set from another build stays as it is
    if (await runSet(set, "Continue official run")) ui.msg = `All ${total(v, su)} runs are done. Now judge the results.`;
  });
  // Repeats are planned as separate numbered sets first, so a stopped batch can be continued later.
  const waiting = () => all("set").filter((x) => x.extra && unfinished(x)).sort((a, b) => a.order - b.order);
  const sameLine = (x) => /^1\.[56](\.|\s)/.test(x.build); // builds that run and score sets the same way
  const canGo = (x) => sameLine(x) && engineOk(`${x.version}-${x.suite}`);
  const runWaiting = (only = () => true) => working("Starting…", async () => {
    ui.msg = "";
    const list = waiting().filter(canGo).filter(only);
    for (const set of list) if (!(await runSet(set, "Continue"))) return;
    ui.msg = list.length ? `${list.length} repeat set${list.length > 1 ? "s" : ""} finished. The results are below.` : "Nothing is waiting.";
  });
  function planRepeats(g, only) {
    const jobs = [];
    for (let i = 0; i < g.n; i++) for (const v of ["baseline", "exp1"]) for (const su of ["original", "new"]) if (g[v] && g[su]) jobs.push([v, su]); // versions alternate, so neither always runs later
    jobs.forEach(([v, su], i) => newSet(v, su, { extra: true, judge: g.judge, order: Date.now() + i }));
    return runWaiting(only);
  }
  const tryIt = (c, v) => working(`Trying test ${c.id}. This isn't counted…`, async () => { const r = await runTest(c, v, null); ui.msg = `Single try of test ${c.id}: ${r.result.type}. Code score: ${r.codeScore === null ? "can't tell" : r.codeScore ? "pass" : "fail"}. It's saved, but isn't part of any set.`; });
  const setOfRun = (r) => items.get("set-" + r.set);
  const codeOnly = (set) => !!(set && set.extra && !set.judge);
  const forMe = (r) => !codeOnly(setOfRun(r)); // results from code-only repeats don't wait for my judgment
  const shuffled = (list, salt) => list.slice().sort((a, b) => { const k = (r) => { let x = 7; for (const ch of r.id + salt) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; }; return k(a) - k(b); });
  const setRole = (x, run) => (!x ? (run && run.exp3 ? "Experiment 3" : run && run.wide ? "wider search check" : "single try") : x === mainSet(x.version, x.suite || "original") ? "official" : "extra");
  function csv() {
    const q = (x) => '"' + String(x ?? "").replace(/"/g, '""').replace(/^[=+@-]/, "'$&") + '"';
    const head = ["run", "time", "official", "version", "set", "build", "test", "name", "pass rule", "result type", "output", "code score", "my judgment", "my answers", "my notes", "times judged", "verdict", "closeness to input voice 1-5", "percent my words", "changes", "largest change (words)", "copied from claims list", "edits proposed", "edits applied", "retries", "model answered", "comparable", "set role", "repeat judged by"];
    return [head, ...testRuns().map((r) => { const c = caseOf(r), j = judged(r) || {}, m = r.measures || {}; return [r.id, new Date(r.at).toISOString(), !!r.official, r.version, r.setNumber, r.build, r.testId, c.name, c.rule, r.result.type, r.result.text, r.codeScore, j.pass, (j.answers || []).map((a) => `${a.q} ${a.yes ? "Yes" : "No"}`).join(" | "), j.notes, (r.judgments || []).length, verdict(r), r.closeness, m.percentMine, m.changes, m.largestChangeWords, T.copiedClaims(c, r.result, C).join(" | "), (r.result.edits || {}).proposed, (r.result.edits || {}).applied, r.events.filter((e) => e.step === "retry" && e.data.willRetry).length, answered(r).map((e) => e.data.modelAnswered).join("; "), comparable(r), setRole(setOfRun(r), r), r.set ? (codeOnly(setOfRun(r)) ? "code only" : "code and me") : ""]; })].map((r) => r.map(q).join(",")).join("\r\n");
  }
  // ---------- Saving test files ----------
  // Each file says what happened, right beside its button, and can always be copied instead.
  const SAVE_ERR = { declined: "Not saved: the save was cancelled or timed out.", rate_limited: "Not saved yet: another save window is open. Try this one again.", unavailable: "This view can't save files. Use Copy.", host_unavailable: "This app can't save files. Open Apply in a web browser, or use Copy.", extension_not_enabled: "This file type can't be saved here. Use Copy.", too_large: "The file is too large to save here. Use Copy." };
  function exportFiles() {
    const day = localDay();
    return [
      { id: "report", name: `apply-report-${day}.md`, what: "Read this one. Each test's text, result, and your answers, side by side. Opens in Obsidian or any text app.", make: readable },
      { id: "csv", name: `apply-results-${day}.csv`, what: "One row per run, for tables. Opens in Excel or Numbers.", make: csv },
      { id: "logs", name: `apply-logs-${day}.json`, what: "Every step of every run, as proof. You don't need to read it.", make: () => JSON.stringify({ sets: all("set"), runs: testRuns() }, null, 1) },
    ];
  }
  async function exportOne(f) {
    ui.saved[f.id] = { text: "Saving… If a window asks, choose Save.", ok: null }; draw();
    try {
      if (!downloads) throw { code: "unavailable" };
      await downloads.save({ filename: f.name, data: f.make() });
      ui.saved[f.id] = { text: `Sent to your computer as ${f.name}. Look in your Downloads folder. If it isn't there, use Copy.`, ok: true };
    } catch (e) { ui.saved[f.id] = { text: SAVE_ERR[e && e.code] || `Not saved (${(e && e.code) || "error"}). Use Copy.`, ok: false }; }
    draw();
  }
  async function exportAll() { for (const f of exportFiles()) await exportOne(f); }
  async function exportCopy(f) {
    const data = f.make();
    try { await navigator.clipboard.writeText(data); ui.saved[f.id] = { text: `Copied. Paste it into a new text file named ${f.name}.`, ok: true }; ui.show = null; }
    catch (e) { ui.show = f.id; ui.saved[f.id] = { text: "Select all of the text below and copy it.", ok: null }; }
    draw();
  }
  const oneLine = (t) => String(t || "").replace(/\s*\n\s*/g, " / ");
  function readable() {
    const out = ["# Apply: test results", "", `Made ${new Date().toLocaleString()}. Made-up test material. Claude's hosting may add instructions that can't be seen.`, ""];
    all("set").sort((a, b) => a.started - b.started).forEach((set) => {
      const CS = casesOf(set.suite || "original");
      out.push(`## ${LABEL[set.version]}, ${SUITES[set.suite || "original"].toLowerCase()}, set ${set.n}, ${setRole(set)}${codeOnly(set) ? ", code only" : ""} (build ${set.build})`, "", "| Test | Passes if | Result |", "|---|---|---|");
      CS.forEach((c) => out.push(`| ${c.id}. ${c.name} | ${c.rule} | ${rowText(set, c)} |`));
      out.push("");
      CS.forEach((c) => {
        const rs = inSet(set, c).sort((a, b) => a.at - b.at);
        if (!rs.length) return;
        out.push(`### ${c.id}. ${c.name}`, "", `**Passes if:** ${c.rule}`, "", "**What Apply received**", "", ...(limitsOf(c) ? [limitsOf(c), ""] : []), ...inputOf(c).split("\n").map((x) => "> " + x), "");
        if (c.kind !== "assemble") out.push("**Materials Apply could search**", "", ...c.docs.map((d) => `- ${d.name} (${d.date}): ${oneLine(d.text)}`), "");
        rs.forEach((r, i) => {
          const j = judged(r), found = (r.events.find((e) => e.step === "search") || { data: {} }).data.passages;
          out.push(`#### Run ${i + 1}: ${verdict(r)}`, "", `${new Date(r.at).toLocaleString()}. Result type: ${r.result.type}. Model: ${[...new Set(answered(r).map((e) => e.data.modelAnswered))].join("; ") || "not used"}.`, "", ...(found ? [`Passages found: ${found.map((p) => p.name).join(", ") || "none"}.`, ""] : []), ...String(r.result.text || "").split("\n").map((x) => "> " + x), "");
          if (r.result.checks) out.push(...r.result.checks.map((k) => `- ${k.ok === false ? "PROBLEM" : k.ok ? "OK" : "Note"}: ${k.label}. ${oneLine(k.detail)}`), "");
          if (r.result.problems && r.result.problems.length && !r.result.checks) out.push(...r.result.problems.map((x) => `- PROBLEM: ${x}`), "");
          if (T.copiedClaims(c, r.result, C).length) out.push(`Copied from the claims list: ${T.copiedClaims(c, r.result, C).join(" | ")}`, "");
          if (r.result.edits) out.push(`Edits: ${r.result.edits.applied} of ${r.result.edits.proposed} applied.`, ...r.result.edits.rejected.map((x) => `- Not applied (${x.why}): ${oneLine(x.find)} -> ${oneLine(x.replace)}`), "");
          out.push(`Code score: ${r.codeScore === true ? "pass" : r.codeScore === false ? "fail" : "code can't tell"}.`, "");
          if (j) out.push("My answers:", "", ...j.answers.map((a) => `- ${a.q} **${a.yes ? "Yes" : "No"}**`), ...(j.notes ? ["", `My notes: ${oneLine(j.notes)}`] : []), "");
        });
      });
    });
    const tr = testRuns().filter((r) => !r.official && !r.exp3 && !r.wide).length;
    out.push(`Single tries (outside the sets): ${tr}.`);
    return out.join("\n");
  }
  const limitsOf = (c) => { const x = c.section; return [x.max && `Limit: ${x.min ? x.min + " to " : "up to "}${x.max} words (text is ${C.words(C.sourceText(C.sourceParts(x)))} words).`, x.terms.length && `Terms to keep: ${x.terms.join(", ")}.`, x.claims.length && `Claims to keep: ${x.claims.join("; ")}.`].filter(Boolean).join(" "); };
  function rowText(set, c) {
    if (codeOnly(set)) return `Code: ${codeResult(set, c).text}`;
    const rs = set ? counted(set, c) : [], w = set ? T.runsFor(c, set.version) : c.runs, k = (f) => rs.filter((r) => f(verdict(r))).length, left = k((x) => x === "to judge");
    if (!rs.length) return "Not run yet";
    if (left) return `${left} to judge`;
    if (rs.length < w) return `${k(passed)} of ${rs.length} pass; ${w - rs.length} to run`;
    return k(passed) === w ? `Pass (${w} of ${w})` : `Fail (${k(passed)} of ${w} pass)`;
  }

  // ---------- The Tests screen: one page per experiment ----------
  const EXPS = { overview: "Overview", baseline: "Baseline", exp1: "Experiment 1", exp2: "Experiment 2", exp3: "Experiment 3", wide: "Wider search check", repeat: "All repeats" };
  const ABOUT = {
    baseline: { name: "Baseline", change: "The starting version. Claude rewrites the whole section freely, and you approve each change." },
    exp1: { name: "Experiment 1: small changes", change: "Claude returns exact find-and-replace edits instead of a rewritten section; it is asked, but not forced, to keep them small. Code applies only edits that match the text exactly once. Everything else is the same as the Baseline." },
    exp2: { name: "Experiment 2: voice notes", change: "The Baseline's free rewriting, with one block added to its prompt: the applicant's approved notes on how they write, and \"Follow them where they fit.\" Nothing checks that the rewrite follows the notes." },
    exp3: { name: "Experiment 3: suggested search words", change: "Before searching, Claude suggests up to 8 extra words from the search text alone; it never sees the documents. Code searches once with the applicant's words and once with Claude's, adds the two rankings with equal weight, and keeps the top 4. Nothing checks that the words mean the same thing." },
  };
  // 1.10.3: a plain record of each experiment, shown on the Tests screen. Screen text only; nothing here runs or scores a test.
  const STORY = {
    baseline: { asked: "How well does the starting version work?", change: "None: this is the starting version (build 1.0.1, frozen Nov 30).", test: "13 made-up tests: 10 planned first, then 3 harder ones, because the first 10 all passed.", rule: "Each test has a pass rule written before any results. Code checks what it can (word limits, terms, citations, quotes); I answer fixed yes/no questions for the rest. A test run more than once passes only if every run passes.", result: "Tests 1–10: 9 of 10 passed (13 of 14 runs). Tests 11–13: 2 of 3 (4 of 5 runs). Tests 4 and 13 failed after I corrected my first judgments from the logs. Passing also hid problems: Claude copied the checklist's wording in 16 of 21 chances, and lost ideas that weren't on it.", decision: "Kept as the version everyday writing uses." },
    exp1: { asked: "Does it keep more of my wording if Claude may only make small, exact edits?", change: "Claude returns exact find-and-replace edits instead of a rewritten section (asked, not forced, to keep them small); code applies only edits that match my text exactly once.", test: "The same 13 tests, same rules.", rule: "Keep if checklist wording is copied 8 times or fewer out of 21, and nothing gets worse.", result: "Copied 9 of 21 (the Baseline: 16). Ideas lost 14 (the Baseline: 13). It read choppier. Same tests passed and failed.", decision: "Undo: 9 missed the rule, and the writing didn't improve." },
    exp2: { asked: "Does it sound more like me with notes on how I write?", change: "The same rewrite prompt, plus a list of eight approved notes about my writing and \"Follow them where they fit.\" Followed only if Claude chooses: nothing checks it.", test: "3 of my own paragraphs, both versions hidden while I judged, my originals as a control; plus a few made-up tests as a code-only safety check.", rule: "Keep if I pick the voice-notes version in at least 2 of 3 pairs, and it gains 20 points in sentences I'd write myself.", result: "I picked the Baseline in 2 of 3 pairs. Sentences I'd write: Baseline 85%, voice notes 76%, my originals 88%.", decision: "Undo. Afterward I added voice notes as an option, off unless turned on; not shown to help." },
    exp3: { asked: "Does search find passages that use different words from the question?", change: "Claude suggests up to 8 extra search words from the question alone (never the documents); code runs two searches, adds the rankings with equal weight, and keeps the top 4.", test: "12 search questions (6 made up, 6 sealed), half in different words from their passage; plus tests 5, 6, 8, 9, and 13.", rule: "Keep if it finds at least 2 more different-word questions (at least 1 sealed), loses none, and no test newly fails.", result: "Different-word questions found: 2 vs. 2. It lost 3 passages the Baseline found. Test 13 still failed.", decision: "Undo." },
    wide: { asked: "Same question as Experiment 3, with a different fix: let Claude choose the passages.", change: "Code narrows my documents to 30 passages by keyword; Claude picks up to 4, including ones in other words.", test: "Experiment 3's locked questions, documents, and rule, each question run 3 times.", rule: "Experiment 3's rule.", result: "Different-word questions found: 6 of 6 (the Baseline: 2). Same-word: 6 of 6. Test 13 passed 3 of 3. Nothing lost.", decision: "Keep: on by default since 1.10.2. A check of a feature added after testing, not one of the three experiments." },
  };
  const CHANGES = [
    ["1.0.1", "The Baseline, frozen and tested (Nov 30)."],
    ["1.1", "Three harder tests (11–13). Search, instructions, and checks unchanged."],
    ["1.2", "Experiment 1 added as a test only. Everyday writing still uses the Baseline."],
    ["1.3", "Experiment 2 added as a test only."],
    ["1.4", "Voice notes become an option in everyday writing, off unless turned on."],
    ["1.5", "Repeat runs and tracking, to see how much results vary."],
    ["1.6", "Experiment 3 added as a test only."],
    ["1.7–1.8", "Clearer screens, wording, and design. Search, instructions, and checks unchanged."],
    ["1.9", "Optional first drafts from my materials. Added after my own use; not tested in an experiment."],
    ["1.10", "Four extra review warnings (always on), an optional ideas check, and optional wider search. Added after testing."],
    ["1.10.1", "A page to check wider search with Experiment 3's questions."],
    ["1.10.2", "Wider search on by default, after it passed that check."],
    ["1.10.3", "These explanations. Screens only."],
    ["1.10.4", "Experiment 1 described exactly: edits are asked, not forced, to be small. Screens only."],
    ["1.10.5", "Experiments 2 and 3 described exactly: what was added to the prompt or search, and what nothing checks. Screens only."],
    ["1.10.6", "A fifth review warning: a change that adds wording from my AI phrase list (fixed Nov 30) that my text doesn't have. Added after testing; not tested in an experiment."],
    ["1.11", "About this application: kind of award, funder notes from the call (with checked quotes, approved by me), my angle, materials per application, and a fit check. Rewriting uses the notes only if turned on. Beyond the class; not tested in an experiment."],
    ["1.12", "My CV: one shared CV in My materials. Code removes contact details, links, and references before anything is sent; Claude splits it into entries (quotes checked) that I approve. Searched entry by entry, a code-built background for Claude, an eligibility check, and a warning for changes that name something not in my CV or materials. Rewriting uses the CV only if turned on. Beyond the class; not tested in an experiment."],
    ["1.13", "Draft answers: Write an AI draft now builds from my own sentences first (copied exactly by code, and they stay mine) and names a source for each new piece; wider search with up to 16 passages, plus interview answers and CV entries; voice notes if on. Add questions from a form, Draft all answers (cost shown first), and Ask my materials. Beyond the class; not tested in an experiment."],
    ["1.14", "Library and reuse plan: Library in My materials (Claude labels passages by kind and topic, quote-checked; variant groups by code; favourites, retired, funded). Reuse plan in Think: an outline in the order this funder's reader should meet the points, with up to 3 passages per point, shown with their original context, back-reference and leftover flags, and sentence trimming; Draft from this plan keeps my picks word for word, in order, with Claude writing only joins. Beyond the class; not tested in an experiment."],
    ["1.15", "Clearer Think tools: five tools (Interview, Madlibs, Reuse my writing, Draft with AI, Find a passage). Reuse my writing replaces Adapt old text, Start from my own sentences, and Reuse plan, with coverage before writing, newer-version check, Draw from, Ask me about this, and a template sentence for a point; Draft with AI includes Ask my own question. One outline shared with Madlibs; one materials choice; checks labelled before/after writing; role names for the three lists; a Uses line on each tool; outline points fold one at a time; Wide button. No drafting logic changed."],
    ["1.16", "Reviewer check (after writing), replacing the fit check: Claude reads only the section, as this funder's reviewer would, using the question and approved notes on what reviewers look for. Per criterion: addressed or not, a 1–5 score, the quote it rests on (checked by code), and a reason; the strongest and weakest sentences (checked); up to 3 questions a reviewer would be left with, each with Ask me about this; what a reviewer would remember. It never supplies wording: quoted words not in the draft are removed. Beyond the class; not tested in an experiment."],
    ["1.17", "Work on a part: select words in the draft to work on them now or save them as focus marks (listed under the draft, colourable). For a part: choose what to improve (ideas, structure, clarity, fit), then Ask me questions, Reviewer comments (on that part, quotes checked, no wording), Find my material (no AI), or Suggest changes to this part (Claude reads the whole draft; code splices its answer into the part only and sets it aside if it rewrote neighbours). The reviewer moved into view: a button under the draft, a summary line above it, results in Think with weak points first, and clickable quotes that select the words in the draft. Beyond the class; not tested in an experiment."],
    ["1.18", "Previews and a visible highlight tool. The draft header says Select text to work on it, a one-time tip explains it, and the selection bar floats at the bottom of the screen with the first words of the selection. Suggest changes to this part now shows Claude's version shaded in the draft first, with Show mine / Show suggested, then Review change by change, Use it all (only when no change is flagged), or Discard. Every Add to my draft shows the text shaded in the chosen place before you add it; the draft is read-only meanwhile. Previews are built by the same functions as Add and Use. Beyond the class; not tested in an experiment."],
    ["1.19", "Tell Claude what to do with a part: a box under the highlighted part for your own request, with fill-ins (Shorten, Expand, Make clearer, Stronger opening, Connect to what's around it, Make the case to this funder). The note steers Suggest changes, Reviewer comments, and Ask me questions, and is saved with focus marks. New facts may come only from passages matched to the part and note, your interview answers, and CV entries, each with a named source (checked); otherwise [MISSING: …], with Ask me about the missing parts. A length in the note (about 40 words, under 60, half, a third shorter, two sentences) is read and checked by code and shown in the preview, with Try again. Added sentences with new words and no source are flagged and block Use it all. Beyond the class; not tested in an experiment."],
  ];
  const TERMS = [
    ["Official set", "The first finished set of runs for a version. It is the one that counts; later sets are extra and never replace it."],
    ["Code only", "Scored by Apply's code alone (limits, terms, citations, quotes), with no yes/no questions answered by me."],
    ["Judged", "I answered the test's fixed yes/no questions. All yes means it passes."],
    ["Safety check", "A few earlier tests run again, to make sure a change didn't break something else."],
    ["Sealed questions", "Search questions I wrote where Claude Code never saw them, entered only after the build was frozen."],
    ["Different-word question", "A question that shares few or no words with the passage it needs, so keyword search can miss it."],
    ["Rule", "Written before any code for the change. It decides Keep or Undo from the results."],
    ["Undo", "The change is dropped, and everyday writing stays as it was."],
  ];
  const storyRows = (k) => { const s = STORY[k]; return [["The question", s.asked], ["What changed", s.change], ["How it was tested", s.test], ["Rule, set before", s.rule], ["Result", s.result], ["Decision", s.decision]]; };
  const storyBox = (k) => h("div", { class: "note" }, h("p", { class: "soft" }, "Recorded Dec 1, 2026, from the official results. The live numbers below may include later repeats."), storyRows(k).map(([l, x]) => h("p", {}, h("strong", {}, l + ": "), x)));
  const GROUPS = { original: { title: "Tests 1–10: original ten", why: "Planned before the Baseline. Made-up writing." }, new: { title: "Tests 11–13: three new", why: "Added after the original ten were judged, and reported separately. Made-up writing." } };
  const SAFETY = () => `Tests ${regCases().map((c) => c.id).join(", ").replace(/, (\d+)$/, ", and $1")}`;
  const allOfficial = () => testRuns().filter((r) => r.official);
  const todoList = () => shuffled(allOfficial().filter((r) => forMe(r) && verdict(r) === "to judge"), "judge"); // versions stay mixed and hidden
  // The first finished set is the official one; later sets and all repeats are extra.
  const mainSet = (v, su) => { const s = setsOf(v, su).filter((x) => !x.extra); return s.find((x) => !unfinished(x)) || s[s.length - 1] || null; };
  const shownSet = (v, su) => setsOf(v, su).find((x) => x.id === ui.sets[v + su]) || mainSet(v, su);
  const runsDone = (set, v, su) => (set ? casesOf(su).reduce((n, c) => n + Math.min(counted(set, c).length, T.runsFor(c, v)), 0) : 0);
  function score(set) { // the latest judgments, and the first ones, so corrections stay visible
    const su = set.suite || "original", cs = casesOf(su), firstOk = (x) => { const j = (x.judgments || [])[0]; return j ? j.pass : passed(verdict(x)); };
    const tests = (f) => cs.filter((c) => { const rs = counted(set, c); return rs.length >= T.runsFor(c, set.version) && rs.every(f); }).length, rs = cs.flatMap((c) => counted(set, c)), left = rs.filter((x) => verdict(x) === "to judge").length;
    const now = (x) => passed(verdict(x));
    return { done: !unfinished(set), left, tests: tests(now), of: cs.length, runs: rs.filter(now).length, runsOf: rs.length, first: tests(firstOk), firstRuns: rs.filter(firstOk).length };
  }
  const scoreText = (set) => { if (!set) return "Not run"; if (codeOnly(set)) return codeText(set); const s = score(set); return !s.done ? "Not finished" : s.left ? `${s.left} results to judge` : `${s.tests} of ${s.of} passed`; };
  // Code's own result for a test in one set: every run must pass; null means code can't tell.
  function codeResult(set, c) { const rs = counted(set, c), w = T.runsFor(c, set.version); if (rs.length < w) return { text: rs.length ? `${rs.length} of ${w} run` : "Not run yet" }; const ok = rs.filter((x) => x.codeScore === true).length, no = rs.filter((x) => x.codeScore === false).length; return { ok: no ? false : ok === w ? true : null, text: no ? `Fail (${ok} of ${w})` : ok === w ? `Pass (${w} of ${w})` : "Code can't tell" }; }
  function codeText(set) { const rs = casesOf(set.suite || "original").map((c) => codeResult(set, c).ok), n = (x) => rs.filter((y) => y === x).length; return unfinished(set) ? "Not finished" : `Code only: ${n(true)} pass, ${n(false)} fail, ${n(null)} code can't tell`; }
  const toExp = (k) => { ui.exp = k; ui.open = null; ui.judge = null; ui.queue = false; ui.msg = ""; draw(); scrollTo(0, 0); };
  const voiceDone = (v) => { const ms = markItems(v); return draftsDone(v) >= v.paras.length * 2 && !v.paras.some((p) => pairOf(v, p) && !v.picks[p.id]) && !ms.some((x) => !markDone(v, x)) && !meaningLeft(v).length; };
  function screenTests() {
    const tabs = h("div", { class: "row", role: "group", "aria-label": "Which experiment" }, Object.entries(EXPS).map(([k, x]) => btn(x, () => toExp(k), null, { "aria-pressed": String(!ui.judge && k === ui.exp) })));
    const cur = ui.judge && items.get("run-" + ui.judge);
    if (cur) return [tabs, h("h2", {}, ui.queue ? `Judge results (${todoList().length} left)` : cur.exp3 ? "Judge Experiment 3" : cur.wide ? "Judge the wider search check" : `Change a judgment: ${LABEL[cur.version]}`), h("div", { class: "note" }, h("p", {}, "Read the text on the left and the result on the right. Answer every question with Yes or No. All Yes means it passes. Code has already scored what it can.")), judge(cur)];
    readPrints();
    if (ui.exp === "exp2") return [tabs, ...screenVoice(), triesPanel()];
    if (ui.exp === "exp3") return [tabs, ...screenExp3()];
    if (ui.exp === "wide") return [tabs, ...screenWide()];
    if (ui.exp === "repeat") return [tabs, judgeNext(), screenRepeat()];
    return [tabs, judgeNext(), ui.exp === "overview" ? screenOverview() : screenVersion(ui.exp)];
  }
  function judgeNext() {
    const n = todoList();
    return n.length ? h("div", { class: "note row" }, h("span", { class: "grow" }, `${n.length} results are waiting for your judgment. The version is hidden while you judge.`), btn("Judge the next one", () => { ui.queue = true; ui.judge = n[0].id; draw(); scrollTo(0, 0); }, "main")) : null;
  }
  const exp2Cell = (c) => { if (!regCases().includes(c)) return "–"; const x = runOf(voice().reg[c.id]); if (!x || x.result.type === "failed" || !comparable(x)) return "Not run"; const s = T.codeScore(c, x.result, C, x); return s === null ? "Can't tell (code only)" : s ? "Pass (code only)" : "Fail (code only)"; };
  const exp3Cell = (c) => { const ty = e3Try(e3()); if (!E3TESTS.includes(c.id)) return "–"; const x = ty && runOf(ty.reg[c.id]); return x && x.result.type !== "failed" ? verdict(x) : "Not run"; };
  function screenOverview() {
    const v = voice(), th = (x) => h("th", {}, x), td = (...x) => h("td", {}, ...x), head = (x) => h("tr", {}, h("th", { colspan: "5" }, x));
    const link = (k, x) => (k === "exp2" || k === "exp3" || mainSet(k, "original") || mainSet(k, "new") ? btn(x, () => toExp(k), "quiet", { "aria-label": `${EXPS[k]}: ${x}` }) : x);
    const row = (c) => h("tr", {}, td(`${c.id}. ${c.name}`), td(rowText(mainSet("baseline", c.suite || "original"), c)), td(rowText(mainSet("exp1", c.suite || "original"), c)), td(exp2Cell(c)), td(exp3Cell(c)));
    const safe = (su) => `Only tests ${regCases().filter((c) => (c.suite || "original") === su).map((c) => c.id).join(" and ")}, as a safety check`;
    const own = !v.setupAt ? "Not started" : voiceDone(v) ? "Finished" : "In progress";
    const sk = ["baseline", "exp1", "exp2", "exp3", "wide"], th2 = (x) => h("th", { scope: "col" }, x);
    const start = [h("h2", {}, "Start here"), h("p", {}, "I tested a starting version (the Baseline), then tried three changes, one at a time. Each had a rule, set before any code, that decided whether to keep it. All three were undone. One later change, wider search, passed the same rule as Experiment 3 and is now on."),
      h("div", { class: "note" }, h("p", {}, h("strong", {}, "What Apply uses now: "), "the Baseline's writing and checks, plus wider search (on by default), extra review warnings (including the AI phrase list), and optional voice notes, ideas check, and drafts from materials.")),
      h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, [th2(""), th2("The question"), th2("What changed"), th2("Result"), th2("Decision")])), h("tbody", {}, sk.map((k) => h("tr", {}, td(btn(k === "wide" ? "Wider search" : EXPS[k], () => toExp(k), "quiet")), td(STORY[k].asked), td(STORY[k].change), td(STORY[k].result), td(h("strong", {}, STORY[k].decision))))))),
      h("p", { class: "soft" }, "Press a name for its rule, tests, and full results."),
      h("details", {}, h("summary", {}, h("strong", {}, "What changed in the app, build by build")), h("div", { class: "scroll" }, h("table", {}, h("tbody", {}, CHANGES.map(([b, x]) => h("tr", {}, td(h("strong", {}, b)), td(x))))))),
      h("details", {}, h("summary", {}, h("strong", {}, "Words used on these pages")), h("div", { class: "scroll" }, h("table", {}, h("tbody", {}, TERMS.map(([b, x]) => h("tr", {}, td(h("strong", {}, b)), td(x)))))))];
    return [...start, h("h2", { style: "margin-top:32px" }, "Tests in each experiment"), h("p", {}, "Each experiment makes one change to the Baseline. A dash means the test isn't part of that experiment."),
      h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["", "baseline", "exp1", "exp2", "exp3"].map((k) => th(k ? link(k, EXPS[k]) : "")))), h("tbody", {},
        h("tr", {}, td(h("strong", {}, "What it changes")), ["baseline", "exp1", "exp2", "exp3"].map((k) => td(ABOUT[k].change))),
        h("tr", {}, td(h("strong", {}, "Tests 1–10"), h("br"), h("span", { class: "soft" }, "made up")), td(scoreText(mainSet("baseline", "original"))), td(scoreText(mainSet("exp1", "original"))), td(safe("original")), td("Only tests 5, 6, 8, and 9")),
        h("tr", {}, td(h("strong", {}, "Tests 11–13"), h("br"), h("span", { class: "soft" }, "made up")), td(scoreText(mainSet("baseline", "new"))), td(scoreText(mainSet("exp1", "new"))), td(safe("new")), td("Only test 13")),
        h("tr", {}, td(h("strong", {}, "My own writing"), h("br"), h("span", { class: "soft" }, "3 private paragraphs")), td("Compared in Experiment 2"), td("–"), td(own), td("–")), h("tr", {}, td(h("strong", {}, "Search questions"), h("br"), h("span", { class: "soft" }, "6 made up, up to 6 sealed")), td("Compared in Experiment 3"), td("–"), td("–"), td(e3State()))))),
      h("h3", {}, "Every made-up test"), h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, [th("Test"), th("Baseline"), th("Experiment 1"), th("Experiment 2"), th("Experiment 3")])), h("tbody", {}, head(GROUPS.original.title), casesOf("original").map(row), head(GROUPS.new.title), casesOf("new").map(row)))),
      h("p", { class: "soft" }, "Results use each version's official set and your latest judgments. Numbers in parentheses are runs. A dash means the test isn't part of that experiment."),
      h("details", {}, h("summary", {}, h("strong", {}, "Save the result files"), " (Baseline and Experiment 1)"), stepExport())];
  }
  // ---------- Repeat and track ----------
  const judgeToo = (set) => twoStep("Judge this set too", "Press again to add it to your judging", () => { set.judge = true; put("set-" + set.id, set); draw(); }, "quiet");
  const middle = (xs) => { const s = xs.slice().sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
  function setFacts(set) {
    const su = set.suite || "original", rs = casesOf(su).flatMap((c) => counted(set, c)), codes = rs.filter((x) => x.codeScore !== null), drafts = rs.filter((x) => x.result.type === "draft" && x.measures);
    const cl = rs.filter((x) => [3, 11].includes(x.testId)), secs = rs.flatMap((x) => (answered(x).length ? [answered(x).reduce((n, e) => n + (e.data.seconds || 0), 0)] : []));
    const s = score(set);
    return { codeOk: codes.filter((x) => x.codeScore).length, codeOf: codes.length, copied: cl.reduce((n, x) => n + T.copiedClaims(caseOf(x), x.result, C).length, 0), copiedOf: cl.reduce((n, x) => n + caseOf(x).section.claims.length, 0), mine: drafts.length ? Math.round(drafts.reduce((n, x) => n + x.measures.percentMine, 0) / drafts.length) : null, secs: middle(secs), retries: rs.reduce((n, x) => n + x.events.filter((e) => e.step === "retry" && e.data.willRetry).length, 0), judged: codeOnly(set) ? "code only" : s.left ? `${s.left} to judge` : `${s.tests} of ${s.of} tests`, runs: rs.length };
  }
  function comparePanel(v, su) {
    const sets = setsOf(v, su).filter((x) => !unfinished(x)), main = mainSet(v, su);
    if (!sets.length) return null;
    const f = sets.map(setFacts), range = (xs, u = "") => { const y = xs.filter((x) => x !== null); return !y.length ? "–" : Math.min(...y) === Math.max(...y) ? `${y[0]}${u}` : `${Math.min(...y)}–${Math.max(...y)}${u}`; };
    const row = (l, cells, rg) => h("tr", {}, h("td", {}, l), cells.map((x) => h("td", {}, x)), h("td", {}, h("strong", {}, rg)));
    return h("section", {}, h("h3", {}, `${LABEL[v]}, ${GROUPS[su].title.toLowerCase()} (${sets.length} finished set${sets.length > 1 ? "s" : ""})`),
      h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, ""), sets.map((x) => h("th", {}, setName(x, main))), h("th", {}, "Range"))), h("tbody", {},
        row("Runs code passed (of those it can score)", f.map((x) => `${x.codeOk} of ${x.codeOf}`), range(f.map((x) => x.codeOk))),
        row(su === "original" ? "Checklist wording copied, test 3" : "Checklist wording copied, test 11", f.map((x) => `${x.copied} of ${x.copiedOf}`), range(f.map((x) => x.copied))),
        row("% my words, average of drafts", f.map((x) => (x.mine === null ? "–" : x.mine + "%")), range(f.map((x) => x.mine), "%")),
        row("Seconds per answer, middle value", f.map((x) => (x.secs === null ? "–" : x.secs.toFixed(1))), range(f.map((x) => (x.secs === null ? null : +x.secs.toFixed(1))))),
        row("Retries", f.map((x) => String(x.retries)), range(f.map((x) => x.retries))),
        row("Tests passed, as judged", f.map((x) => x.judged), ""),
        casesOf(su).map((c) => { const cells = sets.map((x) => codeResult(x, c)); return row(`Test ${c.id}, by code`, cells.map((x) => x.text), cells.every((x) => x.text === cells[0].text) ? "same" : "varies"); })))));
  }
  function history() {
    const rows = all("set").map((x) => { const su = x.suite || "original", n = runsDone(x, x.version, su), w = total(x.version, su), f = setFacts(x); return { at: x.started, what: `${LABEL[x.version]}, ${GROUPS[su].title.toLowerCase()}`, no: `Set ${x.n}`, role: unfinished(x) ? "not finished" : setRole(x), build: x.build, runs: `${n} of ${w}`, judged: f.judged, result: unfinished(x) ? "" : `code passed ${f.codeOk} of ${f.codeOf} runs; copied ${f.copied} of ${f.copiedOf}` }; });
    tries().forEach((v) => { const d = voiceDone(v), x = d ? tryRow(v) : null, st = v.endedAt ? v.stage || stageOf(v) : stageOf(v), run = v.paras.map((y) => draftRun(v, y.id, "exp2")).find(Boolean); rows.push({ at: v.setupAt || v.endedAt || 0, what: "Experiment 2, my own writing", no: `Try ${tryNo(v)}`, role: tryRole(v), build: run ? run.build : "", runs: `${st.drafts} of ${st.total} drafts`, judged: d ? "all" : "not finished", result: d ? `pairs: Baseline ${x.base}, Experiment 2 ${x.exp}, can't tell ${x.none}; sentences I'd write ${x.bp}% / ${x.ep}%, original ${x.op}%` : "" }); });
    e3All().forEach((e, s) => (e.tries || []).forEach((y) => { const q = e3Counts(e, y); rows.push({ at: y.at, what: "Experiment 3, search questions", no: `${e3All().length > 1 ? `Setup ${s + 1}, ` : ""}try ${y.n}`, role: !e3Done(e, y) ? "not finished" : e3First() && e3First().y === y ? "official" : "extra", build: y.build, runs: `${e3RunsDone(e, y)} of ${e3Want(e)}`, judged: e3TestsDone(y) ? (e3Left(y) ? `${e3Left(y)} to judge` : "all") : "not finished", result: e3RunsDone(e, y) >= e3Want(e) ? `different words: Baseline ${q.bD}, Experiment 3 ${q.eD} of ${q.nD}; same words: ${q.bS}, ${q.eS} of ${q.nS}` : "" }); }));
    const solo = {};
    testRuns().filter((x) => !x.official && !x.exp3 && !x.wide).forEach((x) => { const k = `${x.version}|${x.testId}`; (solo[k] = solo[k] || []).push(x); });
    Object.values(solo).forEach((xs) => rows.push({ at: Math.max(...xs.map((x) => x.at)), what: `${LABEL[xs[0].version]}, test ${xs[0].testId} alone`, no: `${xs.length} single tr${xs.length > 1 ? "ies" : "y"}`, role: "outside the sets", build: [...new Set(xs.map((x) => x.build))].join(", "), runs: String(xs.length), judged: "code only", result: `code passed ${xs.filter((x) => x.codeScore === true).length}, failed ${xs.filter((x) => x.codeScore === false).length}, can't tell ${xs.filter((x) => x.codeScore === null).length}` }));
    return rows.sort((a, b) => b.at - a.at);
  }
  const HEAD = [["at", "Started"], ["what", "What"], ["no", "Number"], ["role", "Role"], ["build", "Build"], ["runs", "Runs"], ["judged", "Judged"], ["result", "Result"]];
  const historyCsv = () => { const q = (x) => '"' + String(x ?? "").replace(/"/g, '""').replace(/^[=+@-]/, "'$&") + '"'; return [HEAD.map((x) => x[1]), ...history().map((x) => HEAD.map(([k]) => (k === "at" ? (x.at ? new Date(x.at).toISOString() : "") : x[k])))].map((x) => x.map(q).join(",")).join("\r\n"); };
  function screenRepeat() {
    const g = ui.rep, vs = ["baseline", "exp1"].filter((v) => g[v]), gs = ["original", "new"].filter((s) => g[s]), keys = vs.flatMap((v) => gs.map((s) => [v, s]));
    const per = keys.reduce((n, [v, s]) => n + total(v, s), 0), no = keys.filter(([v, s]) => !mainSet(v, s) || unfinished(mainSet(v, s))), why = !keys.length ? "Choose at least one version and one group." : no.length ? `Finish the official set first: ${no.map(([v, s]) => `${LABEL[v]}, ${GROUPS[s].title.toLowerCase()}`).join("; ")}.` : keys.map(([v, s]) => engineWhy(`${v}-${s}`)).find(Boolean) || "";
    const wait = waiting(), go = wait.filter(canGo), stuck = wait.filter((x) => !sameLine(x)), empty = wait.filter((x) => !inSet(x).length);
    const check = (k, label) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: g[k], disabled: !!busy, onchange: (e) => { g[k] = e.target.checked; draw(); } }), label);
    const pick = (val, label) => h("label", { class: "check" }, h("input", { type: "radio", name: "repjudge", checked: g.judge === val, disabled: !!busy, onchange: () => { g.judge = val; draw(); } }), label);
    const num = h("input", { type: "number", id: "repn", min: 1, max: 10, value: g.n, "aria-label": "How many times", disabled: !!busy, onchange: () => { g.n = Math.min(10, Math.max(1, parseInt(num.value, 10) || 1)); draw(); } });
    const v = items.get("voice"), vd = v && voiceDone(v), rows = history();
    return [h("h2", {}, "All repeats"), h("p", {}, "Repeat several things at once, compare them, and see every set and try. You can also repeat one experiment on its own page. Every repeat is saved separately. The first finished set or try stays official, and repeats never replace it."),
      h("section", {}, h("h3", {}, "Repeat the made-up tests"), h("div", { class: "two" }, h("div", {}, h("p", { class: "soft" }, "Versions"), check("baseline", "Baseline"), check("exp1", "Experiment 1"), h("p", { class: "soft" }, "Test groups"), check("original", GROUPS.original.title), check("new", GROUPS.new.title)),
        h("div", {}, h("label", {}, "How many times (1 to 10)", num), h("p", { class: "soft", style: "margin-top:12px" }, "Scoring"), pick(false, "Code only. Nothing to judge; you can judge a set later."), pick(true, "Code and me. Results join your judging and writing ratings, with versions hidden."))),
        h("p", {}, `${keys.length * g.n} new set${keys.length * g.n === 1 ? "" : "s"}, ${per * g.n} runs. Keep this tab open. If Claude's limit stops it, press Continue later.`), why ? h("p", { class: "bad" }, why) : h("p", { class: "ok" }, "The tests and instructions match the frozen versions."),
        items.size > 800 ? h("p", { class: "bad" }, `You have ${items.size} saved items. Download a backup before adding many more.`) : null,
        h("div", { class: "row" }, twoStep(`Start ${per * g.n} runs`, "Press again to start", () => { if (!why && !busy) planRepeats(g); }, "main"), go.length ? btn(`Continue (${go.length} unfinished set${go.length > 1 ? "s" : ""})`, () => runWaiting(), null, { disabled: !!busy || !sample }) : null, empty.length && !busy ? twoStep(`Cancel ${empty.length} not started`, "Press again to cancel", () => { empty.forEach((x) => drop("set-" + x.id)); draw(); }, "quiet") : null),
        stuck.length ? h("p", { class: "soft" }, `${stuck.length} unfinished repeat set${stuck.length > 1 ? "s were" : " was"} started in an earlier build, so can't be continued. Its runs are kept.`) : null),
      h("section", {}, h("h3", {}, "Repeat Experiment 2 (my own writing)"), !v ? h("p", {}, "Not started yet.") : vd ? tryButtons(v) : h("p", {}, "Finish the try you have, and then you can repeat it. To drop it, use Start over in Experiment 2, step 1."), h("div", { class: "row" }, btn("Open Experiment 2", () => toExp("exp2"), "quiet")), triesPanel(true)),
      h("section", {}, h("h3", {}, "Repeat Experiment 3 (search)"), h("p", {}, "Open Experiment 3, step 4. Each try uses the same questions and documents, and is saved separately."), h("div", { class: "row" }, btn("Open Experiment 3", () => toExp("exp3"), "quiet"))),
      h("section", {}, h("h3", {}, "Repeat one test"), h("p", {}, "Open the Baseline or Experiment 1, press a test, and then press Try this test once. Each try is saved, but isn't part of a set.")),
      h("details", { open: true }, h("summary", {}, h("strong", {}, "How much do results vary?")), ["baseline", "exp1"].flatMap((x) => ["original", "new"].map((s) => comparePanel(x, s))), h("p", { class: "soft" }, "“By code” leaves out anything only you can judge. A small number of sets shows a range, not proof.")),
      h("details", { open: true }, h("summary", {}, h("strong", {}, `Every set and try (${rows.length})`)), h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, HEAD.map((x) => h("th", {}, x[1])))), h("tbody", {}, rows.map((x) => h("tr", {}, HEAD.map(([k]) => h("td", {}, k === "at" ? (x.at ? when(x.at) : "") : x[k]))))))), h("div", { class: "row" }, btn("Save this table (CSV)", () => saveFile(`apply-tracking-${localDay()}.csv`, historyCsv()), "main"), h("span", { class: "soft" }, "It holds no writing or notes.")))];
  }
  function screenVersion(v) {
    return [h("h2", {}, ABOUT[v].name), storyBox(v), h("p", {}, h("strong", {}, "Tests in it: "), "1–10 and 11–13, in two groups that are never added together."),
      groupPanel(v, "original"), groupPanel(v, "new"), v === "exp1" ? closeness(allOfficial()) : null,
      h("details", {}, h("summary", {}, h("strong", {}, "Change a judgment, or check code's fails")), judgedList(v)),
      h("details", {}, h("summary", {}, h("strong", {}, "Save the result files")), stepExport())];
  }
  const setName = (x, main) => `Set ${x.n}${x === main ? " (official)" : unfinished(x) ? " (extra, unfinished)" : codeOnly(x) ? " (extra, code only)" : " (extra)"}`;
  function groupPanel(v, su) {
    const sets = setsOf(v, su), set = shownSet(v, su), main = mainSet(v, su), done = runsDone(set, v, su), want = total(v, su), s = set && score(set);
    return h("section", {}, h("h2", { style: "margin-top:32px" }, GROUPS[su].title), h("p", { class: "soft" }, GROUPS[su].why),
      sets.length > 1 ? h("div", { class: "row" }, sets.map((x) => btn(setName(x, main), () => { ui.sets[v + su] = x.id; ui.open = null; draw(); }, "quiet", { "aria-pressed": String(x === set), "aria-label": `${GROUPS[su].title}, set ${x.n}` }))) : null,
      !set ? h("p", {}, "Not run yet.") : !s.done ? h("p", {}, `Not finished: ${done} of ${want} runs are done.`) : codeOnly(set) ? h("div", { class: "row" }, h("span", { class: "grow" }, codeText(set) + "."), judgeToo(set)) : s.left ? h("p", {}, `All runs are done. ${s.left} results still need your judgment.`) : h("p", {}, h("strong", {}, `${s.tests} of ${s.of} tests passed`), ` (${s.runs} of ${s.runsOf} runs).`, s.first !== s.tests || s.firstRuns !== s.runs ? ` First judged: ${s.first} of ${s.of} (${s.firstRuns} of ${s.runsOf} runs).` : ""),
      testTable(v, set, su), main && !unfinished(main) ? repeatPanel(v, su) : h("details", { open: true }, h("summary", {}, "Run"), stepRun(v, set, done, want, su)));
  }
  function repeatPanel(v, su) {
    const key = `${v}-${su}`, g = ui.rep1[key] || (ui.rep1[key] = { n: 1, judge: false }), mine = (x) => x.version === v && x.suite === su, wait = waiting().filter(mine), go = wait.filter(canGo), empty = wait.filter((x) => !inSet(x).length), runs = total(v, su) * g.n, why = engineWhy(key), where = `${LABEL[v]}, ${GROUPS[su].title.toLowerCase()}`;
    const num = h("input", { type: "number", min: 1, max: 10, value: g.n, "aria-label": `How many times: ${where}`, disabled: !!busy, onchange: () => { g.n = Math.min(10, Math.max(1, parseInt(num.value, 10) || 1)); draw(); } });
    const pick = (val, label) => h("label", { class: "check" }, h("input", { type: "radio", name: "judge-" + key, "aria-label": `${label} ${where}`, checked: g.judge === val, disabled: !!busy, onchange: () => { g.judge = val; draw(); } }), label);
    const trials = testRuns().filter((x) => !x.official && x.version === v && T.suiteOf(caseOf(x)) === su).length;
    return [h("details", { open: wait.length > 0 }, h("summary", { "aria-label": `Repeat: ${where}` }, h("strong", {}, "Repeat these tests")), h("div", { class: "note" },
      h("div", { class: "two" }, h("label", {}, "How many times (1 to 10)", num), h("div", {}, h("p", { class: "soft" }, "Scoring"), pick(false, "Code only; judge later if you like"), pick(true, "Code and me, with versions hidden"))),
      h("p", { class: "soft" }, `${runs} runs, saved as ${g.n} new extra set${g.n > 1 ? "s" : ""}. The official set doesn't change. To compare the Baseline with Experiment 1, use All repeats, which alternates them.`),
      why ? h("p", { class: "bad" }, why) : null,
      h("div", { class: "row" }, twoStep(`Start ${runs} runs`, "Press again to start", () => { if (!why && !busy) planRepeats({ [v]: true, [su]: true, n: g.n, judge: g.judge }, mine); }, "main"), go.length ? btn(`Continue (${go.length} unfinished)`, () => runWaiting(mine), null, { disabled: !!busy || !sample }) : null, empty.length && !busy ? twoStep(`Cancel ${empty.length} not started`, "Press again to cancel", () => { empty.forEach((x) => drop("set-" + x.id)); draw(); }, "quiet") : null),
      trials ? h("p", { class: "soft" }, `You also have ${trials} single tr${trials > 1 ? "ies" : "y"}, saved outside the sets. Press a test to see them.`) : null)),
      h("details", {}, h("summary", { "aria-label": `Compare sets: ${where}` }, h("strong", {}, "Compare sets")), comparePanel(v, su))];
  }
  function stepRun(v, set, done, want, su) {
    const why = engineWhy(`${v}-${su}`), trials = testRuns().filter((r) => !r.official && r.version === v && T.suiteOf(caseOf(r)) === su).length, cont = set && !set.extra && unfinished(set) && set.build === BUILD && done > 0, first = !setsOf(v, su).some((x) => !x.extra && !unfinished(x));
    const notes = set ? inSet(set).filter((r) => ["not run", "not comparable"].includes(verdict(r))).length : 0;
    return [h("p", {}, `${casesOf(su).length} tests, ${want} runs in all, because some tests repeat. They use saved, invented texts; your materials and drafts aren't used.`),
      first && why ? h("p", { class: "bad" }, why) : null,
      done >= want ? h("p", { class: "ok" }, h("strong", {}, `All ${want} runs are done.`)) : h("div", { class: "row" }, btn(cont ? `Continue official run (${done} of ${want} done)` : "Start official run", () => official(v, su), "main", { disabled: !!why || !!busy })),
      done >= want ? null : h("div", { class: "bar", role: "img", "aria-label": `${done} of ${want} runs done` }, h("span", { id: busy ? "bar" : null, style: `width:${Math.round((100 * done) / want)}%` })), h("p", { class: "soft", id: busy ? "bar-text" : null }, `${done} of ${want} runs done${notes ? `; ${notes} stopped or not comparable, not counted` : ""}.`),
      trials ? h("p", { class: "soft" }, `You also have ${trials} single tr${trials > 1 ? "ies" : "y"}, saved outside the sets. Press a test to see them.`) : null];
  }
  function testTable(v, set, su) {
    const base = v === "baseline" ? null : mainSet("baseline", su);
    return h("div", {}, h("p", { class: "soft" }, "Press a test to see its text beside its result."), h("div", { class: "list" }, casesOf(su).map((c) => {
      const open = ui.open === c.id;
      return h("div", {}, h("div", { class: "row" }, btn(`${c.id}. ${c.name}`, () => { ui.open = open ? null : c.id; draw(); }, "quiet", { "aria-expanded": String(open) }), h("span", { class: "grow" }, rowText(set, c), base ? h("span", { class: "soft" }, ` Baseline: ${rowText(base, c)}`) : null)), open ? detail(c, set, v) : null);
    })));
  }
  function singles(c, v) {
    const rs = testRuns().filter((x) => !x.official && x.version === v && x.testId === c.id).sort((a, b) => a.at - b.at);
    return rs.length ? h("details", {}, h("summary", {}, `Single tries (${rs.length})`), rs.map((x, i) => h("div", {}, h("h3", {}, `Try ${i + 1}, ${when(x.at)}: ${x.result.type === "failed" ? "stopped" : !comparable(x) ? "another model answered" : x.codeScore === null ? "code can't tell" : x.codeScore ? "code pass" : "code fail"}`), h("p", { class: "soft" }, `Build ${x.build}.`), resultOf(x)))) : null;
  }
  function received(c) {
    return [h("h3", {}, "What Apply received"), limitsOf(c) ? h("p", {}, limitsOf(c)) : null, h("div", { class: "sheet page" }, inputOf(c)), c.kind !== "assemble" ? h("details", {}, h("summary", {}, `Materials it could search (${c.docs.length})`), c.docs.map((d) => h("pre", {}, `${d.name} (${d.date})\n\n${d.text}`))) : null];
  }
  function resultOf(run, hideVersion) {
    const r = run.result, found = (run.events.find((e) => e.step === "search") || { data: {} }).data.passages, c = caseOf(run);
    return [r.type === "draft" ? h("div", { class: "sheet page" }, r.segs.map((g) => (g.eq ? g.text : [g.del && h("del", {}, g.del), g.ins && h("ins", {}, g.ins)]))) : h("div", { class: "sheet page" }, r.text),
      r.type === "draft" ? h("p", { class: "soft" }, `${C.words(r.text)} words. Blue was added; red was removed.`) : null,
      (r.badQuotes || []).length ? h("p", { class: "bad" }, "Quotations not found: “" + r.badQuotes.join("”; “") + "”") : null,
      r.checks ? checkList(r.checks) : null, r.type === "template" ? h("p", { class: "soft" }, `Terms it says it reused: ${r.terms.join(", ") || "none"}. Code problems: ${r.problems.join(" ") || "none"}.`) : null,
      found ? h("details", {}, h("summary", {}, `Passages search found (${found.length})`), found.map((p) => h("pre", {}, `${p.name}${c.id === 9 ? ` (${p.date})` : ""}\n${p.text}`))) : null];
  }
  function detail(c, set, v) {
    const rs = set ? inSet(set, c).sort((a, b) => a.at - b.at) : [];
    return h("div", { class: "two side" }, h("div", {}, received(c), h("details", {}, h("summary", {}, "Judging questions"), h("ul", {}, T.questionsFor(c, { type: c.kind === "assemble" ? "draft" : "question" }).map((x) => h("li", {}, x))))),
      h("div", {}, h("p", {}, h("strong", {}, "Passes if: "), c.rule), rs.length ? rs.map((r, i) => h("div", {}, h("h3", {}, `${rs.length > 1 ? `Run ${i + 1}: ` : "Result: "}${verdict(r)}`), verdict(r) === "to judge" && forMe(r) ? h("p", { class: "soft" }, "Not judged yet, so it stays hidden.") : [resultOf(r), judged(r) ? h("ul", {}, judged(r).answers.map((a) => h("li", {}, `${a.q} `, h("strong", {}, a.yes ? "Yes" : "No")))) : null, r.result.edits ? h("details", {}, h("summary", {}, `Edits: ${r.result.edits.applied} of ${r.result.edits.proposed} applied`), r.result.edits.rejected.map((x) => h("p", { class: "soft" }, `Not applied (${x.why}): “${x.find}” → “${x.replace}”`))) : null, r.codeScore !== null ? h("p", { class: "soft" }, `Code score: ${r.codeScore ? "pass" : "fail"}.`) : null, r.result.type !== "failed" && comparable(r) ? h("div", { class: "row" }, btn(judged(r) ? "Change my judgment" : "Judge this myself", () => { ui.queue = false; ui.judge = r.id; draw(); scrollTo(0, 0); }, "main")) : null])) : h("p", {}, "No official result yet."),
        btn("Try this test once (saved outside the sets)", () => tryIt(c, v), "quiet", { disabled: !!busy || !engineOk(`${v}-${c.suite || "original"}`) || !sample }), singles(c, v)));
  }
  function judgedList(v) {
    const mine = allOfficial().filter((r) => r.version === v && forMe(r)), disputes = mine.filter((r) => r.codeScore === false && !judged(r) && verdict(r) === "fail"), done = mine.filter((r) => judged(r)), look = (r) => () => { ui.queue = false; ui.judge = r.id; draw(); scrollTo(0, 0); };
    const name = (r) => `Test ${r.testId}: ${caseOf(r).name}${r.setNumber > 1 ? `, set ${r.setNumber}` : ""}`;
    return [disputes.length ? h("div", {}, h("h3", {}, `Failed by code (${disputes.length})`), disputes.map((r) => h("div", { class: "row" }, h("span", { class: "grow" }, name(r)), btn("Look", look(r))))) : null,
      done.length ? h("div", {}, h("h3", {}, `Already judged (${done.length})`), h("p", { class: "soft" }, "Press Change to judge again. Your first answers are kept."), done.sort((x, y) => x.testId - y.testId || x.at - y.at).map((r) => h("div", { class: "row" }, h("span", { class: "grow" }, `${name(r)}. ${verdict(r)}`), btn("Change", look(r))))) : h("p", {}, "Nothing is judged yet.")];
  }
  function stepExport() {
    const mine = allOfficial(), n = todoList().length, early = n ? `${n} results aren't judged yet.` : "";
    return [early ? h("div", { class: "note warn" }, h("p", {}, early + " You can save now, but save again when you're done.")) : null,
      h("p", {}, "Save all three, then put them in your evidence folder. The files include the Baseline and Experiment 1, both groups of tests. They hold only made-up test material and your answers."),
      h("div", { class: "row" }, btn("Save all three files", exportAll, "main", { disabled: !mine.length })), !mine.length ? h("p", { class: "bad" }, "There are no official results to save yet.") : null,
      h("div", { class: "list" }, exportFiles().map((f) => h("div", {}, h("div", { class: "row" }, h("span", { class: "grow" }, h("strong", {}, f.name), h("br"), h("span", { class: "soft" }, f.what)), btn("Save", () => exportOne(f), null, { disabled: !mine.length, "aria-label": "Save " + f.id }), btn("Copy", () => exportCopy(f), null, { disabled: !mine.length, "aria-label": "Copy " + f.id })),
        ui.saved[f.id] ? h("p", { role: "status", class: ui.saved[f.id].ok === false ? "bad" : ui.saved[f.id].ok ? "ok" : "soft" }, ui.saved[f.id].text) : null, ui.show === f.id ? h("textarea", { rows: 8, readonly: true, value: f.make(), "aria-label": "Text of " + f.name }) : null)))];
  }
  const inputOf = (c) => c.kind === "template" ? `${c.section.instructions}\n\n${c.section.qa.map((x) => `Q: ${x.q}\nA: ${x.a}`).join("\n\n")}` : c.kind === "question" ? `${c.section.title}: ${c.section.instructions}\n\n${c.section.qa.map((x) => `Q: ${x.q}\nA: ${x.a}`).join("\n\n")}`.trim() : (c.id === 7 ? `Instructions: ${c.section.instructions}\n\n` : "") + C.sourceText(C.sourceParts(c.section));
  function judge(run) {
    const c = caseOf(run), r = run.result, dispute = run.codeScore === false, qs = T.questionsFor(c, r), kept = (ui.answers[run.id] = ui.answers[run.id] || { ans: qs.map(() => null), notes: "" }), ans = kept.ans, warn = h("p", { class: "bad", role: "status" });
    const key = "q" + run.id;
    const save = () => {
      if (ans.includes(null)) { warn.textContent = "Answer every question first."; return; }
      if (dispute && ans.every((x) => x) && !kept.notes.trim()) { warn.textContent = "Write why the code score is wrong."; return; }
      run.judgments = [...(run.judgments || []), { at: Date.now(), pass: ans.every((x) => x), answers: qs.map((q, i) => ({ q, yes: ans[i] })), notes: kept.notes, overCode: dispute }];
      delete ui.answers[run.id]; put("run-" + run.id, run); { const q = ui.queue ? todoList()[0] : null; ui.judge = q ? q.id : null; ui.queue = !!q; } ui.msg = `Saved. Test ${c.id} is now: ${verdict(run)}.`; draw(); scrollTo(0, 0);
    };
    return h("div", {}, h("h3", {}, `Test ${c.id}: ${c.name}`), h("p", {}, h("strong", {}, "Passes if: "), c.rule), h("p", { class: "soft" }, dispute ? "Code failed this. Both its score and yours are kept." : judged(run) ? "You judged this before. Answer every question again; your first answers are kept." : "The version is hidden."),
      h("div", { class: "two" }, h("div", {}, received(c)), h("div", {}, h("h3", {}, r.type === "draft" ? "What Claude returned, with changes marked" : r.type === "ask" ? "What Apply asked" : "What Claude returned"), resultOf(run))),
      h("h3", {}, "My answers"), qs.map((q, i) => h("div", { class: "row", role: "radiogroup", "aria-label": q }, h("span", { class: "grow" }, q), ["Yes", "No"].map((a) => h("label", { class: "check" }, h("input", { type: "radio", name: key + i, "aria-label": `${a}: ${q}`, checked: ans[i] === (a === "Yes"), onchange: () => { ans[i] = a === "Yes"; } }), a)))),
      field("Notes (why, especially for a No or a close call)", kept.notes, (x) => (kept.notes = x), { area: true, rows: 2 }), warn, h("div", { class: "row" }, btn("Save my answers", save, "main"), btn("Cancel", () => { ui.judge = null; ui.queue = false; draw(); })));
  }
  // ---------- Experiment 2: the voice test. Private to the person using Apply ----------
  // Everything is kept in one saved record plus run logs of kind "voice", which the ordinary test exports leave out.
  const VS = ["baseline", "exp2"];
  const blankPara = () => ({ id: id(), text: "", max: "", terms: "" });
  const voice = () => items.get("voice") || { k: "voice", paras: [blankPara(), blankPara(), blankPara()], notes: [], drafts: {}, reg: {}, picks: {}, marks: {}, meaning: {}, split: 2 };
  const saveVoice = (v) => put("voice", v);
  // Every earlier try is kept privately under its own name, so a restart or repeat is never hidden. Only counts and times go in the report.
  const oldTries = () => all("voice").filter((x) => x.endedAt).sort((a, b) => a.endedAt - b.endedAt);
  const tries = () => { const v = items.get("voice"); return [...oldTries(), ...(v && (v.setupAt || !oldTries().length) ? [v] : [])]; };
  const finishedTries = () => tries().filter(voiceDone);
  const tryNo = (v) => { const i = tries().indexOf(v); return i < 0 ? tries().length + 1 : i + 1; };
  const tryRole = (v) => (!voiceDone(v) ? "not finished" : finishedTries()[0] === v ? "official" : "extra");
  const stageOf = (v) => ({ drafts: draftsDone(v), total: v.paras.length * 2, judged: Object.keys(v.picks).length + Object.keys(v.done || {}).length + Object.keys(v.meaning).length + Object.entries(v.marks).filter(([k, m]) => !(v.done || {})[k] && m.some((x) => x !== null)).length });
  const tryLine = (o) => { const st = o.stage || stageOf(o); return `Try ${tryNo(o)}: setup locked ${when(o.setupAt)}; notes ${o.approvedAt ? "approved " + when(o.approvedAt) : "not approved"}; ${st.drafts} of ${st.total} drafts made; ${st.judged ? "judgments made: " + st.judged : "nothing judged"}; ${voiceDone(o) ? "finished; followed by another try" : "started over"} ${when(o.endedAt)}.`; };
  // mode "new" keeps only the paragraphs, "notes" also keeps the locked setup, and "same" also keeps the approved notes.
  function nextTry(v, mode) {
    if (mode !== "new" && v.samplePrint !== samplePrint()) { ui.msg = "Your writing samples have changed since this try, so it can't be repeated exactly. Put them back as they were, or choose a new setup."; return draw(); }
    if (mode !== "new" && !engineOk("exp2")) { ui.msg = engineWhy("exp2"); return draw(); }
    const no = tryNo(v), done = voiceDone(v);
    put("voice-old-" + (Math.max(0, ...[...items.keys()].map((k) => +(/^voice-old-(\d+)$/.exec(k) || [])[1] || 0)) + 1), { ...copy(v), endedAt: Date.now(), finished: done, stage: stageOf(v) });
    const now = Date.now(), w = { k: "voice", paras: v.paras.map((p) => ({ ...p, id: id() })), notes: mode === "same" ? copy(v.notes) : [], drafts: {}, reg: {}, picks: {}, marks: {}, meaning: {}, split: 2, mode, from: no }; // new ids, so old drafts can't reappear
    if (mode !== "new") Object.assign(w, { setupAt: now, salt: id(), sampleNames: v.sampleNames, samplePrint: v.samplePrint });
    if (mode === "same") Object.assign(w, { approvedAt: now, dropped: v.dropped });
    saveVoice(w); ui.vstep = null; ui.exp = "exp2";
    ui.msg = mode === "new" ? "Ready for a new setup. Your paragraphs are still here to keep or replace; notes and drafts start again. Choose your writing samples in My materials." : mode === "notes" ? "The paragraphs and samples are the same. Now suggest and approve new notes." : "The paragraphs, samples, and notes are the same. Now make new drafts.";
    draw(); scrollTo(0, 0);
  }
  const MODE = { new: "new setup", notes: "same paragraphs, new notes", same: "same paragraphs and notes" };
  function tryButtons(v) {
    if (!voiceDone(v)) return null;
    return [h("div", { class: "row" }, twoStep("Repeat: same paragraphs and notes", "Press again to start a new try", () => { if (!busy) nextTry(v, "same"); }), twoStep("Repeat: same paragraphs, new notes", "Press again to start a new try", () => { if (!busy) nextTry(v, "notes"); }), twoStep("New setup", "Press again to start a new try", () => { if (!busy) nextTry(v, "new"); }, "quiet")), h("p", { class: "soft" }, "Each try is saved separately. The first finished try stays official. Reading earlier drafts or results can affect your judgment, so wait a day if you can.")];
  }
  // From 1.5 on, a citation such as “et al. 2020” or a title such as “Dr.” no longer ends a sentence. Earlier tries keep the way they were marked.
  const sents = (v, x) => (v.split === 2 ? C.sentences(x).reduce((out, s) => { const last = out[out.length - 1]; if (last && ((/\b(?:al|vol|no|pp?|cf|ca|fig|chap)\.$/i.test(last) && /^["“‘(]?\d/.test(s)) || /(?:^|[\s(])(?:Dr|Mr|Mrs|Ms|Prof|St|Jr|vs|eds?|e\.g|i\.e)\.$/i.test(last) || /(?:^|\s)\p{Lu}\.$/u.test(last))) out[out.length - 1] = last + " " + s; else out.push(s); return out; }, []) : C.sentences(x));
  const tryRow = (v) => { const s = voiceSummary(v), k = (x) => `${x.yes} of ${x.n} (${pct(x) ?? "–"}%)`; return { no: tryNo(v), at: v.approvedAt, role: tryRole(v), setup: v.mode ? `${MODE[v.mode]}${v.from ? `, after try ${v.from}` : ""}` : "chosen setup", base: s.picks.baseline, exp: s.picks.exp2, none: s.picks.none, b: k(s.b), e: k(s.e), o: k(s.o), bp: pct(s.b), ep: pct(s.e), op: pct(s.o), meaning: `${s.b.meaning} / ${s.e.meaning}`, limit: `${s.lim.baseline} / ${s.lim.exp2}`, reg: s.reg.filter((x) => x.score === true).length + " of " + s.reg.length, copied: s.copied }; };
  function triesPanel(noButtons) {
    const list = finishedTries(), cur = items.get("voice"), open = cur && cur.setupAt && !voiceDone(cur);
    if (!list.length) return null;
    const rows = list.map((v) => [v, tryRow(v)]), sum = (k) => rows.reduce((n, [, x]) => n + x[k], 0), r3 = (k) => { const x = rows.map(([, y]) => y[k]).filter((y) => y !== null); return !x.length ? "–" : Math.min(...x) === Math.max(...x) ? `${x[0]}%` : `${Math.min(...x)}–${Math.max(...x)}%`; };
    return h("details", { open: !noButtons && !!cur && voiceDone(cur) }, h("summary", {}, h("strong", {}, noButtons ? `Finished tries (${list.length})` : `Finished tries (${list.length}) and repeat`), open ? " – you have an unfinished try, so wait until you've judged it" : ""),
      h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["Try", "Notes approved", "Setup", "Pairs: Baseline / Experiment 2 / can't tell", "Sentences: Baseline", "Experiment 2", "My original", "Meaning changed (B / E2)", "Safety tests passed by code", ""].map((x) => h("th", {}, x)))), h("tbody", {}, rows.map(([v, x]) => h("tr", {}, [`${x.no} (${x.role})`, when(x.at), x.setup, `${x.base} / ${x.exp} / ${x.none}`, x.b, x.e, x.o, x.meaning, x.reg].map((y) => h("td", {}, y)), h("td", {}, btn("Save marks", () => saveFile(`apply-experiment2-try${x.no}-marks.md`, voiceReport(v)), "quiet", { "aria-label": `Save marks, try ${x.no}` }))))))),
      rows.length > 1 ? h("p", {}, `Across ${rows.length} finished tries: pairs picked, Baseline ${sum("base")}, Experiment 2 ${sum("exp")}, can't tell ${sum("none")}. Sentences I'd write: Baseline ${r3("bp")}, Experiment 2 ${r3("ep")}, my original ${r3("op")}. Repeats on the same paragraphs show how much results vary, not whether they hold for other writing.`) : h("p", { class: "soft" }, "Finish another try to compare."),
      !noButtons && cur && voiceDone(cur) ? tryButtons(cur) : null);
  }
  const sampleDocs = () => docs().filter((d) => d.voice);
  const samplePrint = () => sampleDocs().map((d) => d.id + ":" + hashOf(d.text)).sort().join("|"); // so samples can't change after locking
  const runOf = (rid) => rid && items.get("run-" + rid);
  const paraSec = (p) => ({ title: "Paragraph", instructions: "Shorten this paragraph to fit the limit.", min: "", max: String(p.max || ""), terms: fromLines(p.terms || ""), claims: [], mode: "direct", direct: p.text.trim(), template: [], qa: [] });
  const approvedNotes = (v) => v.notes.filter((n) => n.keep !== false && n.text.trim()).map((n) => n.text.trim());
  function setupProblems(v) {
    const out = [], sd = sampleDocs(), all = sd.map((d) => d.text).join("\n"), used = C.voiceSamples(docs());
    if (sd.length < 2) out.push("Mark at least two writing samples in My materials.");
    if (C.words(all) < 500) out.push(`Your samples have ${C.words(all)} words in all; at least 500 are needed.`);
    v.paras.forEach((p, i) => {
      const n = C.words(p.text), m = parseInt(p.max, 10);
      if (n < 60) out.push(`Paragraph ${i + 1} has ${n} words; use about 120 to 200.`);
      else if (!m || m >= n) out.push(`Paragraph ${i + 1} needs a limit below its ${n} words.`);
      const o = n >= 60 && C.overlap(p.text, all);
      if (o) out.push(`Paragraph ${i + 1} shares this with a writing sample: “${o}”. Choose another.`);
      fromLines(p.terms || "").filter((t) => !C.hasPhrase(p.text, t)).forEach((t) => out.push(`Paragraph ${i + 1} doesn't contain the protected term “${t}”.`));
    });
    v.paras.forEach((p, i) => v.paras.slice(i + 1).forEach((q) => { if (p.text.trim() && C.overlap(p.text, q.text)) out.push("Two test paragraphs overlap."); }));
    return { out, used };
  }
  const draftRun = (v, pid, ver) => { const r = runOf((v.drafts[pid] || {})[ver]); return r && r.result.type !== "failed" && comparable(r) ? r : null; };
  const draftsDone = (v) => v.paras.reduce((n, p) => n + VS.filter((x) => draftRun(v, p.id, x)).length, 0);
  const regCases = () => T.cases.filter((c) => [2, 3, 11, 12].includes(c.id));
  const regDone = (v) => regCases().filter((c) => { const r = runOf(v.reg[c.id]); return r && r.result.type !== "failed" && comparable(r); }).length;
  const hashOf = (s) => { let x = 7; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
  // Items to mark: every draft and every unchanged original, in a fixed shuffled order with no labels.
  function markItems(v) {
    const list = v.paras.flatMap((p) => [...VS.map((ver) => { const r = draftRun(v, p.id, ver); return r && r.result.type === "draft" ? { key: `${p.id}-${ver}`, p, ver, text: r.result.text } : null; }), { key: `${p.id}-orig`, p, ver: "orig", text: p.text.trim() }]).filter(Boolean);
    return list.sort((a, b) => hashOf(a.key + (v.salt || "")) - hashOf(b.key + (v.salt || "")));
  }
  const pairOf = (v, p) => { const a = draftRun(v, p.id, "baseline"), b = draftRun(v, p.id, "exp2"); if (!a || !b || a.result.type !== "draft" || b.result.type !== "draft") return null; const swap = hashOf(p.id + (v.salt || "")) % 2; return swap ? [b, a] : [a, b]; };
  const markDone = (v, it) => (v.marks[it.key] || []).length === sents(v, it.text).length && !(v.marks[it.key] || []).includes(null) && !!(v.done || {})[it.key];
  const meaningLeft = (v) => markItems(v).filter((x) => x.ver !== "orig" && v.meaning[x.key] === undefined);
  function voiceSummary(v) {
    const ms = markItems(v), tally = (ver) => { const it = ms.filter((x) => x.ver === ver), a = it.flatMap((x) => v.marks[x.key] || []); return { yes: a.filter((x) => x === true).length, n: a.length, meaning: it.filter((x) => v.meaning[x.key] === true).length, drafts: it.length }; };
    const picks = { baseline: 0, exp2: 0, none: 0, missing: 0 };
    v.paras.forEach((p) => { const c = v.picks[p.id], pr = pairOf(v, p); if (!pr) picks.missing++; else if (c === "none") picks.none++; else if (c) picks[c]++; });
    const okLimit = (ver) => v.paras.filter((p) => { const r = draftRun(v, p.id, ver); return r && r.result.type === "draft" && r.result.checks.find((k) => k.id === "length").ok; }).length;
    const okTerms = (ver) => v.paras.filter((p) => { const r = draftRun(v, p.id, ver); if (!r || r.result.type !== "draft") return false; const k = r.result.checks.find((x) => x.id === "terms"); return !k || k.ok !== false; }).length;
    const newBad = regCases().map((c) => { const r = runOf(v.reg[c.id]); return { c, r, score: r && r.result.type !== "failed" ? T.codeScore(c, r.result, C, r) : null, ok: r && r.result.checks ? r.result.checks.filter((k) => ["length", "terms", "blanks"].includes(k.id) && k.ok === false).map((k) => k.label) : [] }; });
    return { b: tally("baseline"), e: tally("exp2"), o: tally("orig"), picks, lim: { baseline: okLimit("baseline"), exp2: okLimit("exp2") }, terms: { baseline: okTerms("baseline"), exp2: okTerms("exp2") }, reg: newBad, copied: newBad.filter((x) => [3, 11].includes(x.c.id) && x.r).reduce((n, x) => n + T.copiedClaims(x.c, x.r.result, C).length, 0) };
  }
  const pct = (t) => (t.n ? Math.round((100 * t.yes) / t.n) : null);
  function voiceReport(v) { // marks and counts only: no writing, no notes
    const s = voiceSummary(v), c = (x) => `${x.yes} of ${x.n} (${pct(x) ?? "-"}%)`, notes = v.notes || [];
    const k = (f) => notes.filter(f).length;
    const made = v.paras.map((p) => draftRun(v, p.id, "exp2")).find(Boolean);
    return ["# Experiment 2: marks and counts", "", `Try ${tryNo(v)} (${tryRole(v)}${v.mode ? ", " + MODE[v.mode] : ""}). Made ${new Date().toLocaleString()} with build ${BUILD}; drafts made with build ${made ? made.build : "unknown"}. ${v.split === 2 ? "Citations such as “et al. 2020” count as one sentence." : "Sentences were split the earlier way, which breaks after “et al.”."} No private text is included.`, "", `Voice notes approved: ${v.approvedAt ? new Date(v.approvedAt).toLocaleString() : "no"}. Kept as suggested ${k((n) => n.origin === "suggested" && n.keep !== false && !n.edited)}, edited ${k((n) => n.origin === "suggested" && n.keep !== false && n.edited)}, written by me ${k((n) => n.origin === "own" && n.keep !== false)}, deleted ${k((n) => n.keep === false)}. Suggestions dropped by code: ${v.dropped || 0}.`,
      ...(oldTries().filter((o) => o !== v).length ? [...oldTries().filter((o) => o !== v).map(tryLine), ""] : []), `Paragraphs (words, limit): ${v.paras.map((p) => `${C.words(p.text)} -> ${p.max}`).join("; ")}.`, "", "| | Baseline | Experiment 2 | My original |", "|---|---|---|---|",
      `| Picked as more like me (of ${v.paras.length} pairs) | ${s.picks.baseline} | ${s.picks.exp2} | - |`, `| Can't tell | ${s.picks.none} | | - |`, `| Sentences I'd write | ${c(s.b)} | ${c(s.e)} | ${c(s.o)} |`, `| Drafts that change what I meant | ${s.b.meaning} of ${s.b.drafts} | ${s.e.meaning} of ${s.e.drafts} | - |`, `| Limit met | ${s.lim.baseline} of ${v.paras.length} | ${s.lim.exp2} of ${v.paras.length} | - |`, `| Protected terms kept | ${s.terms.baseline} of ${v.paras.length} | ${s.terms.exp2} of ${v.paras.length} | - |`, "", "| Made-up test | Code checks |", "|---|---|", ...s.reg.map((x) => `| ${x.c.id}. ${x.c.name} | ${x.r && x.r.result.type !== "failed" ? (x.ok.length ? "problem: " + x.ok.join(", ") : "ok") + " (code score " + (x.score === null ? "can't tell" : x.score ? "pass" : "fail") + ")" : "not run"} |`), "", `Copied claims, tests 3 and 11: ${s.copied} of 7 (Baseline first runs: 2 and 3).`].join("\n");
  }
  function screenVoice() {
    const v = voice(), prob = setupProblems(v), done = draftsDone(v), total = v.paras.length * 2, ms = markItems(v), left = ms.filter((x) => !markDone(v, x)).length + meaningLeft(v).length, pleft = v.paras.filter((p) => pairOf(v, p) && !v.picks[p.id]).length;
    const locked = !!v.setupAt, notesOk = !!v.approvedAt;
    const auto = !locked ? "setup" : !notesOk ? "notes" : done < total ? "draft" : pleft || left ? "judge" : "result", step = ui.vstep || auto;
    const tab = (k, l, off) => btn(l, () => { ui.vstep = k; ui.msg = ""; draw(); }, null, { "aria-pressed": String(step === k), disabled: !!off });
    const next = { setup: "Next: choose your paragraphs and samples.", notes: "Next: edit and approve your voice notes.", draft: "Next: make the drafts.", judge: "Next: judge the drafts.", result: "Next: save your results." }[auto];
    return [h("h2", {}, ABOUT.exp2.name), storyBox("exp2"), h("p", {}, h("strong", {}, "Tests in it: "), `My own writing (${v.paras.length} private paragraphs, judged against the Baseline below), and ${SAFETY().toLowerCase()} as a code-only safety check on made-up writing.`), h("p", { class: "soft" }, "Private to you. Your paragraphs, notes, and drafts are saved in your account and sent to Claude for rewriting. Exports leave them out, unless you press the private one. Screenshots can show them, so take care."),
      h("div", { class: "row steps", role: "group", "aria-label": "Steps" }, tab("setup", "1. Set up"), tab("notes", "2. Voice notes", !locked), tab("draft", `3. Drafts (${done} of ${total})`, !notesOk), tab("judge", `4. Judge (${pleft + left} left)`, !done), tab("result", "5. Results", !(done && !pleft && !left && done >= total))),
      h("p", {}, h("strong", {}, next)), { setup: () => vSetup(v, prob, locked), notes: () => vNotes(v, notesOk), draft: () => vDrafts(v, done, total), judge: () => vJudge(v, pleft, ms), result: () => vResult(v) }[step]()];
  }
  function vSetup(v, prob, locked) {
    const sd = sampleDocs();
    return [h("div", { class: "note" }, h("p", {}, h("strong", {}, "What you need: "), "three paragraphs you wrote without AI, and two or three other pieces of yours as writing samples."), h("p", {}, `Writing samples now: ${sd.length ? sd.map((d) => `${d.name} (${C.words(d.text)} words)`).join("; ") : "none"}. Mark them in My materials.`)),
      locked ? v.paras.map((p, i) => h("div", { class: "note" }, h("h3", {}, `Paragraph ${i + 1}: ${C.words(p.text)} words, limit ${p.max}`), h("div", { class: "sheet page" }, p.text), p.terms ? h("p", { class: "soft" }, "Protected terms: " + fromLines(p.terms).join(", ")) : null)) : v.paras.map((p, i) => h("div", { class: "note" }, field(`Paragraph ${i + 1}`, p.text, (x) => { p.text = x; if (!p.touched) p.max = String(Math.round(C.words(x) * 0.75) || ""); saveVoice(v); }, { area: true, rows: 5, cls: "page", after: () => { if (!p.touched) { const m = $("max-" + p.id); if (m) m.value = p.max; } } }),
        h("div", { class: "row" }, (() => { const m = h("input", { id: "max-" + p.id, type: "number", value: p.max || "", "aria-label": `Limit for paragraph ${i + 1}`, disabled: locked, oninput: () => { p.max = m.value; p.touched = true; saveVoice(v); } }); return h("label", { class: "grow" }, "Limit (words; 75% is set for you)", m); })(), field("Protected terms, one per line", p.terms, (x) => { p.terms = x; saveVoice(v); }, { area: true, rows: 2, wrap: "grow" })))),
      locked ? null : prob.out.length ? h("div", {}, prob.out.map((x) => h("p", { class: "bad" }, x))) : h("p", { class: "ok" }, "Everything is ready."),
      locked ? h("div", { class: "note" }, h("p", {}, `Locked ${when(v.setupAt)}, so drafts are compared fairly. Don't change your writing samples until the drafts are done.`), h("p", {}, "Each try is kept privately, and the results list all of them."), voiceDone(v) ? h("p", { class: "soft" }, "This try is finished. Repeat it under Finished tries, below.") : twoStep("Start over with a new setup", "Press again to start over", () => { if (!busy) nextTry(v, "new"); }, "quiet")) : h("div", { class: "row" }, btn("Check again", draw, "quiet"), twoStep("Lock these", "Press again to lock", () => { const q = setupProblems(v); if (q.out.length) { ui.msg = q.out[0]; return draw(); } v.paras.forEach((p) => { p.text = p.text.trim(); }); v.setupAt = Date.now(); v.salt = id(); v.sampleNames = sampleDocs().map((d) => d.name); v.samplePrint = samplePrint(); saveVoice(v); ui.vstep = null; draw(); }, "main"))];
  }
  function vNotes(v, approved) {
    const kept = v.notes.filter((n) => n.keep !== false);
    return [h("p", {}, "Apply suggests notes from your writing samples, each with an exact quote. Keep the ones that are true of you, change or delete the rest, and add your own. Only approved notes are used."),
      approved ? null : v.samplePrint !== samplePrint() ? h("p", { class: "bad" }, "Your writing samples changed after you locked the test. Put them back as they were.") : h("div", { class: "row" }, btn(v.notes.length ? "Suggest again" : "Suggest notes", () => working("Reading your samples and suggesting notes…", async () => {
        const run = await record("voice", { version: "exp2", where: "Experiment 2: suggest voice notes", private: true }, (log) => C.suggestNotes({ samples: sampleDocs().map((d) => d.text.split(/\s+/).slice(0, 2000).join(" ")), ask, log }));
        const r = run.result;
        if (r.type !== "notes") { ui.msg = r.text; return; }
        v.notes = [...v.notes.filter((n) => n.origin === "own"), ...r.notes.map((n) => ({ text: n.text, first: n.text, quote: n.quote, origin: "suggested" }))]; v.dropped = r.dropped.length; saveVoice(v); ui.msg = r.dropped.length ? `${r.dropped.length} suggestions were left out, because their quotes weren't in your samples or they were too long.` : "";
      }), "main", { disabled: !!busy || !sample }), btn("Add my own note", () => { v.notes.push({ text: "", first: "", quote: "", origin: "own" }); saveVoice(v); draw(); })),
      v.notes.map((n, i) => h("div", { class: "note" }, h("p", { class: "soft" }, n.origin === "own" ? "Written by you" : "Suggested by Apply"), (() => { const t = h("textarea", { rows: 2, value: n.text, "aria-label": `Note ${i + 1}`, disabled: approved, oninput: () => { n.text = t.value; n.edited = n.text.trim() !== (n.first || "").trim(); saveVoice(v); } }); return t; })(), n.quote ? h("p", { class: "soft" }, `From your sample: “${n.quote}”`) : null,
        approved ? null : h("div", { class: "row" }, btn(n.keep === false ? "Deleted. Put back" : "Delete", () => { n.keep = n.keep === false ? true : false; saveVoice(v); draw(); }, "quiet", { "aria-label": `${n.keep === false ? "Put back" : "Delete"} note ${i + 1}` })))),
      approved ? h("p", { class: "ok" }, h("strong", {}, `Approved ${when(v.approvedAt)}: ${kept.length} notes. Locked for this test.`)) : kept.length ? h("div", { class: "row" }, twoStep(`Approve ${kept.filter((n) => n.text.trim()).length} notes`, "Press again to lock them", () => { const ok = approvedNotes(v).length; if (ok < 5 || ok > 8) { ui.msg = `Approve 5 to 8 notes; you have ${ok}.`; return draw(); } v.approvedAt = Date.now(); saveVoice(v); ui.vstep = null; draw(); }, "main")) : null];
  }
  async function makeDrafts(v) {
    if (v.samplePrint !== samplePrint()) { ui.msg = "Your writing samples changed after you locked the test. Put them back as they were, then try again."; return draw(); }
    await working("Starting…", async () => {
      const jobs = v.paras.flatMap((p) => VS.map((ver) => ({ p, ver }))).filter((j) => !draftRun(v, j.p.id, j.ver)).sort((a, b) => hashOf(a.p.id + a.ver + v.salt) - hashOf(b.p.id + b.ver + v.salt));
      const total = v.paras.length * 2, setL = (t) => { busy.label = t; if ($("busy-label")) $("busy-label").textContent = t; };
      const sd = sampleDocs();
      for (const j of jobs) {
        setL(`Making draft ${total - jobs.length + jobs.indexOf(j) + 1} of ${total}. The version is hidden…`);
        const run = await record("voice", { version: j.ver, where: "Experiment 2: draft", private: true, para: j.p.id }, (log) => C.assemble({ section: paraSec(j.p), docs: sd, bib: [], version: j.ver, voiceNotes: approvedNotes(v), ask, log }));
        v.drafts[j.p.id] = { ...(v.drafts[j.p.id] || {}), [j.ver]: run.id }; saveVoice(v);
        if (run.result.type === "failed") { ui.msg = `Stopped: ${run.result.text} Press Make the drafts to continue.`; return; }
        if (!comparable(run)) { ui.msg = "Stopped: a different model answered. That draft isn't counted."; return; }
      }
      for (const c of regCases()) {
        if (runOf(v.reg[c.id]) && runOf(v.reg[c.id]).result.type !== "failed") continue;
        setL(`Safety check: made-up test ${c.id}…`);
        const run = await record("voice", { version: "exp2", where: `Experiment 2: made-up test ${c.id}`, private: true, testId: c.id }, (log) => C.assemble({ section: copy(c.section), docs: copy(c.docs), bib: T.bib, version: "exp2", voiceNotes: approvedNotes(v), ask, log }));
        v.reg[c.id] = run.id; saveVoice(v);
        if (run.result.type === "failed") { ui.msg = `Stopped at the safety check: ${run.result.text} Press Make the drafts to continue.`; return; }
      }
      ui.vstep = null; ui.msg = "Drafts are done. Now judge them without looking at Behind the scenes.";
    });
  }
  function vDrafts(v, done, total) {
    const regN = regDone(v), all = done >= total && regN >= regCases().length;
    return [h("p", {}, `Each paragraph is rewritten once by each version, in a mixed order, plus four short code-only checks on made-up tests. It makes up to ${total + 4} requests.`), h("div", { class: "row" }, all ? h("p", { class: "ok" }, h("strong", {}, "All drafts are done.")) : btn("Make the drafts", () => makeDrafts(v), "main", { disabled: !!busy || !sample })), h("p", { class: "soft" }, `${done} of ${total} drafts, ${regN} of ${regCases().length} safety checks.`)];
  }
  function vJudge(v, pleft, ms) {
    const pair = v.paras.find((p) => pairOf(v, p) && !v.picks[p.id]);
    if (pair) {
      const pr = pairOf(v, pair), n = v.paras.filter((p) => v.picks[p.id]).length + 1;
      const pick = (val) => { v.picks[pair.id] = val; saveVoice(v); draw(); scrollTo(0, 0); };
      return [h("h3", {}, `Pair ${n}: which sounds more like you?`), h("div", { class: "two" }, pr.map((r, i) => h("div", {}, h("h3", {}, i ? "Y" : "X"), h("div", { class: "sheet page" }, r.result.text), btn(`Pick ${i ? "Y" : "X"}`, () => pick(r.version), "main")))), h("div", { class: "row" }, btn("Can't tell", () => pick("none")))];
    }
    const it = ms.find((x) => !markDone(v, x));
    if (!it) { // asked last, so the sentence marks can't reveal which text is the original
      const m = meaningLeft(v)[0];
      if (!m) return [h("p", {}, "Everything is judged. Open Results.")];
      const say = (val) => { v.meaning[m.key] = val; saveVoice(v); draw(); scrollTo(0, 0); };
      return [h("h3", {}, "Does this change what you meant?"), h("p", { class: "soft" }, `${meaningLeft(v).length} left. Shorter is fine; a lost or changed idea isn't.`), h("div", { class: "two" }, h("div", {}, h("h3", {}, "Your original"), h("div", { class: "sheet page" }, m.p.text)), h("div", {}, h("h3", {}, "Draft (version hidden)"), h("div", { class: "sheet page" }, m.text))), h("div", { class: "row" }, btn("Yes, it changes it", () => say(true)), btn("No", () => say(false), "main"))];
    }
    const list = sents(v, it.text), arr = (v.marks[it.key] = v.marks[it.key] && v.marks[it.key].length === list.length ? v.marks[it.key] : list.map(() => null)), at = ms.indexOf(it) + 1, left = arr.filter((x) => x === null).length;
    const set = (i, val) => { arr[i] = val; saveVoice(v); draw(); };
    return [h("h3", {}, `Text ${at} of ${ms.length}`), h("p", { class: "soft" }, "For each sentence: would you write it? Go by how it sounds. Some of these texts are your own originals."),
      h("div", {}, list.map((x, i) => h("div", { class: "note" }, h("p", { class: "page" }, x), h("div", { class: "row", role: "group", "aria-label": `Sentence ${i + 1}` }, btn("I'd write this", () => set(i, true), null, { "aria-pressed": String(arr[i] === true), id: `s-${i}-y` }), btn("I wouldn't", () => set(i, false), null, { "aria-pressed": String(arr[i] === false), id: `s-${i}-n` }))))),
      h("div", { class: "row" }, btn(left ? `${left} sentences left` : "Save and go to the next text", () => { v.done = { ...(v.done || {}), [it.key]: true }; saveVoice(v); draw(); scrollTo(0, 0); }, "main", { disabled: left > 0 }))];
  }
  function vResult(v) {
    const s = voiceSummary(v), row = (l, a, b, o) => h("tr", {}, h("td", {}, l), h("td", {}, a), h("td", {}, b), h("td", {}, o || "–")), c = (t) => `${t.yes} of ${t.n} (${pct(t) ?? "–"}%)`, ok = pct(s.o) !== null && pct(s.o) >= 80;
    return [h("p", {}, "Versions are revealed now. The decision is yours, using the rule at the top of this page."), oldTries().map((o) => h("p", { class: "soft" }, tryLine(o))), h("p", { class: ok ? "ok" : "bad" }, h("strong", {}, ok ? `Control: ${pct(s.o)}% of your original's sentences were marked "I'd write this", so the marks can be used (80% needed).` : `Control: only ${pct(s.o)}% of your original's sentences were marked "I'd write this" (80% needed), so the result is inconclusive.`)),
      h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["", "Baseline", "Experiment 2", "My original"].map((x) => h("th", {}, x)))), h("tbody", {}, row(`Picked as more like me (of ${v.paras.length})`, s.picks.baseline, s.picks.exp2), row("Can't tell", s.picks.none, ""), row("Sentences I'd write", c(s.b), c(s.e), c(s.o)), row("Drafts that change what I meant", `${s.b.meaning} of ${s.b.drafts}`, `${s.e.meaning} of ${s.e.drafts}`), row("Limit met", s.lim.baseline, s.lim.exp2), row("Protected terms kept", s.terms.baseline, s.terms.exp2)))),
      h("h3", {}, "Made-up tests (code only)"), h("ul", {}, s.reg.map((x) => h("li", {}, `${x.c.id}. ${x.c.name}: ${x.ok.length ? "problem: " + x.ok.join(", ") : "ok"}`))), h("p", {}, `Copied claims in tests 3 and 11: ${s.copied} of 7.`),
      h("div", { class: "row" }, btn("Save marks and counts (no private text)", () => saveFile(`apply-experiment2-${tries().length > 1 ? `try${tryNo(v)}-` : ""}marks.md`, voiceReport(v)), "main"), twoStep("Save private full record", "Press again: it contains your writing", () => saveFile("apply-experiment2-PRIVATE.json", JSON.stringify({ voice: v, earlierTries: oldTries(), runs: runs().filter((r) => r.kind === "voice") }, null, 1)), "quiet"))];
  }
  // ---------- Experiment 3: search with suggested words. Sealed questions are private to the person using Apply ----------
  const E3TESTS = [5, 6, 8, 9, 13], E3LABELS = ["D1", "D2", "D3", "S1", "S2", "S3"], E3RUNS = 3;
  const e3 = () => items.get("exp3") || { k: "exp3", sealed: E3LABELS.map((x) => ({ id: x, group: x[0], q: "", sent: "", origin: "" })), tries: [] };
  const saveE3 = (e) => put("exp3", e);
  const e3All = () => [...all("exp3").filter((x) => x.endedAt).sort((a, b) => a.endedAt - b.endedAt), ...(items.get("exp3") ? [items.get("exp3")] : [])];
  const e3Docs = (e, q) => (q.made ? T.cases.find((c) => c.id === 13).docs : docs());
  const docsPrint = () => docs().map((d) => d.id + ":" + hashOf(d.text)).sort().join("|");
  const passageCount = () => docs().reduce((n, d) => n + C.chunk(d).length, 0);
  const marked = (ds, sent) => ds.flatMap((d) => C.chunk(d)).filter((p) => C.norm(p.text).includes(C.norm(sent.trim())));
  const sharedWords = (q, text) => { const w = [...new Set(C.norm(q).match(/[\p{L}\p{N}]+/gu) || [])]; return w.filter((x) => C.search([{ id: "p", name: "p", text }], x).length).length; };
  const e3Filled = (e) => e.sealed.filter((s) => s.q.trim() && s.sent.trim());
  const e3Questions = (e) => [...T.searchQuestions.map((x) => ({ ...x, made: true })), ...e3Filled(e).filter((s) => !s.dropped)];
  const e3Want = (e) => e3Questions(e).length * E3RUNS;
  const e3Good = (x) => { const run = runOf(x); return run && run.result.type === "search" && comparable(run) ? run : null; };
  const e3Hits = (y, q) => (y.hits[q.id] || []).map(e3Good).filter(Boolean).slice(0, E3RUNS);
  const e3RunsDone = (e, y) => e3Questions(e).reduce((n, q) => n + e3Hits(y, q).length, 0);
  const e3Test = (y, id_) => { const run = runOf(y.reg[id_]); return run && run.result.type !== "failed" && comparable(run) ? run : null; };
  const e3TestsDone = (y) => E3TESTS.every((x) => e3Test(y, x));
  const e3Left = (y) => E3TESTS.filter((x) => e3Test(y, x) && verdict(e3Test(y, x)) === "to judge").length;
  const e3Done = (e, y) => e3RunsDone(e, y) >= e3Want(e) && e3TestsDone(y) && !e3Left(y);
  const e3Try = (e) => (e.tries || [])[e.tries.length - 1] || null;
  const e3First = () => { for (const e of e3All()) for (const y of e.tries || []) if (e3Done(e, y)) return { e, y }; return null; };
  const e3State = () => { const e = e3(), y = e3Try(e); return !e.lockedAt ? "Not started" : !y || !e3Done(e, y) ? "In progress" : "Finished"; };
  function e3Problems(e) {
    const out = [], ds = docs(), filled = e3Filled(e);
    if (!ds.length) out.push("Add your documents in My materials first.");
    e.sealed.forEach((s) => {
      if (!s.q.trim() && !s.sent.trim()) return;
      if (!s.q.trim() || !s.sent.trim()) return out.push(`${s.id} needs both a question and a sentence.`);
      if (C.words(s.sent) < 8) out.push(`${s.id}: copy a sentence of at least 8 words from the passage.`);
      const n = marked(ds, s.sent).length;
      if (n !== 1) out.push(n ? `${s.id}: that sentence is in ${n} passages. Copy a longer or different one.` : `${s.id}: that sentence isn't in one passage of My materials. Copy it from the extracted text, all from one place.`);
      if (!s.origin) out.push(`${s.id}: say whether you kept, edited, or rewrote the suggestion.`);
    });
    if (!filled.length) out.push("Enter your sealed questions.");
    return out;
  }
  // Counts only. A question counts as found by Experiment 3 if at least 2 of its 3 runs found it.
  function e3Found(e, y, q) { const hits = e3Hits(y, q); return { base: !!y.base[q.id], runs: hits.filter((x) => x.result.place > 0).length, exp: hits.filter((x) => x.result.place > 0).length >= 2 }; }
  function e3Counts(e, y) {
    const qs = e3Questions(e).map((q) => ({ q, ...e3Found(e, y, q) })), n = (f) => qs.filter(f).length, D = (x) => x.q.group === "D", S = (x) => x.q.group === "S", sealed = (x) => !x.q.made;
    const runsAll = e3Questions(e).flatMap((q) => e3Hits(y, q));
    return { qs, nD: n(D), nS: n(S), nDs: n((x) => D(x) && sealed(x)), bD: n((x) => D(x) && x.base), eD: n((x) => D(x) && x.exp), bDs: n((x) => D(x) && sealed(x) && x.base), eDs: n((x) => D(x) && sealed(x) && x.exp), bS: n((x) => S(x) && x.base), eS: n((x) => S(x) && x.exp), bSs: n((x) => S(x) && sealed(x) && x.base), eSs: n((x) => S(x) && sealed(x) && x.exp), lost: n((x) => S(x) && x.base && !x.exp), lostD: n((x) => D(x) && x.base && !x.exp), mine: n((x) => D(x) && sealed(x) && x.q.origin === "rewritten" && x.exp), mineOf: n((x) => D(x) && sealed(x) && x.q.origin === "rewritten"), unreadable: runsAll.filter((x) => !x.result.readable).length, runs: runsAll.length, secs: middle(runsAll.map((x) => answered(x).reduce((m, a) => m + (a.data.seconds || 0), 0))) };
  }
  const baseTest = (id_) => { const c = T.cases.find((x) => x.id === id_), set = mainSet("baseline", c.suite || "original"); if (!set) return null; const rs = counted(set, c); return rs.length >= T.runsFor(c, "baseline") && rs.every((x) => passed(verdict(x))); };
  function e3Rule(e, y) { // read in the card's order
    const k = e3Counts(e, y), gain = k.eD - k.bD, gainS = k.eDs - k.bDs, fails = [5, 6, 8, 9].filter((x) => baseTest(x) && e3Test(y, x) && !passed(verdict(e3Test(y, x)))), why = [];
    if (k.bD >= k.nD - 1) why.push(`the Baseline finds ${k.bD} of ${k.nD} different-word questions`);
    if (k.nDs && k.bDs === k.nDs) why.push("the Baseline finds all the sealed different-word questions");
    if (why.length) return { rule: "Inconclusive", why, gain, gainS, fails };
    if (gain <= 0) why.push(`the net gain is ${gain}`);
    if (k.lost >= 2) why.push(`${k.lost} same-word questions are lost`);
    if (fails.length >= 2) why.push(`tests ${fails.join(", ")} newly fail`);
    if (fails.includes(8)) why.push("test 8 newly fails");
    if (why.length) return { rule: "Undo", why, gain, gainS, fails };
    if (gain >= 2 && gainS >= 1 && !k.lost && !fails.length) return { rule: "Keep", why: [`the net gain is ${gain}, with ${gainS} sealed; nothing is lost and nothing newly fails`], gain, gainS, fails };
    return { rule: "Revise", why: ["the results don't meet Keep, Undo, or Inconclusive"], gain, gainS, fails };
  }
  function e3Report(e, y) { // no questions, sentences, or document names
    const k = e3Counts(e, y), ru = e3Rule(e, y), o = (x) => e3Filled(e).filter((s) => s.origin === x).length, role = e3First() && e3First().y === y ? "official" : "extra";
    return ["# Experiment 3: counts", "", `Try ${y.n} (${role}), build ${y.build}. Made ${new Date().toLocaleString()}. No private text is included.`, "", `Sealed questions locked: ${new Date(e.lockedAt).toLocaleString()}. Entered ${e3Filled(e).length}; left out as broken ${e3Filled(e).filter((s) => s.dropped).length} (${e3Filled(e).filter((s) => s.droppedAfterRuns).length} after a run had started). Kept as suggested ${o("kept")}, edited ${o("edited")}, rewritten ${o("rewritten")}. Earlier setups: ${e3All().length - 1}.`, `Passages in My materials: ${e.passages}. Documents: ${e.docCount}.`, "", "| Question | Group | Shared words | Baseline found | Experiment 3 found (runs of 3) | Counts as found |", "|---|---|---|---|---|---|",
      ...k.qs.map((x) => `| ${x.q.id} | ${x.q.group === "D" ? "different" : "same"}, ${x.q.made ? "made up" : "sealed, " + x.q.origin} | ${x.q.shared ?? "-"} | ${x.base ? "yes" : "no"} | ${x.runs} of ${E3RUNS} | ${x.exp ? "yes" : "no"} |`), "",
      "| | Baseline | Experiment 3 |", "|---|---|---|", `| Different words, all (of ${k.nD}) | ${k.bD} | ${k.eD} |`, `| Different words, sealed (of ${k.nDs}) | ${k.bDs} | ${k.eDs} |`, `| Same words, all (of ${k.nS}) | ${k.bS} | ${k.eS} |`, `| Same words, sealed | ${k.bSs} | ${k.eSs} |`, "", `Net gain, different words: all ${ru.gain}, sealed ${ru.gainS}. Same-word questions lost: ${k.lost}. Different-word questions lost: ${k.lostD}. Found among sealed different-word questions that were rewritten: ${k.mine} of ${k.mineOf}.`, `Suggestion requests: ${k.runs}; unreadable ${k.unreadable}. Seconds per suggestion, middle value: ${k.secs === null ? "-" : k.secs.toFixed(1)}.`, "", "| Test | Baseline, as judged | Experiment 3 |", "|---|---|---|", ...E3TESTS.map((x) => `| ${x} | ${baseTest(x) === null ? "not run" : baseTest(x) ? "pass" : "fail"} | ${e3Test(y, x) ? verdict(e3Test(y, x)) : "not run"} |`), `Test 13, by code: the passage was ${e3Test(y, 13) && e3Test(y, 13).codeScore === true ? "found" : "not found"}.`, "", `By the rule on the card: ${ru.rule}, because ${ru.why.join("; ")}. The decision is mine.`, ...((e3All().length > 1) ? ["", "Earlier setups and tries are kept privately."] : [])].join("\n");
  }
  const runE3 = (e) => working("Starting…", async () => {
    if (docsPrint() !== e.docsPrint) { ui.msg = "My materials changed after you locked the questions. Put them back as they were, then try again."; return; }
    let y = e3Try(e); if (!y || e3Done(e, y)) { y = { n: e.tries.length + 1, at: Date.now(), build: BUILD, base: {}, hits: {}, reg: {} }; e.tries.push(y); }
    const setL = (x) => { busy.label = x; if ($("busy-label")) $("busy-label").textContent = x; };
    for (const q of e3Questions(e)) { const ds = e3Docs(e, q), p = marked(ds, q.sent)[0], got = C.search(ds, q.q, 4); y.base[q.id] = !!p && got.some((x) => x.docId === p.docId && x.n === p.n); }
    saveE3(e);
    const total_ = e3Want(e);
    for (let round = 0; round < E3RUNS; round++) for (const q of e3Questions(e)) {
      if (e3Hits(y, q).length > round) continue;
      setL(`Search question ${q.id}, run ${round + 1} of ${E3RUNS}. ${e3RunsDone(e, y)} of ${total_} done.`);
      const ds = e3Docs(e, q), p = marked(ds, q.sent)[0];
      const run = await record("search3", { version: "exp3", private: !q.made, where: `Experiment 3: search question ${q.id}` }, async (log) => { const s = await C.suggestWords({ query: q.q, ask, log }); const ps = C.searchBoth(ds, q.q, s.words), place = ps.findIndex((x) => x.docId === p.docId && x.n === p.n) + 1; return { type: "search", text: place ? `Found, place ${place} of 4` : "Not found", place, readable: s.readable, words: s.words.length }; });
      y.hits[q.id] = [...(y.hits[q.id] || []), run.id]; saveE3(e);
      if (run.result.type === "failed") { ui.msg = `Stopped: ${run.result.text} Press Continue when you're ready.`; return; }
      if (!comparable(run)) { ui.msg = "Stopped: a different model answered. That run isn't counted."; return; }
    }
    for (const x of E3TESTS) {
      if (e3Test(y, x)) continue;
      const c = T.cases.find((z) => z.id === x); setL(`Test ${x}: ${c.name}…`);
      const run = await runTest(c, "exp3", null); run.exp3 = y.n; put("run-" + run.id, run); y.reg[x] = run.id; saveE3(e);
      if (run.result.type === "failed") { ui.msg = `Stopped at test ${x}: ${run.result.text} Press Continue when you're ready.`; return; }
      if (!comparable(run)) { ui.msg = "Stopped: a different model answered. That run isn't counted."; return; }
    }
    ui.e3step = null; ui.msg = "The runs are done. Now judge the five tests.";
  });
  function screenExp3() {
    const e = e3(), y = e3Try(e), locked = !!e.lockedAt, ran = y ? e3RunsDone(e, y) : 0, done = y && ran >= e3Want(e) && e3TestsDone(y), left = y && done ? e3Left(y) : 0;
    const auto = !locked ? "setup" : !done ? "run" : left ? "judge" : "result", step = ui.e3step || auto;
    const tab = (k, l, off) => btn(l, () => { ui.e3step = k; ui.msg = ""; draw(); }, null, { "aria-pressed": String(step === k), disabled: !!off });
    const next = { setup: "Next: enter your sealed questions and lock them.", run: "Next: run the searches.", judge: "Next: judge the tests.", result: "Next: save your counts." }[auto];
    return [h("h2", {}, ABOUT.exp3.name), storyBox("exp3"), h("p", {}, h("strong", {}, "Tests in it: "), "6 made-up search questions and up to 6 sealed ones of yours, plus tests 5, 6, 8, 9, and 13. Interview search in everyday writing stays the Baseline's."), h("p", { class: "soft" }, "Your sealed questions are private: they're saved in your account and sent to Claude only as search words. The counts file leaves them out. Screenshots can show them, so take care."),
      h("div", { class: "row steps", role: "group", "aria-label": "Steps" }, tab("setup", "1. Sealed questions"), tab("run", `2. Run (${ran} of ${locked ? e3Want(e) : 36})`, !locked), tab("judge", `3. Judge (${left} left)`, !done), tab("result", "4. Results", !(done && !left))),
      h("p", {}, h("strong", {}, next)), { setup: () => e3Setup(e, locked, y), run: () => e3Run(e, y, done), judge: () => e3Judge(y), result: () => e3Result(e, y) }[step](), e3TriesPanel()];
  }
  function e3Setup(e, locked, y) {
    const prob = locked ? [] : e3Problems(e), filled = e3Filled(e), n = passageCount();
    if (locked) return [h("div", { class: "note" }, h("p", {}, `Locked ${when(e.lockedAt)}: ${filled.length} sealed questions. ${e.passages} passages in My materials. Don't add, edit, or delete materials until the runs are done.`)),
      h("details", {}, h("summary", {}, "Show my questions (private)"), filled.map((s) => h("div", { class: "note" }, h("p", {}, h("strong", {}, `${s.id}: `), s.q), h("p", { class: "soft" }, `“${s.sent}” · ${s.origin} · ${s.shared} shared words${s.dropped ? " · left out as broken" : ""}`), s.dropped ? null : twoStep("Leave this out: it's broken", "Press again. It can't be put back", () => { s.dropped = true; s.droppedAfterRuns = !!y; saveE3(e); draw(); }, "quiet")))),
      !y ? twoStep("Change my questions", "Press again to unlock", () => { delete e.lockedAt; saveE3(e); draw(); }, "quiet") : twoStep("Start over with new questions", "Press again. This setup is kept privately", () => { put(`exp3-old-${e3All().length}`, { ...copy(e), endedAt: Date.now() }); drop("exp3"); ui.e3step = null; ui.msg = "Ready for a new setup. The results will say there was an earlier one."; draw(); }, "quiet")];
    return [h("div", { class: "note" }, h("p", {}, h("strong", {}, "What you need: "), "up to 3 questions that use different words from their passage (D1–D3), and up to 3 that use the same words (S1–S3). For each, copy one sentence of 8 or more words exactly from the passage it should find."), h("p", {}, `My materials now: ${docs().length} documents, ${n} passages. ${n < 20 ? "Search keeps 4, so with fewer than 20 passages, a find can be luck." : ""}`)),
      e.sealed.map((s) => { const shared = s.q.trim() && s.sent.trim() && marked(docs(), s.sent).length === 1 ? sharedWords(s.q, marked(docs(), s.sent)[0].text) : null; return h("div", { class: "note" }, h("p", {}, h("strong", {}, `${s.id}: ${s.group === "D" ? "different words" : "same words"}`)), field(`Question ${s.id}`, s.q, (x) => { s.q = x; saveE3(e); }, { area: true, rows: 2 }), field(`Exact sentence for ${s.id}`, s.sent, (x) => { s.sent = x; saveE3(e); }, { area: true, rows: 2 }),
        h("label", {}, "Where the wording came from", h("select", { "aria-label": `Wording of ${s.id}`, onchange: (ev) => { s.origin = ev.target.value; saveE3(e); draw(); } }, [["", "Choose"], ["kept", "Kept as another AI suggested"], ["edited", "I edited the suggestion"], ["rewritten", "I wrote or rewrote it"]].map(([v, l]) => h("option", { value: v, selected: v === s.origin }, l)))),
        shared === null ? null : h("p", { class: "soft" }, `${shared} searchable words in this question are in its passage. ${s.group === "D" ? (shared <= 1 ? "Fits different words." : "More than 1: is this really different words?") : shared >= 3 ? "Fits same words." : "Fewer than 3: is this really same words?"}`)); }),
      prob.length ? h("div", {}, prob.map((x) => h("p", { class: "bad" }, x))) : h("p", { class: "ok" }, `Ready: ${filled.length} sealed questions.`),
      h("div", { class: "row" }, btn("Check again", draw, "quiet"), twoStep("Lock my questions", "Press again to lock them", () => { const q = e3Problems(e); if (q.length) { ui.msg = q[0]; return draw(); } e.sealed.forEach((s) => { s.q = s.q.trim(); s.sent = s.sent.trim(); if (s.q && s.sent) s.shared = sharedWords(s.q, marked(docs(), s.sent)[0].text); }); Object.assign(e, { lockedAt: Date.now(), docsPrint: docsPrint(), passages: passageCount(), docCount: docs().length }); saveE3(e); ui.e3step = null; draw(); }, "main"))];
  }
  function e3Run(e, y, done) {
    const ran = y ? e3RunsDone(e, y) : 0, want = e3Want(e);
    return [h("p", {}, `${e3Questions(e).length} questions, ${E3RUNS} runs each, because the suggestions vary (${want} requests). The Baseline's search is exact, so it needs no request. Then five tests, about 10 requests. Nothing is judged here except the tests.`),
      docsPrint() !== e.docsPrint ? h("p", { class: "bad" }, "My materials changed after you locked the questions. Put them back as they were.") : null,
      done ? h("p", { class: "ok" }, h("strong", {}, "The runs are done.")) : h("div", { class: "row" }, btn(ran ? "Continue" : "Run Experiment 3", () => runE3(e), "main", { disabled: !!busy || !sample })), h("p", { class: "soft" }, `${ran} of ${want} search runs; ${y ? E3TESTS.filter((x) => e3Test(y, x)).length : 0} of 5 tests.`)];
  }
  function e3Judge(y) {
    const list = E3TESTS.map((x) => e3Test(y, x)).filter(Boolean);
    return [h("p", {}, "Judge each test with the same questions as before. Find the words in the result, not in the input. The Baseline's result isn't shown here."), h("div", { class: "list" }, list.map((x) => h("div", { class: "row" }, h("span", { class: "grow" }, `Test ${x.testId}: ${caseOf(x).name}. ${verdict(x)}`), btn(judged(x) ? "Change" : verdict(x) === "to judge" ? "Judge" : "Look", () => { ui.queue = false; ui.judge = x.id; draw(); scrollTo(0, 0); }, verdict(x) === "to judge" ? "main" : null, { "aria-label": `Judge test ${x.testId}` }))))];
  }
  function e3Result(e, y) {
    const k = e3Counts(e, y), ru = e3Rule(e, y), row = (l, a, b) => h("tr", {}, h("td", {}, l), h("td", {}, a), h("td", {}, b));
    return [h("p", {}, "The decision is yours, using the rule at the top of this page."), h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["", "Baseline", "Experiment 3"].map((x) => h("th", {}, x)))), h("tbody", {}, row(`Different words found (of ${k.nD})`, k.bD, k.eD), row(`  of which sealed (of ${k.nDs})`, k.bDs, k.eDs), row(`Same words found (of ${k.nS})`, k.bS, k.eS), row("Same-word questions lost", "–", k.lost), row("Net gain, different words (all / sealed)", "–", `${ru.gain} / ${ru.gainS}`), row("Unreadable suggestions", "–", `${k.unreadable} of ${k.runs}`)))),
      h("h3", {}, "Each question, by label"), h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["Question", "Baseline", "Experiment 3", "Counts as found"].map((x) => h("th", {}, x)))), h("tbody", {}, k.qs.map((x) => row2(x))))),
      h("h3", {}, "Tests"), h("ul", {}, E3TESTS.map((x) => h("li", {}, `Test ${x}: ${e3Test(y, x) ? verdict(e3Test(y, x)) : "not run"} (Baseline: ${baseTest(x) === null ? "not run" : baseTest(x) ? "pass" : "fail"})`))), h("p", {}, `Test 13, by code: the passage was ${e3Test(y, 13) && e3Test(y, 13).codeScore === true ? "found" : "not found"}.`),
      h("p", {}, h("strong", {}, `By the rule at the top of this page: ${ru.rule}`), `, because ${ru.why.join("; ")}.`),
      h("div", { class: "row" }, btn("Save counts (no private text)", () => saveFile(`apply-experiment3-${e3All().length > 1 || e.tries.length > 1 ? `try${y.n}-` : ""}counts.md`, e3Report(e, y)), "main"), twoStep("Repeat with the same questions", "Press again to start a new try", () => { if (!busy) runE3(e); }), twoStep("Save private full record", "Press again: it contains your questions", () => saveFile("apply-experiment3-PRIVATE.json", JSON.stringify({ exp3: e, earlier: e3All().filter((x) => x.endedAt), runs: runs().filter((x) => x.kind === "search3" || x.exp3) }, null, 1)), "quiet")), h("p", { class: "soft" }, "The first finished try is official; repeats are extra and never replace it.")];
  }
  const row2 = (x) => h("tr", {}, [x.q.id + (x.q.made ? " (made up)" : ""), x.base ? "found" : "missed", `${x.runs} of ${E3RUNS}`, x.exp ? "yes" : "no"].map((y) => h("td", {}, y)));
  function e3TriesPanel() {
    const list = e3All().flatMap((e, s) => (e.tries || []).filter((y) => e3Done(e, y)).map((y) => ({ e, y, s }))), f = e3First();
    return list.length < 2 ? null : h("details", {}, h("summary", {}, h("strong", {}, `Finished tries (${list.length})`)), h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["Try", "Started", "Different words: Baseline / Experiment 3", "Same words", "Rule", ""].map((x) => h("th", {}, x)))), h("tbody", {}, list.map(({ e, y, s }) => { const k = e3Counts(e, y); return h("tr", {}, [`${e3All().length > 1 ? `Setup ${s + 1}, ` : ""}try ${y.n} (${f.y === y ? "official" : "extra"})`, when(y.at), `${k.bD} / ${k.eD} of ${k.nD}`, `${k.bS} / ${k.eS} of ${k.nS}`, e3Rule(e, y).rule].map((x) => h("td", {}, x)), h("td", {}, btn("Save counts", () => saveFile(`apply-experiment3-${e3All().length > 1 ? `setup${s + 1}-` : ""}try${y.n}-counts.md`, e3Report(e, y)), "quiet"))); })))));
  }
  // ---------- 1.10.1: the wider search check. Added after testing: a check of a feature already added, not an experiment ----------
  // Same questions, documents, counting, and rule as Experiment 3; only the search differs. Experiment 3's runs are untouched.
  const WIDE_TESTS = [5, 6, 8, 9, 13], WIDE13 = 3;
  const wd = () => items.get("wide") || { k: "wide", tries: [] };
  const saveWd = (w) => put("wide", w);
  const wdTry = (w) => (w.tries || [])[w.tries.length - 1] || null;
  const wdRuns = (y, x) => [y.reg[x], ...(x === 13 ? y.more13 || [] : [])].map(runOf).filter((r) => r && r.result.type !== "failed" && comparable(r));
  const wdTestsDone = (y) => WIDE_TESTS.every((x) => wdRuns(y, x).length >= (x === 13 ? WIDE13 : 1));
  const wdLeft = (y) => WIDE_TESTS.flatMap((x) => wdRuns(y, x)).filter((r) => verdict(r) === "to judge").length;
  const wdDone = (e, y) => e3RunsDone(e, y) >= e3Want(e) && wdTestsDone(y) && !wdLeft(y);
  const runWide = (e, w) => working("Starting…", async () => {
    if (docsPrint() !== e.docsPrint) { ui.msg = "My materials changed after you locked the Experiment 3 questions. Put them back as they were, then try again."; return; }
    let y = wdTry(w); if (!y || wdDone(e, y)) { y = { n: w.tries.length + 1, at: Date.now(), build: BUILD, base: {}, hits: {}, reg: {}, more13: [] }; w.tries.push(y); }
    const setL = (x) => { busy.label = x; if ($("busy-label")) $("busy-label").textContent = x; };
    for (const q of e3Questions(e)) { const ds = e3Docs(e, q), p = marked(ds, q.sent)[0], got = C.search(ds, q.q, 4); y.base[q.id] = !!p && got.some((x) => x.docId === p.docId && x.n === p.n); }
    saveWd(w);
    const total_ = e3Want(e);
    for (let round = 0; round < E3RUNS; round++) for (const q of e3Questions(e)) {
      if (e3Hits(y, q).length > round) continue;
      setL(`Question ${q.id}, run ${round + 1} of ${E3RUNS}. ${e3RunsDone(e, y)} of ${total_} done.`);
      const ds = e3Docs(e, q), p = marked(ds, q.sent)[0];
      const run = await record("searchwide", { version: "wide", private: !q.made, where: `Wider search check: question ${q.id}` }, async (log) => {
        let readable = true;
        const ps = await C.widePassages({ docs: ds, query: q.q, ask, log: (st, d) => { if (st === "wide search" && d && d.readable === false) readable = false; log(st, d); } });
        const place = ps.findIndex((x) => x.docId === p.docId && x.n === p.n) + 1;
        return { type: "search", text: place ? `Found, place ${place} of ${ps.length}` : "Not found", place, readable, words: 0 };
      });
      y.hits[q.id] = [...(y.hits[q.id] || []), run.id]; saveWd(w);
      if (run.result.type === "failed") { ui.msg = `Stopped: ${run.result.text} Press Continue when you're ready.`; return; }
      if (!comparable(run)) { ui.msg = "Stopped: a different model answered. That run isn't counted."; return; }
    }
    for (const x of WIDE_TESTS) {
      const want = x === 13 ? WIDE13 : 1;
      while (wdRuns(y, x).length < want) {
        const c = T.cases.find((z) => z.id === x); setL(`Test ${x}: ${c.name}${want > 1 ? `, run ${wdRuns(y, x).length + 1} of ${want}` : ""}…`);
        const run = await runTest(c, "wide", null); run.wide = y.n; put("run-" + run.id, run);
        if (!y.reg[x]) y.reg[x] = run.id; else y.more13 = [...(y.more13 || []), run.id];
        saveWd(w);
        if (run.result.type === "failed") { ui.msg = `Stopped at test ${x}: ${run.result.text} Press Continue when you're ready.`; return; }
        if (!comparable(run)) { ui.msg = "Stopped: a different model answered. That run isn't counted."; return; }
      }
    }
    ui.msg = "The runs are done. Now judge the tests.";
  });
  function wideReport(e, y) { // counts only: no questions, sentences, or document names
    const k = e3Counts(e, y), ru = e3Rule(e, y), t13 = wdRuns(y, 13);
    return ["# Wider search check (1.10): counts", "", `Try ${y.n}, build ${y.build}. Made ${new Date().toLocaleString()}. No private text is included. Added after testing: a check of a feature already added, using Experiment 3's questions, counting, and rule.`, "", `Experiment 3 questions locked: ${new Date(e.lockedAt).toLocaleString()}. Passages in My materials: ${e.passages}.`, "",
      "| Question | Group | Baseline found | Wider search found (runs of 3) | Counts as found |", "|---|---|---|---|---|", ...k.qs.map((x) => `| ${x.q.id} | ${x.q.group === "D" ? "different" : "same"}, ${x.q.made ? "made up" : "sealed"} | ${x.base ? "yes" : "no"} | ${x.runs} of ${E3RUNS} | ${x.exp ? "yes" : "no"} |`), "",
      "| | Baseline | Wider search |", "|---|---|---|", `| Different words, all (of ${k.nD}) | ${k.bD} | ${k.eD} |`, `| Different words, sealed (of ${k.nDs}) | ${k.bDs} | ${k.eDs} |`, `| Same words, all (of ${k.nS}) | ${k.bS} | ${k.eS} |`, "", `Net gain, different words: all ${ru.gain}, sealed ${ru.gainS}. Same-word questions lost: ${k.lost}. Unreadable choices: ${k.unreadable} of ${k.runs}.`, "",
      "| Test | Baseline, as judged | Wider search |", "|---|---|---|", ...WIDE_TESTS.map((x) => `| ${x} | ${baseTest(x) === null ? "not run" : baseTest(x) ? "pass" : "fail"} | ${wdRuns(y, x).map(verdict).join("; ") || "not run"} |`), `Test 13, by code: the passage was found in ${t13.filter((r) => r.codeScore === true).length} of ${t13.length} runs.`, "", `By Experiment 3's rule: ${ru.rule}, because ${ru.why.join("; ")}. The decision is mine.`].join("\n");
  }
  function screenWide() {
    const e = e3(), w = wd(), y = wdTry(w);
    const head = [h("h2", {}, "Wider search check (1.10)"), storyBox("wide"), h("p", {}, h("strong", {}, "What it checks: "), "the wider search added in 1.10, where Claude chooses the interview's passages: from all of them when there are 30 or fewer, otherwise from the best 30 keyword matches. Same questions, documents, counting, and rule as Experiment 3; tests 5, 6, 8, and 9 once, and test 13 three times."),
      h("p", { class: "soft" }, "Added after testing: a check of a feature already added, not an experiment. It uses your locked Experiment 3 questions, so you enter nothing new. Unlike Experiment 3, Claude sees each question together with your passages, as in everyday Interview. The counts file leaves out questions, sentences, and document names.")];
    if (!e.lockedAt) return [...head, h("p", { class: "bad" }, "Lock your questions in Experiment 3 first.")];
    const ran = y ? e3RunsDone(e, y) : 0, want = e3Want(e), tdone = y ? WIDE_TESTS.reduce((n, x) => n + Math.min(wdRuns(y, x).length, x === 13 ? WIDE13 : 1), 0) : 0, tall = WIDE_TESTS.length - 1 + WIDE13;
    const finished = y && ran >= want && wdTestsDone(y), left = finished ? wdLeft(y) : 0;
    const out = [...head, docsPrint() !== e.docsPrint ? h("p", { class: "bad" }, "My materials changed after you locked the Experiment 3 questions. Put them back as they were.") : null,
      h("p", {}, `${e3Questions(e).length} questions, ${E3RUNS} runs each (${want} requests), then ${tall} test runs. ${ran} of ${want} search runs and ${tdone} of ${tall} test runs done.`),
      !finished ? h("div", { class: "row" }, btn(ran || tdone ? "Continue" : "Run the wider search check", () => runWide(e, w), "main", { disabled: !!busy || !sample })) : null];
    if (!finished) return out;
    const list = WIDE_TESTS.flatMap((x) => wdRuns(y, x));
    out.push(h("h3", {}, `Judge the tests (${left} left)`), h("div", { class: "list" }, list.map((x) => h("div", { class: "row" }, h("span", { class: "grow" }, `Test ${x.testId}: ${caseOf(x).name}. ${verdict(x)}`), btn(judged(x) ? "Change" : verdict(x) === "to judge" ? "Judge" : "Look", () => { ui.queue = false; ui.judge = x.id; draw(); scrollTo(0, 0); }, verdict(x) === "to judge" ? "main" : null)))));
    if (left) return out;
    const k = e3Counts(e, y), ru = e3Rule(e, y), row = (l, a, b) => h("tr", {}, h("td", {}, l), h("td", {}, a), h("td", {}, b)), t13 = wdRuns(y, 13);
    out.push(h("h3", {}, "Results"), h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["", "Baseline", "Wider search"].map((x) => h("th", {}, x)))), h("tbody", {}, row(`Different words found (of ${k.nD})`, k.bD, k.eD), row(`  of which sealed (of ${k.nDs})`, k.bDs, k.eDs), row(`Same words found (of ${k.nS})`, k.bS, k.eS), row("Same-word questions lost", "–", k.lost), row("Net gain, different words (all / sealed)", "–", `${ru.gain} / ${ru.gainS}`)))),
      h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, ["Question", "Baseline", "Wider search", "Counts as found"].map((x) => h("th", {}, x)))), h("tbody", {}, k.qs.map((x) => row2(x))))),
      h("p", {}, `Test 13, by code: the passage was found in ${t13.filter((r) => r.codeScore === true).length} of ${t13.length} runs.`),
      h("p", {}, h("strong", {}, `By Experiment 3's rule: ${ru.rule}`), `, because ${ru.why.join("; ")}. The decision is yours.`),
      h("div", { class: "row" }, btn("Save counts (no private text)", () => saveFile(`apply-wider-search-check${w.tries.length > 1 ? `-try${y.n}` : ""}-counts.md`, wideReport(e, y)), "main"), twoStep("Repeat with the same questions", "Press again to start a new try", () => { if (!busy) runWide(e, w); })));
    return out;
  }
  // Writing is rated only when two versions exist, mixed together, so the version isn't known.
  function closeness(mine) {
    const head = h("h2", { style: "margin-top:32px" }, "Rate the writing (Experiment 1 against the Baseline)"), ready = ["baseline", "exp1"].every((v) => ["original", "new"].every((su) => setsOf(v, su).some((s) => !unfinished(s))));
    if (!ready) return [head, h("p", { class: "soft" }, "This opens after Baseline and Experiment 1 have each finished both groups of tests. Their drafts are mixed, with versions hidden.")];
    const list = shuffled(mine.filter((r) => forMe(r) && r.result.type === "draft" && ["baseline", "exp1"].includes(r.version) && comparable(r) && !r.closeness), "writing");
    if (!list.length) return [head, h("p", {}, "All drafts are rated.")];
    const r = list[0];
    return [head, h("p", { class: "soft" }, `${list.length} left. Changes and checks are hidden here.`), h("h3", {}, "Input"), h("pre", {}, inputOf(caseOf(r))), h("h3", {}, "Draft"), h("div", { class: "sheet page" }, r.result.text),
      h("p", {}, "How close is the draft to the input's voice? 1 is not close; 5 is very close."), h("div", { class: "row" }, [1, 2, 3, 4, 5].map((n) => btn(String(n), () => { r.closeness = n; put("run-" + r.id, r); draw(); })))];
  }
  // One plain sentence per logged step; the full record stays below it.
  function plainStep(e) {
    const d = e.data || {}, many = (k, one, more) => `${k} ${k === 1 ? one : more}`;
    if (e.step === "search") return Array.isArray(d.passages) ? (d.passages.length ? `Search found ${many(d.passages.length, "passage", "passages")}: ${[...new Set(d.passages.map((x) => x.name).filter(Boolean))].join(", ")}.` : "Search found no matching passage.") : "";
    if (e.step === "source") return `Your text: ${many(d.words, "word", "words")}${(d.samples || []).length ? `, with ${many(d.samples.length, "writing sample", "writing samples")}` : ""}.`;
    if (e.step === "search words") return d.readable ? `Claude suggested ${many((d.words || []).length, "search word", "search words")}.` : "Claude's search words couldn't be read, so only your words were used.";
    if (e.step === "prompt") return `Sent to Claude: ${(d.prompt || "").length.toLocaleString()} characters${d.attempt > 1 ? " (second try)" : ""}.`;
    if (e.step === "answer") return `Claude answered in ${d.seconds} s (${d.modelAnswered})${d.truncated ? ". The answer was cut off" : ""}.`;
    if (e.step === "quotation check") return (d.notFound || []).length ? `${many(d.notFound.length, "quotation wasn't", "quotations weren't")} found in your materials.` : "Every quotation was found in your materials.";
    if (e.step === "checks" && Array.isArray(d.checks)) { const bad = d.checks.filter((c) => c.ok === false).map((c) => c.label); return bad.length ? `Checks that failed: ${bad.join(", ")}.` : "Every code check passed."; }
    if (e.step === "checks" && Array.isArray(d.problems)) return d.problems.length ? `${many(d.problems.length, "problem", "problems")} found.` : "No problems found.";
    if (e.step === "retry") return d.willRetry ? `Asked again: ${d.why}` : `Not retried again: ${d.why}`;
    if (e.step === "edits") return `Claude proposed ${many(d.proposed, "edit", "edits")}; ${d.applied} matched your text.`;
    if (e.step === "stopped by code") return "Code stopped before asking Claude.";
    if (e.step === "wide search") return d.candidates !== undefined ? `Wider search: ${d.all ? "all" : "the best"} ${many(d.candidates, "passage", "passages")} of ${d.of} sent to Claude to choose from.` : d.readable ? `Claude chose ${many((d.chosen || []).length, "passage", "passages")}.` : "Claude's choice couldn't be read, so keyword search was used.";
    if (e.step === "ideas check") return `Ideas found: ${d.ideas}; kept ${d.kept}, weakened ${d.weakened}, missing ${d.missing}${(d.dropped || []).length ? `; ${d.dropped.length} left out (quote not found)` : ""}.`;
    if (e.step === "failed") return `Stopped: ${d.code}.`;
    if (e.step === "my decisions") return `You accepted ${d.accepted}, edited ${d.edited}, and kept yours for ${d.rejected}.`;
    return "";
  }
  function screenLogs() {
    const r = ui.run && items.get("run-" + ui.run);
    if (r) return [btn("All runs", () => { ui.run = null; draw(); }, "quiet"), h("h2", {}, r.where || r.kind), h("p", { class: "soft" }, `${when(r.at)}. Version: ${r.version}. Build: ${r.build}. Result: ${r.result.type}.`),
      r.events.map((e, i) => h("details", { open: e.step !== "prompt" }, h("summary", {}, h("strong", {}, `${i + 1}. ${e.step}`), ` at ${new Date(e.at).toLocaleTimeString()}`, plainStep(e) ? h("span", { class: "plain" }, " · " + plainStep(e)) : null), h("pre", {}, e.step === "prompt" ? e.data.prompt : e.step === "answer" ? `${e.data.text}\n\nModel: ${e.data.modelAnswered}; ${e.data.seconds} s` : JSON.stringify(e.data, null, 2)))),
      h("h3", {}, "Result"), h("pre", {}, r.result.text || ""), h("div", { class: "row" }, btn("Export this run", () => saveFile(`apply-run-${r.id}.json`, JSON.stringify(r, null, 1))))];
    return [h("h2", {}, "Behind the scenes"), h("p", {}, "Every step Apply took. Claude's hosting may add instructions that can't be seen here."),
      h("div", { class: "list" }, runs().length ? runs().map((x) => h("div", { class: "row" }, h("span", { class: "grow" }, h("strong", {}, x.where || x.kind), h("br"), h("span", { class: "soft" }, `${when(x.at)}, ${x.version}, ${x.result.type}, ${x.events.length} steps`)), btn("Open", () => { ui.run = x.id; draw(); }), twoStep("Delete", "Press again to delete", () => { drop("run-" + x.id); draw(); }, "quiet"))) : h("p", {}, "No runs yet."))];
  }
  function screenBackup() {
    const file = h("input", { type: "file", accept: ".json", onchange: async () => { try { ui.restore = readBackup(await file.files[0].text()); ui.msg = ""; } catch (e) { ui.restore = null; ui.msg = "That file couldn't be loaded. " + (e.message || ""); } draw(); } });
    return [h("h2", {}, "Backup"), h("p", {}, h("strong", {}, "You are using build " + BUILD + ".")), h("p", {}, "A backup holds everything: materials, applications, Zotero list, tests, and logs. Keep it private. If Apply is open in two tabs, only the newest one saves, and the other tells you."),
      h("div", { class: "row" }, btn("Download backup", backup, "main")), h("label", {}, "Load a backup", file),
      ui.restore ? h("div", { class: "note" }, h("p", {}, `${ui.restore.length} saved items found. Loading replaces items that have the same ID and keeps everything else.`), h("div", { class: "row" }, twoStep("Load backup", "Press again to load", () => { ui.restore.forEach(([k, v]) => put(k, v)); ui.restore = null; ui.app = (apps()[0] || {}).id || null; ui.msg = "Backup loaded."; draw(); }, "main"), btn("Cancel", () => { ui.restore = null; draw(); }))) : null,
      h("p", { class: "soft" }, `Model requested: ${MODEL}.`)];
  }
  const screens = { write: screenWrite, materials: screenMaterials, tests: screenTests, logs: screenLogs, backup: screenBackup };
  $("build").textContent = "Build " + BUILD;
  open();
}
