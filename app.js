/* ============================================================================
 * Backlot — the production office behind every Cinematic Sites AI client job.
 * Static, client-side only. No API calls, no backend, no accounts.
 * ========================================================================= */

const GATE_HASH = "269fb735c07906ced39acdcc53fd3b40b006fd5c3ff368863059870bc19e9e88";

/* ---------------------------------------------------------------------------
 * Reference data
 * ------------------------------------------------------------------------ */

const NICHES = [
  { key: "restaurant", label: "Restaurant / Café" },
  { key: "hotel", label: "Hotel / Short-Term Rental" },
  { key: "coach", label: "Coach / Consultant" },
  { key: "localservice", label: "Local Service Business" },
  { key: "realestate", label: "Real Estate" },
  { key: "ecommerce", label: "E-commerce / Online Store" },
  { key: "agency", label: "Agency / Freelancer" },
  { key: "saas", label: "SaaS / Tech Startup" },
];

const MODULES = [
  { key: "booking", label: "Appointment / Booking System" },
  { key: "payments", label: "Online Payments" },
  { key: "chatbot", label: "AI Chatbot" },
  { key: "leadcapture", label: "Lead Capture Forms" },
  { key: "gallery", label: "Photo / Video Gallery" },
  { key: "ecommerce", label: "Online Store" },
  { key: "testimonials", label: "Testimonials / Reviews" },
  { key: "blog", label: "Blog / Content Section" },
  { key: "map", label: "Map / Location" },
];

// Weighted rule table: niche x module -> recommendation strength (0-3).
// Modules scored >=2 are pre-ticked when a niche is picked in Scene Brief
// Generator / Structured Brief Compiler.
const NICHE_MODULE_WEIGHTS = {
  restaurant: { booking: 3, payments: 1, chatbot: 2, leadcapture: 1, gallery: 3, ecommerce: 0, testimonials: 3, blog: 1, map: 3 },
  hotel: { booking: 3, payments: 2, chatbot: 2, leadcapture: 1, gallery: 3, ecommerce: 0, testimonials: 3, blog: 1, map: 3 },
  coach: { booking: 3, payments: 1, chatbot: 2, leadcapture: 3, gallery: 1, ecommerce: 0, testimonials: 3, blog: 2, map: 0 },
  localservice: { booking: 3, payments: 1, chatbot: 2, leadcapture: 3, gallery: 2, ecommerce: 0, testimonials: 3, blog: 1, map: 3 },
  realestate: { booking: 2, payments: 0, chatbot: 3, leadcapture: 3, gallery: 3, ecommerce: 0, testimonials: 2, blog: 1, map: 3 },
  ecommerce: { booking: 0, payments: 3, chatbot: 2, leadcapture: 2, gallery: 3, ecommerce: 3, testimonials: 3, blog: 1, map: 0 },
  agency: { booking: 2, payments: 1, chatbot: 2, leadcapture: 3, gallery: 3, ecommerce: 0, testimonials: 3, blog: 2, map: 0 },
  saas: { booking: 1, payments: 3, chatbot: 3, leadcapture: 3, gallery: 1, ecommerce: 0, testimonials: 2, blog: 2, map: 0 },
};

// Weighted mechanism for the Style Descriptor Matcher: niche affinity + audience
// affinity score which style descriptor to recommend.
const STYLE_DESCRIPTORS = [
  { id: "luxe-gold", label: "Luxurious Black & Gold", text: "a luxurious black-and-gold visual style with smooth 3D animations", niches: ["hotel", "realestate", "agency"], audience: ["luxury"] },
  { id: "coastal-minimal", label: "Coastal Minimal", text: "a coastal minimal white-and-blue style with soft depth and gentle motion", niches: ["hotel", "restaurant", "localservice"], audience: ["family", "budget"] },
  { id: "tech-dark", label: "Tech-Forward Dark Mode", text: "a tech-forward dark mode style with neon accent lighting and crisp 3D depth", niches: ["saas", "agency"], audience: ["creative", "corporate"] },
  { id: "warm-rustic", label: "Warm Rustic", text: "a warm rustic earth-tone style with organic textures and subtle motion", niches: ["restaurant", "localservice"], audience: ["family", "budget"] },
  { id: "bold-modern", label: "Bold Modern", text: "a bold modern high-contrast style with punchy color blocks and layered motion", niches: ["ecommerce", "agency"], audience: ["creative"] },
  { id: "soft-elegant", label: "Soft Elegant Pastel", text: "a soft, elegant pastel style with refined typography and gentle 3D transitions", niches: ["coach", "localservice"], audience: ["family", "luxury"] },
  { id: "corporate-navy", label: "Corporate Navy", text: "a corporate navy-and-white style with clean lines and confident motion", niches: ["coach", "realestate", "saas"], audience: ["corporate", "luxury"] },
];

const NICHE_PRICE_MULTIPLIER = {
  restaurant: 1.0, hotel: 1.15, coach: 0.95, localservice: 1.0,
  realestate: 1.15, ecommerce: 1.2, agency: 1.05, saas: 1.1,
};

const TURNAROUND_MULTIPLIER = { rush: 1.25, standard: 1.0, extended: 0.9 };
const TURNAROUND_LABEL = { rush: "Rush — 1 week", standard: "Standard — 2–3 weeks", extended: "Extended — 4+ weeks" };

// Traditional-cost categories, anchored to the ranges Cinematic Sites AI's own
// sales page discloses as what buyers pay piecing a site together the old way.
const TRADITIONAL_COSTS = [
  { id: "developer", label: "Web Designer / Developer", freq: "onetime", low: 500, high: 10000, def: 1500, appliesIf: null },
  { id: "uiux", label: "UI/UX Designer", freq: "onetime", low: 300, high: 3000, def: 600, appliesIf: null },
  { id: "ssl", label: "SSL Certificate", freq: "annual", low: 50, high: 200, def: 75, appliesIf: null },
  { id: "hosting", label: "Website Hosting", freq: "monthly", low: 10, high: 100, def: 20, appliesIf: null },
  { id: "plugins", label: "Premium Plugins & Integrations", freq: "annual", low: 100, high: 1000, def: 200, appliesIf: null },
  { id: "seo", label: "SEO & Optimization Tools", freq: "monthly", low: 30, high: 500, def: 79, appliesIf: null },
  { id: "ecommercePlatform", label: "eCommerce Platform", freq: "monthly", low: 39, high: 299, def: 39, appliesIf: "ecommerce" },
  { id: "booking", label: "Booking & Appointment Software", freq: "monthly", low: 15, high: 100, def: 29, appliesIf: "booking" },
  { id: "chatbot", label: "AI Chatbot Software", freq: "monthly", low: 20, high: 300, def: 49, appliesIf: "chatbot" },
  { id: "payment", label: "Payment Gateway Setup", freq: "onetime", low: 0, high: 300, def: 99, appliesIf: "payments" },
];

const GENERIC_QUESTIONS = [
  "What's the main goal of this website — bookings, sales, leads, or just information?",
  "Who is your ideal customer, and what do they care about most when choosing you?",
  "Do you have existing branding (logo, colors, fonts) I should match, or are we starting fresh?",
  "What's the one thing you want a visitor to do the moment they land on your homepage?",
  "Are there any competitor or inspiration sites whose look you like?",
];

const NICHE_QUESTIONS = {
  restaurant: [
    "Do you want online table reservations built in, or just a phone number?",
    "Should the menu be uploaded as images/PDF, or typed out section by section?",
    "Do you want online ordering/payment, or just menu display?",
  ],
  hotel: [
    "How many room or suite types need their own page?",
    "Do you need a live room-booking calendar, or an inquiry form instead?",
    "Should guest reviews be pulled in automatically or added manually?",
  ],
  coach: [
    "Do you want visitors to book a discovery call directly on the site?",
    "Do you sell any digital products, courses, or programs that need a sales page?",
    "What credentials or results should be front and center to build trust fast?",
  ],
  localservice: [
    "What's your service area, and should that be called out on the site?",
    "Do you want an instant quote/estimate form, or just a contact form?",
    "Do you have before/after photos or project examples to showcase?",
  ],
  realestate: [
    "How many active listings need to be shown, and how often do they change?",
    "Do you want a lead-capture form on every listing page?",
    "Should the site show your personal brand, your brokerage's, or both?",
  ],
  ecommerce: [
    "How many products, and do they have variants (size/color)?",
    "Which payment methods do you need to accept?",
    "Do you need shipping/tax calculation, or is that handled elsewhere?",
  ],
  agency: [
    "Do you want a portfolio/case-study section, and how many projects to start?",
    "Should visitors be able to book a call, or just submit an inquiry form?",
    "Do you need client testimonials or logos of past clients featured?",
  ],
  saas: [
    "What's the core action you want a visitor to take — trial signup, demo request, or purchase?",
    "Do you need a pricing table with multiple tiers?",
    "Is there existing product screenshots or a demo video to feature?",
  ],
};

const KEYWORD_MAP = {
  booking: ["book", "booking", "reservation", "appointment", "schedule"],
  payments: ["pay", "payment", "checkout", "buy", "purchase", "credit card"],
  chatbot: ["chat", "chatbot", "ai assistant", "live chat", "answer questions"],
  leadcapture: ["lead", "contact form", "inquiry", "quote request", "sign up", "get in touch"],
  gallery: ["photo", "gallery", "images", "portfolio", "pictures"],
  ecommerce: ["store", "shop", "product", "cart", "sell online"],
  testimonials: ["review", "testimonial", "rating", "feedback"],
  blog: ["blog", "articles", "news", "content"],
  map: ["map", "location", "address", "directions", "find us"],
};

const CATEGORY_KEYWORDS = {
  Functionality: ["button", "form", "booking", "payment", "chatbot", "link", "broken", "not working", "doesn't work", "error", "checkout"],
  Layout: ["move", "bigger", "smaller", "layout", "section", "spacing", "align", "position", "size", "width", "height"],
  Design: ["color", "font", "style", "dark", "light", "theme", "gold", "logo", "background", "brand", "image"],
  Copy: ["text", "wording", "headline", "copy", "content", "spelling", "typo", "paragraph", "sentence"],
};

/* ---------------------------------------------------------------------------
 * Utilities
 * ------------------------------------------------------------------------ */

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

async function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 1800);
}

function formatSavedAt(iso) {
  return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function money(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

function joinWithAnd(items) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

function copyOutput(outputElId) {
  const el = document.getElementById(outputElId);
  const text = (el.innerText || "").trim();
  if (!text) { showToast("Nothing to copy yet"); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast("Copied")).catch(() => showToast("Could not copy"));
  } else {
    showToast("Could not copy");
  }
}

function autosaveWrite(toolId, payload) {
  try { localStorage.setItem(`backlot_auto_${toolId}`, JSON.stringify(payload)); } catch (e) { /* ignore quota errors */ }
}
function autosaveRead(toolId) {
  try {
    const raw = localStorage.getItem(`backlot_auto_${toolId}`);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

/* ---------------------------------------------------------------------------
 * Gate / theme / tabs
 * ------------------------------------------------------------------------ */

function initGate() {
  const gate = document.getElementById("gate");
  const form = document.getElementById("gateForm");
  const input = document.getElementById("gatePassword");
  const error = document.getElementById("gateError");
  if (gate.classList.contains("is-unlocked")) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const hash = await sha256Hex(input.value.trim());
    if (hash === GATE_HASH) {
      localStorage.setItem("backlot_access", "granted");
      gate.classList.add("is-unlocked");
      error.classList.remove("is-visible");
    } else {
      error.classList.add("is-visible");
      input.value = "";
      input.focus();
    }
  });
}

function initTheme() {
  const toggle = document.getElementById("themeToggle");
  const root = document.documentElement;
  function effectiveTheme() {
    const attr = root.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  toggle.addEventListener("click", () => {
    const next = effectiveTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("backlot_theme", next);
  });
}

function initTabs() {
  const btns = document.querySelectorAll(".tab-btn");
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      btns.forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("is-active"));
      document.getElementById("panel-" + btn.dataset.tab).classList.add("is-active");
    });
  });
}

/* ---------------------------------------------------------------------------
 * Save / reopen helper (one independent history per tool)
 * ------------------------------------------------------------------------ */

function initSaveable({ toolId, listEl, getEntry, applyEntry, max = 50 }) {
  const key = `backlot_saved_${toolId}`;
  const read = () => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } };
  const write = (entries) => { localStorage.setItem(key, JSON.stringify(entries.slice(0, max))); render(); };

  function render() {
    const entries = read();
    if (!entries.length) {
      listEl.innerHTML = `<p class="saved-empty">Nothing saved yet — generate something, then press Save.</p>`;
      return;
    }
    listEl.innerHTML = entries.map((e) => `
      <div class="saved-item" data-id="${e.id}">
        <div class="saved-item-main">
          <div class="saved-item-name">${escapeHtml(e.name)}</div>
          <div class="saved-item-meta">${escapeHtml(e.meta)} · ${formatSavedAt(e.savedAt)}</div>
        </div>
        <div class="saved-actions">
          <button class="ghost-btn" data-act="open" type="button">Open</button>
          <button class="ghost-btn" data-act="delete" type="button">Delete</button>
        </div>
      </div>`).join("");
  }

  listEl.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-act]");
    if (!btn) return;
    const id = btn.closest(".saved-item").dataset.id;
    const entry = read().find((e) => e.id === id);
    if (!entry) return;
    if (btn.dataset.act === "open") {
      applyEntry(entry.payload);
      showToast("Opened");
    } else {
      write(read().filter((e) => e.id !== id));
      showToast("Deleted");
    }
  });

  render();

  return {
    save() {
      const entry = getEntry();
      if (!entry) { showToast("Nothing to save yet"); return; }
      write([{ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), savedAt: new Date().toISOString(), ...entry }, ...read()]);
      showToast("Saved");
    },
  };
}

/* ---------------------------------------------------------------------------
 * Shared job record — a brief built in Storyboard or Callsheet feeds
 * RateFrame's Package Builder and Callsheet's Revision Tracker.
 * ------------------------------------------------------------------------ */

function setCurrentBrief(brief) {
  localStorage.setItem("backlot_currentBrief", JSON.stringify(brief));
  refreshBriefRefs();
}
function getCurrentBrief() {
  try { return JSON.parse(localStorage.getItem("backlot_currentBrief")); } catch (e) { return null; }
}

function refreshBriefRefs() {
  const brief = getCurrentBrief();
  const pbRef = document.getElementById("pbBriefRef");
  const rtRef = document.getElementById("rtBriefRef");
  if (!brief) return;
  const summary = `Active brief: ${brief.name} (${brief.nicheLabel}) — ${brief.moduleCount} module${brief.moduleCount === 1 ? "" : "s"}, ${brief.styleLabel} style.`;
  if (pbRef) {
    pbRef.textContent = summary + " Module count below auto-filled from it.";
    const pbModuleCount = document.getElementById("pbModuleCount");
    const pbNiche = document.getElementById("pbNiche");
    if (pbModuleCount) pbModuleCount.value = brief.moduleCount;
    if (pbNiche && [...pbNiche.options].some((o) => o.value === brief.nicheKey)) pbNiche.value = brief.nicheKey;
  }
  if (rtRef) rtRef.textContent = summary;
}

/* ---------------------------------------------------------------------------
 * Shared helpers: niche/style selects, module checklist, prompt assembly
 * ------------------------------------------------------------------------ */

function populateNicheSelect(sel) {
  sel.innerHTML = NICHES.map((n) => `<option value="${n.key}">${escapeHtml(n.label)}</option>`).join("");
}
function populateStyleSelect(sel) {
  sel.innerHTML = STYLE_DESCRIPTORS.map((s) => `<option value="${s.id}">${escapeHtml(s.label)}</option>`).join("");
}
function recommendedModules(nicheKey) {
  const weights = NICHE_MODULE_WEIGHTS[nicheKey] || {};
  return MODULES.filter((m) => (weights[m.key] || 0) >= 2).map((m) => m.key);
}
function renderModuleChecklist(container, checkedKeys) {
  container.innerHTML = MODULES.map((m) => `
    <label><input type="checkbox" value="${m.key}" ${checkedKeys.includes(m.key) ? "checked" : ""} /> ${escapeHtml(m.label)}</label>
  `).join("");
}
function readCheckedModules(container) {
  return Array.from(container.querySelectorAll("input[type=checkbox]:checked")).map((cb) => cb.value);
}
function nicheLabelOf(key) { const n = NICHES.find((x) => x.key === key); return n ? n.label : key; }
function styleOf(id) { return STYLE_DESCRIPTORS.find((s) => s.id === id) || STYLE_DESCRIPTORS[0]; }

function assemblePrompt({ businessName, nicheLabel, location, offer, moduleLabels, styleText }) {
  const nicheLower = nicheLabel.replace(/\//g, " / ").toLowerCase();
  let sentence1 = `Create a premium cinematic website for a ${nicheLower}`;
  if (businessName) sentence1 += ` called "${businessName}"`;
  if (location) sentence1 += ` in ${location}`;
  sentence1 += ".";
  if (offer) sentence1 = sentence1.slice(0, -1) + `, built around ${offer}.`;
  const sentence2 = moduleLabels.length ? `Add ${joinWithAnd(moduleLabels.map((l) => l.toLowerCase()))}.` : "";
  const sentence3 = `Use ${styleText}.`;
  return [sentence1, sentence2, sentence3].filter(Boolean).join(" ");
}

/* ---------------------------------------------------------------------------
 * STORYBOARD — Style Descriptor Matcher
 * ------------------------------------------------------------------------ */

let currentStyleMatch = null;

function computeStyleMatch() {
  const nicheKey = document.getElementById("smNiche").value;
  const audienceKey = document.getElementById("smAudience").value;
  const scored = STYLE_DESCRIPTORS.map((s) => {
    let score = 1;
    if (s.niches.includes(nicheKey)) score += 2;
    if (s.audience.includes(audienceKey)) score += 2;
    return { ...s, score };
  }).sort((a, b) => b.score - a.score);
  return { nicheKey, audienceKey, results: scored.slice(0, 4) };
}

function tierLabel(score) {
  if (score >= 5) return "Strong match";
  if (score >= 3) return "Good match";
  return "Possible match";
}

function renderStyleMatch(result) {
  const el = document.getElementById("smOutput");
  el.innerHTML = `
    <div class="gen-block"><p class="gen-heading">${escapeHtml(nicheLabelOf(result.nicheKey))} · ${escapeHtml(result.audienceKey)} audience</p></div>
    ${result.results.map((s) => `
      <div class="gen-block">
        <div class="output-head" style="margin-bottom:4px;">
          <span><strong>${escapeHtml(s.label)}</strong> — <span class="badge">${tierLabel(s.score)}</span></span>
          <button class="ghost-btn" type="button" data-style-id="${s.id}">Use This Style</button>
        </div>
        <p class="gen-list" style="margin:0;">${escapeHtml(s.text)}</p>
      </div>
    `).join("")}
  `;
  el.querySelectorAll("button[data-style-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sbStyle = document.getElementById("sbStyle");
      sbStyle.value = btn.dataset.styleId;
      showToast("Style applied to Scene Brief Generator");
    });
  });
}

function applyStyleMatch(payload) {
  document.getElementById("smNiche").value = payload.nicheKey;
  document.getElementById("smAudience").value = payload.audienceKey;
  renderStyleMatch(payload);
}

function initStyleMatcher() {
  populateNicheSelect(document.getElementById("smNiche"));
  const saveable = initSaveable({
    toolId: "stylematch",
    listEl: document.getElementById("smSavedList"),
    getEntry: () => currentStyleMatch ? { name: `${nicheLabelOf(currentStyleMatch.nicheKey)} styles`, meta: currentStyleMatch.audienceKey, payload: currentStyleMatch } : null,
    applyEntry: (payload) => { currentStyleMatch = payload; applyStyleMatch(payload); },
  });
  document.getElementById("smMatch").addEventListener("click", () => {
    currentStyleMatch = computeStyleMatch();
    renderStyleMatch(currentStyleMatch);
    autosaveWrite("stylematch", currentStyleMatch);
  });
  document.getElementById("smSave").addEventListener("click", saveable.save);
  document.getElementById("smCopy").addEventListener("click", () => copyOutput("smOutput"));

  const auto = autosaveRead("stylematch");
  if (auto) { currentStyleMatch = auto; applyStyleMatch(auto); }
}

/* ---------------------------------------------------------------------------
 * STORYBOARD — Scene Brief Generator
 * ------------------------------------------------------------------------ */

let currentSceneBrief = null;

function computeSceneBrief() {
  const businessName = document.getElementById("sbBusinessName").value.trim();
  const nicheKey = document.getElementById("sbNiche").value;
  const location = document.getElementById("sbLocation").value.trim();
  const offer = document.getElementById("sbOffer").value.trim();
  const moduleKeys = readCheckedModules(document.getElementById("sbModules"));
  const moduleLabels = MODULES.filter((m) => moduleKeys.includes(m.key)).map((m) => m.label);
  const styleId = document.getElementById("sbStyle").value;
  const style = styleOf(styleId);
  const nicheLabel = nicheLabelOf(nicheKey);
  const promptText = assemblePrompt({ businessName, nicheLabel, location, offer, moduleLabels, styleText: style.text });
  return {
    businessName, nicheKey, nicheLabel, location, offer,
    moduleKeys, moduleLabels, moduleCount: moduleKeys.length,
    styleId, styleLabel: style.label, promptText,
    name: businessName || nicheLabel,
  };
}

function renderSceneBrief(result) {
  document.getElementById("sbOutput").innerHTML = `
    <div class="gen-stat-row">
      <div class="gen-stat"><div class="gen-stat-label">Modules</div><div class="gen-stat-value">${result.moduleCount}</div></div>
      <div class="gen-stat is-accent"><div class="gen-stat-label">Style</div><div class="gen-stat-value" style="font-size:14px;">${escapeHtml(result.styleLabel)}</div></div>
    </div>
    <p class="gen-prompt">${escapeHtml(result.promptText)}</p>
  `;
}

function applySceneBrief(payload) {
  document.getElementById("sbBusinessName").value = payload.businessName || "";
  document.getElementById("sbNiche").value = payload.nicheKey;
  document.getElementById("sbLocation").value = payload.location || "";
  document.getElementById("sbOffer").value = payload.offer || "";
  renderModuleChecklist(document.getElementById("sbModules"), payload.moduleKeys || []);
  document.getElementById("sbStyle").value = payload.styleId;
  renderSceneBrief(payload);
}

function initSceneBrief() {
  const sbNiche = document.getElementById("sbNiche");
  populateNicheSelect(sbNiche);
  populateStyleSelect(document.getElementById("sbStyle"));
  renderModuleChecklist(document.getElementById("sbModules"), recommendedModules(sbNiche.value));

  sbNiche.addEventListener("change", () => {
    renderModuleChecklist(document.getElementById("sbModules"), recommendedModules(sbNiche.value));
  });

  const saveable = initSaveable({
    toolId: "scenebrief",
    listEl: document.getElementById("sbSavedList"),
    getEntry: () => currentSceneBrief ? { name: currentSceneBrief.name, meta: `${currentSceneBrief.nicheLabel} · ${currentSceneBrief.moduleCount} modules`, payload: currentSceneBrief } : null,
    applyEntry: (payload) => { currentSceneBrief = payload; applySceneBrief(payload); },
  });

  document.getElementById("sbGenerate").addEventListener("click", () => {
    currentSceneBrief = computeSceneBrief();
    renderSceneBrief(currentSceneBrief);
    autosaveWrite("scenebrief", currentSceneBrief);
    setCurrentBrief({ ...currentSceneBrief, source: "storyboard", savedAt: new Date().toISOString() });
  });
  document.getElementById("sbSave").addEventListener("click", saveable.save);
  document.getElementById("sbCopy").addEventListener("click", () => copyOutput("sbOutput"));

  const auto = autosaveRead("scenebrief");
  if (auto) { currentSceneBrief = auto; applySceneBrief(auto); }
}

/* ---------------------------------------------------------------------------
 * STORYBOARD — Module Coverage Checklist
 * ------------------------------------------------------------------------ */

let currentCoverage = null;

function computeCoverage() {
  const askText = document.getElementById("mcAsk").value.trim();
  const selectedKeys = readCheckedModules(document.getElementById("sbModules"));
  const lower = askText.toLowerCase();
  const mentioned = MODULES.filter((m) => (KEYWORD_MAP[m.key] || []).some((kw) => lower.includes(kw)));
  const missing = mentioned.filter((m) => !selectedKeys.includes(m.key));
  const covered = mentioned.filter((m) => selectedKeys.includes(m.key));
  return { askText, missing: missing.map((m) => m.label), covered: covered.map((m) => m.label) };
}

function renderCoverage(result) {
  const el = document.getElementById("mcOutput");
  if (!result.askText) { el.innerHTML = `<p class="output-placeholder">Paste the client's ask and check it against your Scene Brief modules above.</p>`; return; }
  let html = "";
  if (result.missing.length) {
    html += `<div class="gen-block"><p class="gen-heading">Flagged — mentioned but not yet ticked</p><ul class="gen-list">${result.missing.map((l) => `<li><span class="badge is-missing">Missing</span> ${escapeHtml(l)}</li>`).join("")}</ul></div>`;
  } else {
    html += `<div class="gen-block"><p class="gen-heading">Flagged</p><p class="output-placeholder">Nothing flagged — everything the client mentioned is already ticked.</p></div>`;
  }
  if (result.covered.length) {
    html += `<div class="gen-block"><p class="gen-heading">Covered</p><ul class="gen-list">${result.covered.map((l) => `<li><span class="badge is-ok">Covered</span> ${escapeHtml(l)}</li>`).join("")}</ul></div>`;
  }
  el.innerHTML = html;
}

function applyCoverage(payload) {
  document.getElementById("mcAsk").value = payload.askText || "";
  renderCoverage(payload);
}

function initModuleCoverage() {
  const saveable = initSaveable({
    toolId: "coverage",
    listEl: document.getElementById("mcSavedList"),
    getEntry: () => currentCoverage && currentCoverage.askText ? { name: "Coverage check", meta: `${currentCoverage.missing.length} flagged`, payload: currentCoverage } : null,
    applyEntry: (payload) => { currentCoverage = payload; applyCoverage(payload); },
  });
  document.getElementById("mcCheck").addEventListener("click", () => {
    currentCoverage = computeCoverage();
    renderCoverage(currentCoverage);
    autosaveWrite("coverage", currentCoverage);
  });
  document.getElementById("mcSave").addEventListener("click", saveable.save);
  document.getElementById("mcCopy").addEventListener("click", () => copyOutput("mcOutput"));

  const auto = autosaveRead("coverage");
  if (auto) { currentCoverage = auto; applyCoverage(auto); }
}

/* ---------------------------------------------------------------------------
 * RATEFRAME — Package Builder
 * ------------------------------------------------------------------------ */

let lastPackage = null;

function computePackage() {
  const moduleCount = Math.max(0, Math.min(9, parseInt(document.getElementById("pbModuleCount").value, 10) || 0));
  const nicheKey = document.getElementById("pbNiche").value;
  const turnaround = document.getElementById("pbTurnaround").value;

  let tier, base, included;
  if (moduleCount <= 3) { tier = "Starter"; base = 497; included = 3; }
  else if (moduleCount <= 6) { tier = "Growth"; base = 997; included = 6; }
  else { tier = "Premium"; base = 1997; included = 9; }
  const addon = Math.max(0, moduleCount - included) * 75;
  const nicheMult = NICHE_PRICE_MULTIPLIER[nicheKey] || 1.0;
  const turnMult = TURNAROUND_MULTIPLIER[turnaround] || 1.0;
  const price = Math.round(((base + addon) * nicheMult * turnMult) / 5) * 5;

  return { moduleCount, nicheKey, turnaround, tier, base, addon, nicheMult, turnMult, price };
}

function renderPackage(result) {
  document.getElementById("pbOutput").innerHTML = `
    <div class="gen-stat-row">
      <div class="gen-stat"><div class="gen-stat-label">Tier</div><div class="gen-stat-value">${escapeHtml(result.tier)}</div></div>
      <div class="gen-stat is-accent"><div class="gen-stat-label">Quoted price</div><div class="gen-stat-value">${money(result.price)}</div></div>
    </div>
    <div class="gen-block">
      <p class="gen-heading">Breakdown</p>
      <ul class="gen-list">
        <li>Base tier price: ${money(result.base)}</li>
        <li>Extra modules beyond tier baseline: ${money(result.addon)}</li>
        <li>Niche multiplier (${escapeHtml(nicheLabelOf(result.nicheKey))}): ×${result.nicheMult.toFixed(2)}</li>
        <li>Turnaround multiplier (${escapeHtml(TURNAROUND_LABEL[result.turnaround])}): ×${result.turnMult.toFixed(2)}</li>
      </ul>
    </div>
  `;
}

function applyPackage(payload) {
  document.getElementById("pbModuleCount").value = payload.moduleCount;
  document.getElementById("pbNiche").value = payload.nicheKey;
  document.getElementById("pbTurnaround").value = payload.turnaround;
  lastPackage = payload;
  renderPackage(payload);
}

function initPackageBuilder() {
  populateNicheSelect(document.getElementById("pbNiche"));
  refreshBriefRefs();

  const saveable = initSaveable({
    toolId: "package",
    listEl: document.getElementById("pbSavedList"),
    getEntry: () => lastPackage ? { name: `${lastPackage.tier} — ${nicheLabelOf(lastPackage.nicheKey)}`, meta: money(lastPackage.price), payload: lastPackage } : null,
    applyEntry: (payload) => applyPackage(payload),
  });

  document.getElementById("pbBuild").addEventListener("click", () => {
    lastPackage = computePackage();
    renderPackage(lastPackage);
    autosaveWrite("package", lastPackage);
  });
  document.getElementById("pbSave").addEventListener("click", saveable.save);
  document.getElementById("pbCopy").addEventListener("click", () => copyOutput("pbOutput"));

  const auto = autosaveRead("package");
  if (auto) { lastPackage = auto; renderPackage(auto); document.getElementById("pbModuleCount").value = auto.moduleCount; document.getElementById("pbNiche").value = auto.nicheKey; document.getElementById("pbTurnaround").value = auto.turnaround; }
}

/* ---------------------------------------------------------------------------
 * RATEFRAME — Traditional-Cost Comparator
 * ------------------------------------------------------------------------ */

let lastComparison = null;

function renderCostRows() {
  const brief = getCurrentBrief();
  const briefModules = brief ? brief.moduleKeys || [] : [];
  const container = document.getElementById("tcCostList");
  container.innerHTML = TRADITIONAL_COSTS.map((c) => {
    const checked = c.appliesIf ? briefModules.includes(c.appliesIf) : true;
    const freqLabel = c.freq === "onetime" ? "one-time" : c.freq === "monthly" ? "/ month" : "/ year";
    return `
      <div class="cost-row" data-id="${c.id}">
        <input type="checkbox" id="tcRow-${c.id}" ${checked ? "checked" : ""} />
        <label for="tcRow-${c.id}" class="cost-row-label">${escapeHtml(c.label)} <span class="cost-row-freq">${freqLabel}</span></label>
        <input type="number" id="tcVal-${c.id}" min="0" value="${c.def}" />
      </div>`;
  }).join("");
}

function computeComparison() {
  let traditionalTotal = 0;
  const rows = TRADITIONAL_COSTS.map((c) => {
    const checked = document.getElementById(`tcRow-${c.id}`).checked;
    const value = parseFloat(document.getElementById(`tcVal-${c.id}`).value) || 0;
    if (checked) {
      const annualized = c.freq === "monthly" ? value * 12 : value;
      traditionalTotal += annualized;
    }
    return { id: c.id, label: c.label, freq: c.freq, checked, value };
  });
  const packagePrice = lastPackage ? lastPackage.price : null;
  const savings = packagePrice != null ? traditionalTotal - packagePrice : null;
  const savingsPct = savings != null && traditionalTotal > 0 ? Math.round((savings / traditionalTotal) * 100) : null;
  return { rows, traditionalTotal, packagePrice, savings, savingsPct };
}

function renderComparison(result) {
  const el = document.getElementById("tcOutput");
  let html = `<div class="gen-stat-row">
    <div class="gen-stat"><div class="gen-stat-label">Traditional Year-1 cost</div><div class="gen-stat-value">${money(result.traditionalTotal)}</div></div>`;
  if (result.packagePrice != null) {
    html += `<div class="gen-stat"><div class="gen-stat-label">Your package price</div><div class="gen-stat-value">${money(result.packagePrice)}</div></div>
    <div class="gen-stat is-accent"><div class="gen-stat-label">Client saves</div><div class="gen-stat-value">${money(result.savings)}</div></div>`;
  }
  html += `</div>`;
  if (result.packagePrice == null) {
    html += `<p class="output-placeholder">Build a package above to see the savings figure.</p>`;
  } else {
    html += `<p class="gen-list" style="margin:0;">That's roughly <strong>${result.savingsPct}%</strong> less than piecing this together the traditional way in year one.</p>`;
  }
  el.innerHTML = html;
}

function applyComparison(payload) {
  renderCostRows();
  payload.rows.forEach((r) => {
    const cb = document.getElementById(`tcRow-${r.id}`);
    const val = document.getElementById(`tcVal-${r.id}`);
    if (cb) cb.checked = r.checked;
    if (val) val.value = r.value;
  });
  lastComparison = payload;
  renderComparison(payload);
}

function initCostComparator() {
  renderCostRows();
  const saveable = initSaveable({
    toolId: "comparator",
    listEl: document.getElementById("tcSavedList"),
    getEntry: () => lastComparison ? { name: "Cost comparison", meta: lastComparison.savings != null ? `Saves ${money(lastComparison.savings)}` : money(lastComparison.traditionalTotal), payload: lastComparison } : null,
    applyEntry: (payload) => applyComparison(payload),
  });
  document.getElementById("tcCompare").addEventListener("click", () => {
    lastComparison = computeComparison();
    renderComparison(lastComparison);
    autosaveWrite("comparator", lastComparison);
  });
  document.getElementById("tcSave").addEventListener("click", saveable.save);
  document.getElementById("tcCopy").addEventListener("click", () => copyOutput("tcOutput"));

  const auto = autosaveRead("comparator");
  if (auto) applyComparison(auto);
}

/* ---------------------------------------------------------------------------
 * RATEFRAME — Client Quote Generator
 * ------------------------------------------------------------------------ */

let lastQuote = null;

function computeQuote() {
  if (!lastPackage) return null;
  const clientName = document.getElementById("qgClientName").value.trim();
  const businessName = document.getElementById("qgBusinessName").value.trim();
  return {
    clientName, businessName,
    tier: lastPackage.tier, price: lastPackage.price, moduleCount: lastPackage.moduleCount,
    traditionalTotal: lastComparison ? lastComparison.traditionalTotal : null,
    savings: lastComparison ? lastComparison.savings : null,
    savingsPct: lastComparison ? lastComparison.savingsPct : null,
    generatedAt: new Date().toISOString(),
  };
}

function renderQuote(result) {
  const dateStr = new Date(result.generatedAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  document.getElementById("qgOutput").innerHTML = `
    <div class="quote-frame">
      <h3>${escapeHtml(result.businessName || "New Website Project")}</h3>
      <p class="quote-sub">Prepared for ${escapeHtml(result.clientName || "you")} · ${dateStr}</p>
      <div class="quote-row"><span>Package</span><span>${escapeHtml(result.tier)}</span></div>
      <div class="quote-row"><span>Feature modules included</span><span>${result.moduleCount}</span></div>
      <div class="quote-row total"><span>Total investment</span><span>${money(result.price)}</span></div>
      ${result.savings != null ? `<div class="quote-savings">Compared to piecing this together the traditional way (~${money(result.traditionalTotal)} in year one), you're saving approximately ${money(result.savings)} (${result.savingsPct}%).</div>` : ""}
    </div>
  `;
}

function applyQuote(payload) {
  document.getElementById("qgClientName").value = payload.clientName || "";
  document.getElementById("qgBusinessName").value = payload.businessName || "";
  lastQuote = payload;
  renderQuote(payload);
}

function initQuoteGenerator() {
  const saveable = initSaveable({
    toolId: "quote",
    listEl: document.getElementById("qgSavedList"),
    getEntry: () => lastQuote ? { name: lastQuote.businessName || lastQuote.clientName || "Quote", meta: money(lastQuote.price), payload: lastQuote } : null,
    applyEntry: (payload) => applyQuote(payload),
  });
  document.getElementById("qgGenerate").addEventListener("click", () => {
    const built = computeQuote();
    if (!built) { showToast("Build a package first"); return; }
    lastQuote = built;
    renderQuote(built);
    autosaveWrite("quote", built);
  });
  document.getElementById("qgSave").addEventListener("click", saveable.save);
  document.getElementById("qgCopy").addEventListener("click", () => copyOutput("qgOutput"));
  document.getElementById("qgPrint").addEventListener("click", () => window.print());

  const auto = autosaveRead("quote");
  if (auto) applyQuote(auto);
}

/* ---------------------------------------------------------------------------
 * CALLSHEET — Discovery Question Generator
 * ------------------------------------------------------------------------ */

let currentQuestions = null;

function computeQuestions() {
  const nicheKey = document.getElementById("dqNiche").value;
  const questions = GENERIC_QUESTIONS.concat(NICHE_QUESTIONS[nicheKey] || []);
  return { nicheKey, questions };
}

function renderQuestions(result) {
  document.getElementById("dqOutput").innerHTML = `
    <p class="gen-heading">${escapeHtml(nicheLabelOf(result.nicheKey))} discovery script</p>
    <ol class="gen-list">${result.questions.map((q) => `<li>${escapeHtml(q)}</li>`).join("")}</ol>
  `;
}

function applyQuestions(payload) {
  document.getElementById("dqNiche").value = payload.nicheKey;
  renderQuestions(payload);
}

function initDiscoveryQuestions() {
  populateNicheSelect(document.getElementById("dqNiche"));
  const saveable = initSaveable({
    toolId: "discovery",
    listEl: document.getElementById("dqSavedList"),
    getEntry: () => currentQuestions ? { name: `${nicheLabelOf(currentQuestions.nicheKey)} questions`, meta: `${currentQuestions.questions.length} questions`, payload: currentQuestions } : null,
    applyEntry: (payload) => { currentQuestions = payload; applyQuestions(payload); },
  });
  document.getElementById("dqGenerate").addEventListener("click", () => {
    currentQuestions = computeQuestions();
    renderQuestions(currentQuestions);
    autosaveWrite("discovery", currentQuestions);
  });
  document.getElementById("dqSave").addEventListener("click", saveable.save);
  document.getElementById("dqCopy").addEventListener("click", () => copyOutput("dqOutput"));

  const auto = autosaveRead("discovery");
  if (auto) { currentQuestions = auto; applyQuestions(auto); }
}

/* ---------------------------------------------------------------------------
 * CALLSHEET — Structured Brief Compiler
 * ------------------------------------------------------------------------ */

let currentCompiledBrief = null;

function computeCompiledBrief() {
  const businessName = document.getElementById("bcBusinessName").value.trim();
  const nicheKey = document.getElementById("bcNiche").value;
  const location = document.getElementById("bcLocation").value.trim();
  const offer = document.getElementById("bcOffer").value.trim();
  const moduleKeys = readCheckedModules(document.getElementById("bcModules"));
  const moduleLabels = MODULES.filter((m) => moduleKeys.includes(m.key)).map((m) => m.label);
  const styleId = document.getElementById("bcStyle").value;
  const style = styleOf(styleId);
  const nicheLabel = nicheLabelOf(nicheKey);
  const promptText = assemblePrompt({ businessName, nicheLabel, location, offer, moduleLabels, styleText: style.text });
  return {
    businessName, nicheKey, nicheLabel, location, offer,
    moduleKeys, moduleLabels, moduleCount: moduleKeys.length,
    styleId, styleLabel: style.label, promptText,
    name: businessName || nicheLabel,
  };
}

function renderCompiledBrief(result) {
  document.getElementById("bcOutput").innerHTML = `
    <div class="gen-stat-row">
      <div class="gen-stat"><div class="gen-stat-label">Modules</div><div class="gen-stat-value">${result.moduleCount}</div></div>
      <div class="gen-stat is-accent"><div class="gen-stat-label">Style</div><div class="gen-stat-value" style="font-size:14px;">${escapeHtml(result.styleLabel)}</div></div>
    </div>
    <p class="gen-prompt">${escapeHtml(result.promptText)}</p>
  `;
}

function applyCompiledBrief(payload) {
  document.getElementById("bcBusinessName").value = payload.businessName || "";
  document.getElementById("bcNiche").value = payload.nicheKey;
  document.getElementById("bcLocation").value = payload.location || "";
  document.getElementById("bcOffer").value = payload.offer || "";
  renderModuleChecklist(document.getElementById("bcModules"), payload.moduleKeys || []);
  document.getElementById("bcStyle").value = payload.styleId;
  renderCompiledBrief(payload);
}

function initBriefCompiler() {
  const bcNiche = document.getElementById("bcNiche");
  populateNicheSelect(bcNiche);
  populateStyleSelect(document.getElementById("bcStyle"));
  renderModuleChecklist(document.getElementById("bcModules"), recommendedModules(bcNiche.value));

  bcNiche.addEventListener("change", () => {
    renderModuleChecklist(document.getElementById("bcModules"), recommendedModules(bcNiche.value));
  });

  const saveable = initSaveable({
    toolId: "briefcompiler",
    listEl: document.getElementById("bcSavedList"),
    getEntry: () => currentCompiledBrief ? { name: currentCompiledBrief.name, meta: `${currentCompiledBrief.nicheLabel} · ${currentCompiledBrief.moduleCount} modules`, payload: currentCompiledBrief } : null,
    applyEntry: (payload) => { currentCompiledBrief = payload; applyCompiledBrief(payload); },
  });

  document.getElementById("bcCompile").addEventListener("click", () => {
    currentCompiledBrief = computeCompiledBrief();
    renderCompiledBrief(currentCompiledBrief);
    autosaveWrite("briefcompiler", currentCompiledBrief);
    setCurrentBrief({ ...currentCompiledBrief, source: "callsheet", savedAt: new Date().toISOString() });
  });
  document.getElementById("bcSave").addEventListener("click", saveable.save);
  document.getElementById("bcCopy").addEventListener("click", () => copyOutput("bcOutput"));

  const auto = autosaveRead("briefcompiler");
  if (auto) { currentCompiledBrief = auto; applyCompiledBrief(auto); }
}

/* ---------------------------------------------------------------------------
 * CALLSHEET — Revision Request Tracker
 * (Log Revision both computes the categorized suggestion AND commits it to
 * history in one step — this tool IS a running log, so save-on-log is the
 * natural shape rather than a separate Save action; Open/Delete still work
 * exactly like every other tool's history.)
 * ------------------------------------------------------------------------ */

let currentRevision = null;
let revisionSaveable = null;

function categorize(note) {
  const lower = note.toLowerCase();
  let best = "General", bestHits = 0;
  Object.keys(CATEGORY_KEYWORDS).forEach((cat) => {
    const hits = CATEGORY_KEYWORDS[cat].filter((kw) => lower.includes(kw)).length;
    if (hits > bestHits) { best = cat; bestHits = hits; }
  });
  return best;
}

function suggestRePrompt(category, note) {
  const phrasing = {
    Design: "Update the visual design —",
    Copy: "Revise the on-page copy —",
    Layout: "Adjust the layout —",
    Functionality: "Fix or adjust the functionality —",
    General: "Apply this change —",
  };
  return `${phrasing[category]} ${note}`;
}

function computeRevision() {
  const jobName = document.getElementById("rtJobName").value.trim();
  const note = document.getElementById("rtNote").value.trim();
  if (!note) return null;
  const category = categorize(note);
  const suggestion = suggestRePrompt(category, note);
  return { jobName, note, category, suggestion, loggedAt: new Date().toISOString() };
}

function renderRevision(result) {
  document.getElementById("rtOutput").innerHTML = `
    <div class="gen-block"><span class="badge">${escapeHtml(result.category)}</span></div>
    <p class="gen-prompt">${escapeHtml(result.suggestion)}</p>
  `;
}

function applyRevision(payload) {
  document.getElementById("rtJobName").value = payload.jobName || "";
  document.getElementById("rtNote").value = payload.note || "";
  currentRevision = payload;
  renderRevision(payload);
}

function initRevisionTracker() {
  refreshBriefRefs();
  revisionSaveable = initSaveable({
    toolId: "revisions",
    listEl: document.getElementById("rtSavedList"),
    getEntry: () => currentRevision ? { name: `${currentRevision.jobName || "Untitled job"} — ${currentRevision.category}`, meta: currentRevision.note.slice(0, 60), payload: currentRevision } : null,
    applyEntry: (payload) => applyRevision(payload),
  });
  document.getElementById("rtLog").addEventListener("click", () => {
    const built = computeRevision();
    if (!built) { showToast("Enter the client's feedback first"); return; }
    currentRevision = built;
    renderRevision(built);
    autosaveWrite("revisions_last", built);
    revisionSaveable.save();
  });
  document.getElementById("rtCopy").addEventListener("click", () => copyOutput("rtOutput"));

  const auto = autosaveRead("revisions_last");
  if (auto) applyRevision(auto);
}

/* ---------------------------------------------------------------------------
 * Boot
 * ------------------------------------------------------------------------ */

document.addEventListener("DOMContentLoaded", () => {
  initGate();
  initTheme();
  initTabs();

  initStyleMatcher();
  initSceneBrief();
  initModuleCoverage();

  initPackageBuilder();
  initCostComparator();
  initQuoteGenerator();

  initDiscoveryQuestions();
  initBriefCompiler();
  initRevisionTracker();

  refreshBriefRefs();
});
