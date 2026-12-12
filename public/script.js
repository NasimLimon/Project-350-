/* =====================================================
   Software Society, SUST - Frontend & Admin Client
   Connected to Express + MySQL REST API (/api/*)
   ===================================================== */

const ICONS = {
  home: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
  notices: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  events: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  resources: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  gallery: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
  jobs: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
  achievements: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
  committee: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  contact: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>',
  sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  external: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  plus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  upload: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  save: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
  send: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
  logout: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  shield: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  back: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  key: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>'
};

function getPreferredTheme() {
  const saved = localStorage.getItem("ss_theme");
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("ss_theme", theme);
  document.querySelectorAll(".theme-toggle").forEach(btn => {
    const isDark = theme === "dark";
    btn.innerHTML = (isDark ? ICONS.sun : ICONS.moon) + `<span>${isDark ? "Light Mode" : "Dark Mode"}</span>`;
    btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  });
}

applyTheme(getPreferredTheme());

function enhanceShellUI() {
  // Public topbar subtitle + theme toggle
  const topbar = document.querySelector(".topbar");
  if (topbar) {
    const h1 = topbar.querySelector("h1");
    if (h1 && !topbar.querySelector(".topbar-title-wrap")) {
      const wrap = document.createElement("div");
      wrap.className = "topbar-title-wrap";
      h1.parentNode.insertBefore(wrap, h1);
      wrap.appendChild(h1);
      const sub = document.createElement("span");
      sub.className = "topbar-sub";
      sub.textContent = "IICT • Shahjalal University of Science and Technology";
      wrap.appendChild(sub);
    }
    if (!topbar.querySelector(".theme-toggle")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theme-toggle";
      btn.addEventListener("click", () => {
        applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
      });
      topbar.appendChild(btn);
    }
  }

  // Admin header icon + theme toggle
  const adminHeader = document.querySelector("header");
  if (adminHeader) {
    const logo = adminHeader.querySelector(".logo");
    if (logo && !logo.querySelector("svg")) {
      logo.innerHTML = ICONS.shield + "<span>" + esc(logo.textContent) + "</span>";
    }
    if (!adminHeader.querySelector(".theme-toggle")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theme-toggle";
      btn.addEventListener("click", () => {
        applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
      });
      const badge = adminHeader.querySelector(".admin-meta");
      if (badge) adminHeader.insertBefore(btn, badge.nextSibling);
      else adminHeader.appendChild(btn);
    }
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn && !logoutBtn.querySelector("svg")) {
      logoutBtn.innerHTML = ICONS.logout + "<span>Logout</span>";
      if (!document.getElementById("change-pass-btn")) {
        const passBtn = document.createElement("a");
        passBtn.href = "#";
        passBtn.id = "change-pass-btn";
        passBtn.innerHTML = ICONS.key + "<span>Password</span>";
        passBtn.addEventListener("click", e => {
          e.preventDefault();
          openPasswordModal();
        });
        logoutBtn.parentNode.insertBefore(passBtn, logoutBtn);
      }
    }
    adminHeader.querySelectorAll("a[href='index.html']").forEach(a => {
      if (!a.querySelector("svg")) a.innerHTML = ICONS.home + "<span>" + esc(a.textContent) + "</span>";
    });
    adminHeader.querySelectorAll("a[href^='admin-dashboard.html']").forEach(a => {
      if (!a.querySelector("svg")) a.innerHTML = ICONS.back + "<span>" + esc(a.textContent) + "</span>";
    });
  }

  // Nav tabs & admin sidebar icons
  const routeIcons = [
    [/index\.html$/, ICONS.home],
    [/notices\.html|type=Notice/, ICONS.notices],
    [/events\.html|type=Event/, ICONS.events],
    [/resources\.html|admin-resource-upload\.html/, ICONS.resources],
    [/gallery\.html|admin-gallery\.html/, ICONS.gallery],
    [/jobs\.html|type=Job/, ICONS.jobs],
    [/achievements\.html|admin-achievements\.html/, ICONS.achievements],
    [/committee\.html|admin-committee\.html/, ICONS.committee],
    [/contact\.html|admin-messages\.html/, ICONS.contact]
  ];

  document.querySelectorAll(".navbar a, .sidebar a").forEach(a => {
    if (a.querySelector("svg")) return;
    const href = a.getAttribute("href") || "";
    const match = routeIcons.find(([re]) => re.test(href));
    if (match) a.innerHTML = match[1] + "<span>" + esc(a.textContent.trim()) + "</span>";
  });

  // Add icons to static action buttons across public & admin pages
  const buttonIconMap = [
    ["#add-new-link button", ICONS.plus],
    ["#save-draft-btn", ICONS.save],
    ["#publish-btn", ICONS.send],
    ["#resource-upload-btn", ICONS.upload],
    ["#gallery-upload-btn", ICONS.upload],
    ["#album-create-btn", ICONS.plus],
    ["#achievement-save-btn", ICONS.save],
    ["#committee-save-btn", ICONS.save],
    ["#contact-form button[type='submit']", ICONS.send],
    ["#login-form button[type='submit']", ICONS.shield]
  ];
  buttonIconMap.forEach(([sel, icon]) => {
    const btn = document.querySelector(sel);
    if (btn && !btn.querySelector("svg")) {
      btn.innerHTML = icon + "<span>" + esc(btn.textContent.trim()) + "</span>";
    }
  });

  applyTheme(document.documentElement.getAttribute("data-theme") || getPreferredTheme());
}

async function api(url, options = {}) {
  const opts = {
    credentials: "same-origin",
    ...options
  };
  if (opts.body && !(opts.body instanceof FormData) && typeof opts.body === "object") {
    opts.headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(url, opts);
  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json() : null;
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function getSenderInitials(name, email) {
  const source = String(name || email || "?").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getAvatarTone(value) {
  let hash = 0;
  for (const char of String(value || "")) hash = ((hash * 31) + char.charCodeAt(0)) >>> 0;
  return (hash % 5) + 1;
}

function safeUrl(u) {
  u = String(u || "").trim();
  return /^https?:\/\//i.test(u) ? u : "";
}

function bindPhotoPreview(inputId, previewId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!input || !preview) return;
  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (!file) {
      if (preview.dataset.existingSrc) {
        preview.src = preview.dataset.existingSrc;
        preview.style.display = "block";
      } else {
        preview.style.display = "none";
      }
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { preview.src = reader.result; preview.style.display = "block"; };
    reader.readAsDataURL(file);
  });
}

/* ---------- nav active link ---------- */
function highlightNav() {
  const seg = location.pathname.replace(/\/+$/, "").split("/").pop() || "index.html";
  const page = seg.includes(".") ? seg : seg + ".html";
  document.querySelectorAll("header a, .navbar a").forEach(a => {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });
}

/* ---------- shared UI helpers ---------- */
const CAL_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>';
const TROPHY_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>';
const TAG_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1"/></svg>';
const AVATAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.8 3.6-6 8-6s8 2.2 8 6"/></svg>';

const _cache = {
  content: [],
  achievements: [],
  events: [],
  resources: []
};

function rankLabel(r) { return /^\d+$/.test(r) ? "Rank " + r : r; }

function fmtDate(str) {
  if (!str) return "";
  const s = String(str).trim();
  if (/^\d{4}$/.test(s)) return s;
  const isoDay = /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : s;
  const d = new Date(isoDay + "T00:00:00");
  return isNaN(d.getTime()) ? s : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function fmtBytes(bytes) {
  const n = Number(bytes);
  if (!n || n <= 0) return "";
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1).replace(/\.0$/, "") + " KB";
  return (n / (1024 * 1024)).toFixed(1).replace(/\.0$/, "") + " MB";
}

function eventStart(i) { return new Date(i.date + "T" + (i.time || "00:00")); }
function eventEnd(i) {
  const s = eventStart(i);
  if (i.time) return new Date(s.getTime() + (parseFloat(i.duration) || 2) * 3600000);
  return new Date(i.date + "T23:59:59");
}
function eventState(i) {
  const n = Date.now();
  if (n < eventStart(i).getTime()) return "upcoming";
  if (n < eventEnd(i).getTime()) return "live";
  return "past";
}
function durText(h) {
  const n = parseFloat(h);
  return n ? n + (n === 1 ? " hour" : " hours") : "";
}
function linkBtn(i, label) {
  const u = safeUrl(i.link);
  return u ? `<a class="ss-btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${ICONS.external}<span>${label}</span></a>` : "";
}

/* ---------- modal ---------- */
function openModal(html) {
  closeModal();
  const m = document.createElement("div");
  m.className = "ss-modal";
  m.innerHTML = `<div class="ss-modal-box"><button type="button" class="ss-close" aria-label="Close">×</button>${html}</div>`;
  m.addEventListener("click", e => { if (e.target === m || e.target.classList.contains("ss-close")) closeModal(); });
  document.body.appendChild(m);
}
function closeModal() {
  const m = document.querySelector(".ss-modal");
  if (m) m.remove();
}
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
document.addEventListener("click", e => {
  const t = e.target.closest("[data-open]");
  if (t) openDetail(t.dataset.open, t.dataset.id);
});

function openPasswordModal() {
  openModal(`<div class="det-wrap single"><div>
    <span class="pill-red">ADMIN ACCOUNT</span>
    <h2 class="det-title">Change Password</h2>
    <form id="change-pass-form" onsubmit="return false;" style="background:transparent;border:none;padding:0;box-shadow:none;max-width:420px;">
      <label style="color:#cbd5e1;">Current password</label>
      <input type="password" id="cp-current" required>
      <label style="color:#cbd5e1;">New password (min 6 characters)</label>
      <input type="password" id="cp-new" minlength="6" required>
      <label style="color:#cbd5e1;">Confirm new password</label>
      <input type="password" id="cp-confirm" minlength="6" required>
      <p id="cp-status" class="status-msg"></p>
      <button type="submit" id="cp-submit-btn" class="btn-submit">${ICONS.save}<span>Update Password</span></button>
    </form>
  </div></div>`);

  const form = document.getElementById("change-pass-form");
  form.addEventListener("submit", async () => {
    const cur = document.getElementById("cp-current").value;
    const nw = document.getElementById("cp-new").value;
    const cf = document.getElementById("cp-confirm").value;
    const st = document.getElementById("cp-status");
    const btn = document.getElementById("cp-submit-btn");
    st.textContent = "";
    st.className = "status-msg";
    if (nw !== cf) {
      st.textContent = "New passwords do not match.";
      st.className = "status-msg error";
      return;
    }
    btn.disabled = true;
    try {
      await api("/api/auth/change-password", {
        method: "POST",
        body: { currentPassword: cur, newPassword: nw }
      });
      form.reset();
      st.textContent = "Password updated successfully.";
      st.className = "status-msg success";
    } catch (err) {
      st.textContent = err.message;
      st.className = "status-msg error";
    } finally {
      btn.disabled = false;
    }
  });
}

async function openDetail(kind, id) {
  if (kind === "Achievement") {
    const a = _cache.achievements.find(x => String(x.id) === String(id));
    if (!a) return;
    const chips = [a.venue, a.teams ? a.teams + (+a.teams === 1 ? " Team" : " Teams") : "", a.rank ? rankLabel(a.rank) : ""].filter(Boolean);
    const hl = [];
    if (a.venue) hl.push("Hosted at " + a.venue);
    if (a.teams) hl.push(a.teams + " team(s) participated");
    if (a.rank) hl.push("Result: " + rankLabel(a.rank));
    openModal(`<div class="det-wrap">
      <div>${a.date ? `<div class="det-year">${esc(a.date.slice(0, 4))}</div>` : ""}
        <h2 class="det-title">${esc(a.title)}</h2>
        ${a.name ? `<p class="det-by">${esc(a.name)}</p>` : ""}
        <div class="det-chips">${chips.map(c => `<span class="det-chip">${esc(c)}</span>`).join("")}</div>
        ${a.date ? `<p class="det-date">${CAL_SVG} ${fmtDate(a.date)}</p>` : ""}
      </div>
      <div>${a.photo ? `<img class="det-photo" src="${esc(a.photo)}" alt="">` : ""}
        ${a.desc ? `<div class="det-text">${esc(a.desc)}</div>` : ""}
        ${hl.length ? `<div class="det-hl"><h4>Highlights</h4><ul>${hl.map(h => `<li>${esc(h)}</li>`).join("")}</ul></div>` : ""}
        ${(a.tags || []).length ? `<div class="tags">${a.tags.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
      </div></div>`);
    return;
  }

  let i = _cache.content.find(x => String(x.id) === String(id));
  if (!i) {
    try { i = await api(`/api/content/${encodeURIComponent(id)}`); } catch { return; }
  }
  const chips = [
    fmtDate(i.date) + (i.time ? ", " + eventStart(i).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : ""),
    durText(i.duration),
    i.venue,
    i.company
  ].filter(Boolean);
  openModal(`<div class="det-wrap single"><div>
    <span class="pill-red">${esc(kind.toUpperCase())}</span>
    <h2 class="det-title">${esc(i.title)}</h2>
    <div class="det-chips">${chips.map(c => `<span class="det-chip">${esc(c)}</span>`).join("")}</div>
    ${i.img ? `<img class="notice-det-photo" src="${esc(i.img)}" alt="${esc(i.title)}">` : ""}
    ${i.desc ? `<div class="det-text" style="margin-top:18px">${esc(i.desc)}</div>` : ""}
    <div class="ss-foot" style="padding:18px 0 0">${linkBtn(i, kind === "Job" ? "Apply" : "Visit")}</div>
  </div></div>`);
}

/* ---------- home page ---------- */
async function renderHome() {
  const noticeEl = document.getElementById("home-notice-card");
  const eventEl = document.getElementById("home-event-card");
  const achEl = document.getElementById("home-achievements-grid");
  const galEl = document.getElementById("home-gallery-grid");
  if (!noticeEl && !eventEl && !achEl && !galEl) return;

  try {
    const data = await api("/api/home");
    _cache.content = [data.latestNotice, data.featuredEvent].filter(Boolean);
    _cache.achievements = Array.isArray(data.recentAchievements) ? data.recentAchievements : [];

    if (noticeEl) {
      noticeEl.innerHTML = data.latestNotice
        ? noticeCard(data.latestNotice)
        : '<p class="dark-empty">No notices posted yet.</p>';
    }
    if (eventEl) {
      const eventTitleEl = document.getElementById("home-event-title");
      if (eventTitleEl && data.featuredEvent) {
        const st = eventState(data.featuredEvent);
        eventTitleEl.textContent = st === "past" ? "Recent Event" : st === "live" ? "Happening Now" : "Upcoming Event";
      }
      eventEl.innerHTML = data.featuredEvent
        ? eventCard(data.featuredEvent)
        : '<p class="dark-empty">No events posted yet.</p>';
    }

    if (achEl) {
      achEl.innerHTML = _cache.achievements.length
        ? `<div class="ss-grid">${_cache.achievements.map(achCard).join("")}</div>`
        : '<p class="dark-empty">No achievements recorded yet.</p>';
    }

    if (galEl) {
      const photos = Array.isArray(data.featuredPhotos) ? data.featuredPhotos : [];
      galEl.innerHTML = photos.length
        ? photos.map(p => `<a class="home-photo-card" href="gallery.html${p.albumSlug ? "#" + esc(p.albumSlug) : ""}"><img src="${esc(p.src)}" alt="${esc(p.title)}" loading="lazy"><span>${esc(p.albumTitle || p.title)}</span></a>`).join("")
        : '<p class="empty">No photos available yet.</p>';
    }

    startCountdowns();

    if (data.stats) {
      const achNum = document.getElementById("stat-ach-num");
      const comNum = document.getElementById("stat-com-num");
      if (achNum && data.stats.achievementsCount != null) achNum.textContent = data.stats.achievementsCount;
      if (comNum && data.stats.committeeTerms != null) comNum.textContent = data.stats.committeeTerms;
    }
  } catch (err) {
    if (noticeEl) noticeEl.innerHTML = `<p class="dark-empty">${esc(err.message)}</p>`;
    if (eventEl) eventEl.innerHTML = `<p class="dark-empty">${esc(err.message)}</p>`;
    if (achEl) achEl.innerHTML = `<p class="dark-empty">${esc(err.message)}</p>`;
    if (galEl) galEl.innerHTML = `<p class="empty">${esc(err.message)}</p>`;
  }
}

/* ---------- events (countdown cards) ---------- */
function eventCard(i) {
  const st = eventState(i), s = eventStart(i);
  const when = fmtDate(i.date) + (i.time ? ", " + s.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "");
  const dur = durText(i.duration);
  const dot = st === "upcoming" ? "up" : st === "live" ? "live" : "past";
  const status = st === "upcoming"
    ? `<div class="countdown" data-target="${s.getTime()}">${["Days", "Hours", "Minutes", "Seconds"].map(l => `<div><b>0</b><span>${l}</span></div>`).join("")}</div>`
    : `<div class="ss-status ${st}">${st === "live" ? "● Happening now" : "Event completed"}</div>`;
  return `<div class="ss-card">
    ${i.img ? `<div class="notice-photo"><img src="${esc(i.img)}" alt="${esc(i.title)}" loading="lazy"></div>` : ""}
    <div class="ss-head"><div class="ss-head-row"><span class="dot dot-${dot}"></span><span class="pill-red">EVENT</span>${i.venue ? `<span class="chip">${esc(i.venue)}</span>` : ""}</div>
      <h3 class="ss-title">${esc(i.title)}</h3></div>
    <div class="ss-body">
      <div class="ss-meta"><div><div class="ss-label">Starts</div><div class="ss-value">${esc(when)}</div><div class="ss-sub">${s.toLocaleDateString("en-US", { weekday: "long" })}</div></div>
        ${dur ? `<div class="right"><div class="ss-label">Duration</div><div class="ss-value">${dur}</div></div>` : ""}</div>
      ${status}
      ${i.desc ? `<p class="ss-desc">${esc(i.desc)}</p>` : ""}
    </div>
    <div class="ss-foot"><button type="button" class="ss-btn" data-open="Event" data-id="${esc(i.id)}">${ICONS.eye}<span>View Details</span></button>${linkBtn(i, "Visit")}</div>
  </div>`;
}

let _cdTimer = null;
function startCountdowns() {
  if (_cdTimer) { clearInterval(_cdTimer); _cdTimer = null; }
  const els = document.querySelectorAll(".countdown[data-target]");
  if (!els.length) return;
  const tick = () => {
    let flipped = false;
    els.forEach(el => {
      const d = +el.dataset.target - Date.now();
      if (d <= 0) { flipped = true; return; }
      const s = Math.floor(d / 1000);
      const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      el.querySelectorAll("b").forEach((b, k) => b.textContent = v[k]);
    });
    if (flipped) {
      clearInterval(_cdTimer);
      _cdTimer = null;
      if (document.getElementById("event-list")) drawEventsFromCache();
      if (document.getElementById("home-event-card")) renderHome();
    }
  };
  tick();
  _cdTimer = setInterval(tick, 1000);
}

function drawEventsFromCache() {
  const el = document.getElementById("event-list");
  if (!el) return;
  const items = _cache.events;
  if (!items.length) { el.innerHTML = '<p class="dark-empty">No events posted yet.</p>'; return; }
  const up = items.filter(i => eventState(i) !== "past").sort((a, b) => eventStart(a) - eventStart(b));
  const past = items.filter(i => eventState(i) === "past").sort((a, b) => eventStart(b) - eventStart(a));
  el.innerHTML =
    (up.length ? `<h2 class="dark-heading">Upcoming Events</h2><div class="ss-grid">${up.map(eventCard).join("")}</div>` : "") +
    (past.length ? `<h2 class="dark-heading">Past Events</h2><div class="ss-grid">${past.map(eventCard).join("")}</div>` : "");
  startCountdowns();
}

async function renderEvents() {
  const el = document.getElementById("event-list");
  if (!el) return;
  el.innerHTML = '<p class="dark-empty">Loading events...</p>';
  try {
    const items = await api("/api/content?type=Event");
    _cache.events = items;
    _cache.content = items;
    drawEventsFromCache();
  } catch (err) {
    el.innerHTML = `<p class="dark-empty">${esc(err.message)}</p>`;
  }
}

/* ---------- notices & jobs ---------- */
function noticeCard(i) {
  const isNew = Date.now() - new Date(i.date + "T00:00:00").getTime() < 7 * 86400000;
  return `<div class="ss-card">
    ${i.img ? `<div class="notice-photo"><img src="${esc(i.img)}" alt="${esc(i.title)}" loading="lazy"></div>` : ""}
    <div class="ss-head"><div class="ss-head-row"><span class="dot dot-up"></span><span class="pill-red">NOTICE</span>${isNew ? '<span class="chip">NEW</span>' : ""}</div>
      <h3 class="ss-title">${esc(i.title)}</h3></div>
    <div class="ss-body"><div class="ss-date">${CAL_SVG}<span>Last updated: ${fmtDate(i.date)}</span></div>
      ${i.desc ? `<p class="ss-desc">${esc(i.desc)}</p>` : ""}</div>
    <div class="ss-foot"><button type="button" class="ss-btn" data-open="Notice" data-id="${esc(i.id)}">${ICONS.eye}<span>Read Notice</span></button>${linkBtn(i, "Open")}</div>
  </div>`;
}

function jobCard(i) {
  return `<div class="ss-card">
    <div class="ss-head"><div class="ss-head-row"><span class="dot dot-up"></span><span class="pill-red">JOB</span>${i.company ? `<span class="chip">${esc(i.company)}</span>` : ""}</div>
      <h3 class="ss-title">${esc(i.title)}</h3></div>
    <div class="ss-body"><div class="ss-date">${CAL_SVG}<span>Posted: ${fmtDate(i.date)}</span></div>
      ${i.desc ? `<p class="ss-desc">${esc(i.desc)}</p>` : ""}</div>
    <div class="ss-foot"><button type="button" class="ss-btn" data-open="Job" data-id="${esc(i.id)}">${ICONS.eye}<span>View Details</span></button>${linkBtn(i, "Apply")}</div>
  </div>`;
}

async function renderCardList(containerId, type, cardFn) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `<p class="dark-empty">Loading ${type.toLowerCase()}s...</p>`;
  try {
    const items = await api(`/api/content?type=${encodeURIComponent(type)}`);
    _cache.content = items;
    el.innerHTML = items.length
      ? `<div class="ss-grid">${items.map(cardFn).join("")}</div>`
      : `<p class="dark-empty">No ${type.toLowerCase()}s posted yet.</p>`;
  } catch (err) {
    el.innerHTML = `<p class="dark-empty">${esc(err.message)}</p>`;
  }
}

function formatBatchLabel(b) {
  const s = String(b || "").trim();
  if (!s) return "";
  return /^(semester|level|l-\d)/i.test(s) ? s : "Batch " + s;
}

function getResourcePreviewKind(r) {
  const name = String(r.fileName || "").toLowerCase();
  const mime = String(r.mimeType || "").toLowerCase();
  if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (mime.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif)$/.test(name)) return "image";
  if (mime.startsWith("video/") || /\.(mp4|webm)$/.test(name)) return "video";
  if (mime === "text/html" || /\.html?$/.test(name)) return "html";
  if (mime.startsWith("text/") || /\.(py|ipynb|txt|md|json|csv)$/.test(name)) return "text";
  return "unsupported";
}

async function openResourceViewer(id) {
  let r = _cache.resources.find(x => String(x.id) === String(id));
  if (!r) {
    try {
      const all = await api("/api/resources");
      _cache.resources = all;
      r = all.find(x => String(x.id) === String(id));
    } catch { return; }
  }
  if (!r || !r.viewUrl) return;

  const kind = getResourcePreviewKind(r);
  const sizeStr = fmtBytes(r.fileSize);
  const chips = [formatBatchLabel(r.batch), r.fileName, sizeStr].filter(Boolean);
  const canOpenTab = kind !== "unsupported";

  let viewerHtml = "";
  if (kind === "pdf") {
    viewerHtml = `<iframe class="res-viewer-frame" src="${esc(r.viewUrl)}" title="${esc(r.title)}"></iframe>`;
  } else if (kind === "image") {
    viewerHtml = `<img class="res-viewer-img" src="${esc(r.viewUrl)}" alt="${esc(r.title)}">`;
  } else if (kind === "video") {
    viewerHtml = `<video class="res-viewer-video" controls preload="metadata" src="${esc(r.viewUrl)}"></video>`;
  } else if (kind === "html") {
    viewerHtml = `<iframe class="res-viewer-frame" sandbox="allow-scripts allow-forms" src="${esc(r.viewUrl)}" title="${esc(r.title)}"></iframe>`;
  } else if (kind === "text") {
    viewerHtml = `<pre class="res-viewer-code" id="res-viewer-code">Loading preview...</pre>`;
  } else {
    const ext = (r.fileName && r.fileName.includes(".")) ? r.fileName.split(".").pop().toUpperCase() : "FILE";
    viewerHtml = `<div class="det-text">Preview is not supported directly in the browser for <strong>${esc(ext)}</strong> files. Use the <strong>Download</strong> button below to save and open this file on your device.</div>`;
  }

  openModal(`<div class="det-wrap single"><div>
    <span class="pill-red">${esc((r.category || "RESOURCE").toUpperCase())}</span>
    <h2 class="det-title">${esc(r.title)}</h2>
    <div class="det-chips">${chips.map(c => `<span class="det-chip">${esc(c)}</span>`).join("")}</div>
    <div class="res-viewer-wrap">${viewerHtml}</div>
    <div class="res-viewer-actions">
      ${canOpenTab ? `<a class="ss-btn ghost" href="${esc(r.viewUrl)}" target="_blank" rel="noopener">${ICONS.external}<span>Open in New Tab</span></a>` : ""}
      ${r.file ? `<a class="ss-btn" href="${esc(r.file)}" download="${esc(r.fileName || r.title)}">${ICONS.download}<span>Download</span></a>` : ""}
    </div>
  </div></div>`);

  if (kind === "text") {
    const pre = document.getElementById("res-viewer-code");
    try {
      const res = await fetch(r.viewUrl, { credentials: "same-origin" });
      if (!res.ok) throw new Error("Failed to load preview.");
      const txt = await res.text();
      if (pre) {
        const limit = 300000;
        pre.textContent = txt.length > limit
          ? txt.slice(0, limit) + "\n\n... [Preview truncated. Download the file for full contents.]"
          : txt;
      }
    } catch (err) {
      if (pre) pre.textContent = err.message || "Could not load preview.";
    }
  }
}

/* ---------- resources ---------- */
const RESOURCE_FOLDER_CATS = [
  { key: "Books", label: "Books", cls: "cat-books" },
  { key: "PYQs", label: "Questions (PYQs)", cls: "cat-pyq" },
  { key: "Slides", label: "Slides", cls: "cat-slides" },
  { key: "Lecture notes", label: "Lecture Notes", cls: "cat-lecture" }
];
const FOLDER_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>';

function renderResourceRow(r) {
  const sizeStr = fmtBytes(r.fileSize);
  return `
  <div class="list-item">
    <span>${esc(r.title)} <small>(${esc(r.category)}, ${esc(formatBatchLabel(r.batch))}${sizeStr ? " • " + sizeStr : ""})</small></span>
    <div class="res-actions">
      ${r.viewUrl ? `<button type="button" class="res-view-btn" data-view-resource="${esc(r.id)}">${ICONS.eye}<span>Open</span></button>` : ""}
      ${r.file ? `<a href="${esc(r.file)}" download="${esc(r.fileName || r.title)}">${ICONS.download}<span>Download</span></a>` : '<a href="#" onclick="return false;" style="opacity:.5">No file</a>'}
    </div>
  </div>`;
}

async function renderResources() {
  const listEl = document.getElementById("resource-list");
  if (!listEl) return;
  const catSel = document.getElementById("filter-category");
  const batchSel = document.getElementById("filter-batch");
  const searchInp = document.getElementById("filter-search");
  const countEl = document.getElementById("resource-count");
  listEl.innerHTML = '<p class="empty">Loading resources...</p>';

  try {
    const data = await api("/api/resources");
    _cache.resources = data;
    const batches = [...new Set(data.map(r => r.batch))].sort();
    catSel.innerHTML = '<option value="">All categories</option>' + RESOURCE_FOLDER_CATS.map(c => `<option value="${c.key}">${c.label}</option>`).join("");
    batchSel.innerHTML = '<option value="">All semesters / batches</option>' + batches.map(b => `<option value="${esc(b)}">${esc(formatBatchLabel(b))}</option>`).join("");

    const params = new URLSearchParams(location.search);
    const initialBatch = params.get("semester") || "";
    const initialCat = params.get("category") || "";
    if (initialBatch && batches.includes(initialBatch)) batchSel.value = initialBatch;
    if (initialCat && RESOURCE_FOLDER_CATS.some(c => c.key === initialCat)) catSel.value = initialCat;

    function syncUrl() {
      const next = new URLSearchParams();
      if (batchSel.value) next.set("semester", batchSel.value);
      if (catSel.value) next.set("category", catSel.value);
      const qs = next.toString();
      const target = location.pathname + (qs ? "?" + qs : "");
      history.replaceState(null, "", target);
    }

    function draw() {
      syncUrl();
      const cat = catSel.value;
      const batch = batchSel.value;
      const query = searchInp ? searchInp.value.trim().toLowerCase() : "";

      // If searching or filtering by category across all semesters, show grouped file results
      if (query || (cat && !batch)) {
        const filtered = data.filter(r =>
          (!cat || r.category === cat) &&
          (!batch || r.batch === batch) &&
          (!query ||
            r.title.toLowerCase().includes(query) ||
            r.batch.toLowerCase().includes(query) ||
            r.category.toLowerCase().includes(query) ||
            (r.fileName || "").toLowerCase().includes(query))
        );
        if (countEl) {
          countEl.textContent = `Showing ${filtered.length} of ${data.length} resources`;
        }
        if (!filtered.length) {
          listEl.innerHTML = '<p class="empty">No resources match this filter.</p>';
          return;
        }
        const groups = new Map();
        filtered.forEach(r => {
          const catInfo = RESOURCE_FOLDER_CATS.find(c => c.key === r.category);
          const groupKey = `${formatBatchLabel(r.batch)} — ${catInfo ? catInfo.label : r.category}`;
          if (!groups.has(groupKey)) groups.set(groupKey, []);
          groups.get(groupKey).push(r);
        });
        let html = "";
        if (batch || cat) {
          html += `<div class="res-breadcrumb">
            <button type="button" class="res-crumb-btn" data-nav-reset="1">${ICONS.back}<span>All Semesters</span></button>
            ${batch ? `<span class="res-crumb-sep">›</span><button type="button" class="res-crumb-btn" data-nav-batch="${esc(batch)}">${esc(formatBatchLabel(batch))}</button>` : ""}
            ${cat ? `<span class="res-crumb-sep">›</span><span class="res-crumb-current">${esc(RESOURCE_FOLDER_CATS.find(c => c.key === cat)?.label || cat)}</span>` : ""}
          </div>`;
        }
        for (const [heading, items] of groups.entries()) {
          html += `<p class="res-group-heading">${esc(heading)} (${items.length})</p>`;
          html += items.map(renderResourceRow).join("");
        }
        listEl.innerHTML = html;
        return;
      }

      // Level 1: No semester selected -> Show separate folder card for each semester
      if (!batch) {
        if (countEl) {
          countEl.textContent = `${batches.length} semester folders • ${data.length} total resources`;
        }
        listEl.innerHTML = batches.length
          ? `<div class="res-folder-grid">${batches.map(b => {
              const items = data.filter(r => r.batch === b);
              const breakdown = RESOURCE_FOLDER_CATS
                .map(c => {
                  const n = items.filter(r => r.category === c.key).length;
                  return n ? `${n} ${c.key === "Lecture notes" ? "Notes" : c.key}` : "";
                })
                .filter(Boolean)
                .join(" • ");
              return `<button type="button" class="res-folder-card" data-open-batch="${esc(b)}">
                <span class="res-folder-ico">${FOLDER_SVG}</span>
                <span class="res-folder-meta">
                  <strong>${esc(formatBatchLabel(b))}</strong>
                  <small>${items.length} file${items.length === 1 ? "" : "s"}${breakdown ? " — " + esc(breakdown) : ""}</small>
                </span>
              </button>`;
            }).join("")}</div>`
          : '<p class="empty">No resources uploaded yet.</p>';
        return;
      }

      // Level 2: Semester selected, no category selected -> Show 4 separate folders (Books, Questions, Slides, Lecture Notes)
      const semItems = data.filter(r => r.batch === batch);
      if (!cat) {
        if (countEl) {
          countEl.textContent = `${formatBatchLabel(batch)} • ${semItems.length} resource${semItems.length === 1 ? "" : "s"}`;
        }
        const breadcrumb = `<div class="res-breadcrumb">
          <button type="button" class="res-crumb-btn" data-nav-reset="1">${ICONS.back}<span>All Semesters</span></button>
          <span class="res-crumb-sep">›</span>
          <span class="res-crumb-current">${esc(formatBatchLabel(batch))}</span>
        </div>`;
        const cards = RESOURCE_FOLDER_CATS.map(c => {
          const count = semItems.filter(r => r.category === c.key).length;
          return `<button type="button" class="res-folder-card ${c.cls}" data-open-cat="${esc(c.key)}"${count === 0 ? " disabled" : ""}>
            <span class="res-folder-ico">${FOLDER_SVG}</span>
            <span class="res-folder-meta">
              <strong>${esc(c.label)}</strong>
              <small>${count} file${count === 1 ? "" : "s"}</small>
            </span>
          </button>`;
        }).join("");
        listEl.innerHTML = `${breadcrumb}<div class="res-folder-grid">${cards}</div>`;
        return;
      }

      // Level 3: Semester + Category selected -> Show files inside that specific folder
      const folderItems = semItems.filter(r => r.category === cat);
      const catMeta = RESOURCE_FOLDER_CATS.find(c => c.key === cat);
      if (countEl) {
        countEl.textContent = `${formatBatchLabel(batch)} › ${catMeta ? catMeta.label : cat} • ${folderItems.length} file${folderItems.length === 1 ? "" : "s"}`;
      }
      const breadcrumb = `<div class="res-breadcrumb">
        <button type="button" class="res-crumb-btn" data-nav-reset="1">${ICONS.back}<span>All Semesters</span></button>
        <span class="res-crumb-sep">›</span>
        <button type="button" class="res-crumb-btn" data-nav-batch="${esc(batch)}">${esc(formatBatchLabel(batch))}</button>
        <span class="res-crumb-sep">›</span>
        <span class="res-crumb-current">${esc(catMeta ? catMeta.label : cat)}</span>
      </div>`;
      listEl.innerHTML = breadcrumb + (folderItems.length
        ? folderItems.map(renderResourceRow).join("")
        : '<p class="empty">No files in this category yet.</p>');
    }

    listEl.addEventListener("click", e => {
      const viewBtn = e.target.closest("[data-view-resource]");
      if (viewBtn) { openResourceViewer(viewBtn.dataset.viewResource); return; }

      const batchBtn = e.target.closest("[data-open-batch]");
      if (batchBtn) {
        batchSel.value = batchBtn.dataset.openBatch;
        catSel.value = "";
        draw();
        return;
      }

      const catBtn = e.target.closest("[data-open-cat]");
      if (catBtn) {
        catSel.value = catBtn.dataset.openCat;
        draw();
        return;
      }

      const navBatch = e.target.closest("[data-nav-batch]");
      if (navBatch) {
        batchSel.value = navBatch.dataset.navBatch;
        catSel.value = "";
        if (searchInp) searchInp.value = "";
        draw();
        return;
      }

      const navReset = e.target.closest("[data-nav-reset]");
      if (navReset) {
        batchSel.value = "";
        catSel.value = "";
        if (searchInp) searchInp.value = "";
        draw();
      }
    });

    catSel.addEventListener("change", draw);
    batchSel.addEventListener("change", draw);
    if (searchInp) searchInp.addEventListener("input", draw);
    draw();
  } catch (err) {
    listEl.innerHTML = `<p class="empty">${esc(err.message)}</p>`;
  }
}

/* ---------- gallery ---------- */
async function renderGalleryPage() {
  const catsEl = document.getElementById("gal-cats");
  const navEl = document.getElementById("gal-nav");
  const extraEl = document.getElementById("gallery-list");
  if (!catsEl || !navEl) return;

  catsEl.innerHTML = '<p class="empty">Loading gallery albums...</p>';
  try {
    const { albums, standalone } = await api("/api/gallery");

    navEl.innerHTML = albums.map(c =>
      `<a href="#${esc(c.slug)}">${esc(c.title)}${c.year ? `<span>${esc(c.year)}</span>` : ""}</a>`
    ).join("");

    catsEl.innerHTML = albums.map(c => `
      <section class="gal-cat" id="${esc(c.slug)}">
        <div class="gal-head">
          ${c.year ? `<span class="gal-year">${esc(c.year)}</span>` : ""}
          <h3>${esc(c.title)}</h3>
          ${c.tagline ? `<p class="gal-tag">${esc(c.tagline)}</p>` : ""}
        </div>
        <div class="gal-body">
          ${c.desc ? `<p class="gal-desc">${esc(c.desc)}</p>` : ""}
          <div class="gal-chips">
            ${c.venue ? `<span>📍 ${esc(c.venue)}</span>` : ""}
            ${c.year ? `<span>📅 ${esc(c.year)}</span>` : ""}
            <span>📷 ${c.photos.length} photos</span>
          </div>
          ${c.photos.length
        ? `<div class="gal-cat-grid">${c.photos.map((p, i) => `<img${i === 0 && c.photos.length > 4 ? ' class="feat"' : ""} src="${esc(p.src)}" alt="${esc(p.title || c.title)}" loading="lazy">`).join("")}</div>`
        : '<div class="gal-soon">Photos coming soon.</div>'}
        </div>
      </section>`).join("");

    if (extraEl) {
      extraEl.innerHTML = standalone.length
        ? standalone.map(g => `<div class="gallery-item" title="${esc(g.title)}"><img src="${esc(g.src)}" alt="${esc(g.title)}" loading="lazy"><span class="gal-cap">${esc(g.title)}${g.batch ? " • " + esc(g.batch) : ""}</span></div>`).join("")
        : "";
      const extraWrap = document.getElementById("gallery-extra-wrap");
      if (extraWrap) extraWrap.style.display = standalone.length ? "block" : "none";
    }

    if (location.hash && location.hash.length > 1) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView({ behavior: "smooth" });
    }
  } catch (err) {
    catsEl.innerHTML = `<p class="empty">${esc(err.message)}</p>`;
  }
}

/* ---------- achievements ---------- */
function achCard(a) {
  const tags = a.tags || [], shown = tags.slice(0, 2), more = tags.length - shown.length;
  return `<div class="ss-card ach-card" data-open="Achievement" data-id="${esc(a.id)}">
    <div class="ach-photo">${a.photo ? `<img src="${esc(a.photo)}" alt="${esc(a.title)}">` : `<span class="ach-ph">${TROPHY_SVG}</span>`}<span class="ach-pill">${TROPHY_SVG}ACHIEVEMENT</span></div>
    <div class="ach-body">
      ${a.date ? `<div class="ss-date">${CAL_SVG}<span>${fmtDate(a.date)}</span></div>` : ""}
      <h3 class="ach-title">${esc(a.title)}</h3>
      ${a.name ? `<p class="ach-by">${esc(a.name)}</p>` : ""}
      ${a.desc ? `<p class="ss-desc">${esc(a.desc)}</p>` : ""}
      ${tags.length ? `<div class="tags"><span class="tag label">${TAG_SVG}TAGS</span>${shown.map(t => `<span class="tag">${esc(t)}</span>`).join("")}${more > 0 ? `<span class="tag">+${more}</span>` : ""}</div>` : ""}
    </div></div>`;
}

async function renderAchievements() {
  const el = document.getElementById("achievement-list");
  if (!el) return;
  el.innerHTML = '<p class="dark-empty">Loading achievements...</p>';
  try {
    const items = await api("/api/achievements");
    _cache.achievements = items;
    const sorted = items.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    el.innerHTML = sorted.length
      ? `<div class="ss-grid">${sorted.map(achCard).join("")}</div>`
      : '<p class="dark-empty">No achievements recorded yet.</p>';
  } catch (err) {
    el.innerHTML = `<p class="dark-empty">${esc(err.message)}</p>`;
  }
}

/* ---------- committee ---------- */
const ROLE_ORDER = [
  "president", "treasurer", "vice president", "general secretary", "assistant general secretary",
  "organizing secretary", "publication secretary", "sports secretary", "assistant organizing secretary",
  "assistant publication secretary", "assistant sports secretary", "executive member"
];
function roleRank(role) {
  const r = String(role || "").toLowerCase().replace(/organising/g, "organizing").replace(/\s+/g, " ").trim();
  const i = ROLE_ORDER.indexOf(r);
  return i >= 0 ? i : ROLE_ORDER.length;
}

function renderCommitteeCards(list) {
  return list
    .map((m, i) => ({ m, i }))
    .sort((a, b) => roleRank(a.m.role) - roleRank(b.m.role) || a.i - b.i)
    .map(x => x.m)
    .map(m => `
      <div class="card profile-card">
        ${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}">` : `<div class="avatar" aria-label="No photo available">${AVATAR_SVG}</div>`}
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.role)}</p>
        ${m.note ? `<p class="member-note">${esc(m.note)}</p>` : ""}
        ${m.email ? `<p><a href="mailto:${esc(m.email)}">${esc(m.email)}</a></p>` : ""}
      </div>
    `).join("");
}

async function renderCommittee() {
  const el = document.getElementById("committee-list");
  if (!el) return;
  el.innerHTML = '<p class="empty">Loading executive committees...</p>';
  try {
    const items = await api("/api/committee");
    if (!items.length) {
      el.innerHTML = '<p class="empty">No committee records yet.</p>';
      return;
    }
    const termOf = m => m.term || "6th Executive Committee";
    const isFirstTerm = t => String(t).trim().toLowerCase() === "1st executive committee";
    const firstTermMembers = items.filter(m => isFirstTerm(termOf(m)));
    const otherItems = items.filter(m => !isFirstTerm(termOf(m)));
    const terms = [...new Set(otherItems.map(termOf))].sort((a, b) => (parseInt(b, 10) || 0) - (parseInt(a, 10) || 0));

    el.innerHTML = terms.map(term => `
      <h3>${esc(term)}</h3>
      <div class="card-grid">${renderCommitteeCards(otherItems.filter(m => termOf(m) === term))}</div>
    `).join("");

    const ec1Section = document.querySelector(".ec1-section");
    if (ec1Section) {
      const existingGrid = ec1Section.querySelector(".ec1-members-grid");
      if (existingGrid) existingGrid.remove();
      if (firstTermMembers.length) {
        const membersWrap = document.createElement("div");
        membersWrap.className = "card-grid ec1-members-grid";
        membersWrap.style.marginBottom = "18px";
        membersWrap.innerHTML = renderCommitteeCards(firstTermMembers);
        const photoGrid = ec1Section.querySelector(".ec1-grid");
        ec1Section.insertBefore(membersWrap, photoGrid || null);
      }
    }
  } catch (err) {
    el.innerHTML = `<p class="empty">${esc(err.message)}</p>`;
  }
}

/* ---------- contact form ---------- */
function bindContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const statusEl = document.getElementById("contact-status");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const subjectEl = document.getElementById("contact-subject");
    const subject = subjectEl ? subjectEl.value.trim() : "";
    const message = document.getElementById("contact-message").value.trim();

    if (statusEl) { statusEl.textContent = ""; statusEl.className = "status-msg"; }
    if (btn) btn.disabled = true;
    try {
      await api("/api/contact", {
        method: "POST",
        body: { name, email, subject, message }
      });
      form.reset();
      if (statusEl) {
        statusEl.textContent = "Thank you! Your message has been received by Software Society, SUST.";
        statusEl.className = "status-msg success";
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message;
        statusEl.className = "status-msg error";
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

/* ================= ADMIN ================= */

async function requireLogin() {
  try {
    const data = await api("/api/auth/me");
    const badge = document.getElementById("admin-user-badge");
    if (badge && data.user) {
      badge.textContent = data.user.full_name || data.user.username || "Society Admin";
    }
    return data.user;
  } catch {
    location.href = "admin-login.html";
    return null;
  }
}

function bindLoginForm() {
  const form = document.getElementById("login-form");
  if (!form) return;
  api("/api/auth/me")
    .then(() => { location.href = "admin-dashboard.html"; })
    .catch(() => { });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const errEl = document.getElementById("login-error");
    errEl.textContent = "";
    try {
      await api("/api/auth/login", { method: "POST", body: { username, password } });
      location.href = "admin-dashboard.html";
    } catch (err) {
      errEl.textContent = err.message || "Invalid username or password.";
    }
  });
}

function bindLogout() {
  const btn = document.getElementById("logout-btn");
  if (!btn) return;
  btn.addEventListener("click", async e => {
    e.preventDefault();
    try { await api("/api/auth/logout", { method: "POST" }); } catch { }
    location.href = "admin-login.html";
  });
}

const ALLOWED_CONTENT_TYPES = ["Notice", "Event", "Job"];
function normalizeContentType(raw) {
  const match = ALLOWED_CONTENT_TYPES.find(t => t.toLowerCase() === String(raw || "").trim().toLowerCase());
  return match || "Notice";
}

/* ---- admin dashboard: notices/events/jobs table ---- */
async function initAdminDashboard() {
  const table = document.getElementById("content-table-body");
  if (!table) return;
  if (!(await requireLogin())) return;

  const type = normalizeContentType(new URLSearchParams(location.search).get("type"));
  const statusFilterEl = document.getElementById("content-status-filter");
  const statsBar = document.getElementById("admin-stats-bar");
  document.querySelectorAll(".tab-link").forEach(t => t.classList.toggle("active", t.dataset.type === type));
  document.getElementById("dashboard-title").textContent = "Manage " + type.toLowerCase() + "s";
  document.getElementById("add-new-link").href = "admin-form.html?type=" + encodeURIComponent(type);

  async function loadStats() {
    if (!statsBar) return;
    try {
      const results = await Promise.allSettled([
        api("/api/content?status=all"),
        api("/api/resources"),
        api("/api/home"),
        api("/api/contact")
      ]);
      const allContent = results[0].status === "fulfilled" ? results[0].value : [];
      const resources = results[1].status === "fulfilled" ? results[1].value : [];
      const homeData = results[2].status === "fulfilled" ? results[2].value : {};
      const messages = results[3].status === "fulfilled" ? results[3].value : [];
      const counts = { Notice: 0, Event: 0, Job: 0 };
      allContent.forEach(c => { if (counts[c.type] != null) counts[c.type] += 1; });
      const unreadCount = messages.filter(m => !m.is_read).length;
      const cards = [
        ["admin-dashboard.html?type=Notice", counts.Notice, "Notices"],
        ["admin-dashboard.html?type=Event", counts.Event, "Events"],
        ["admin-dashboard.html?type=Job", counts.Job, "Jobs"],
        ["admin-resource-upload.html", resources.length, "Resources"],
        ["admin-gallery.html", homeData.stats?.galleryPhotosCount ?? 0, "Gallery Photos"],
        ["admin-achievements.html", homeData.stats?.achievementsCount ?? 0, "Achievements"],
        ["admin-committee.html", homeData.stats?.committeeMembersCount ?? 0, "Committee"],
        ["admin-messages.html", unreadCount, "Unread Messages"]
      ];
      statsBar.innerHTML = cards.map(([href, val, label]) =>
        `<a class="admin-stat-chip" href="${href}"><strong>${esc(val)}</strong><span>${esc(label)}</span></a>`
      ).join("");
    } catch { }
  }

  async function draw() {
    table.innerHTML = '<tr><td colspan="5" class="empty">Loading...</td></tr>';
    try {
      const status = statusFilterEl ? statusFilterEl.value : "all";
      const items = await api(`/api/content?type=${encodeURIComponent(type)}&status=${encodeURIComponent(status)}`);
      table.innerHTML = items.length
        ? items.map(i => `
          <tr>
            <td>${esc(i.title)}</td>
            <td>${esc(i.date)}</td>
            <td><span class="status-pill ${i.status === "Draft" ? "draft" : "pub"}">${esc(i.status || "Published")}</span></td>
            <td>${esc(i.company || i.venue || "-")}</td>
            <td><div class="act-group">
                <a class="act-btn edit" href="admin-form.html?type=${encodeURIComponent(type)}&id=${encodeURIComponent(i.id)}">${ICONS.edit}<span>Edit</span></a>
                <a class="act-btn del" href="#" onclick="deleteContent('${esc(i.id)}'); return false;">${ICONS.trash}<span>Delete</span></a>
            </div></td>
          </tr>`).join("")
        : '<tr><td colspan="5" class="empty">No entries match this filter.</td></tr>';
    } catch (err) {
      table.innerHTML = `<tr><td colspan="5" class="error">${esc(err.message)}</td></tr>`;
    }
  }

  if (statusFilterEl) statusFilterEl.addEventListener("change", draw);

  window.deleteContent = async function (id) {
    if (!confirm("Delete this entry?")) return;
    try {
      await api(`/api/content/${encodeURIComponent(id)}`, { method: "DELETE" });
      draw();
      loadStats();
    } catch (err) {
      alert(err.message);
    }
  };
  loadStats();
  draw();
}

/* ---- admin: add/edit notice/event/job form ---- */
async function initContentForm() {
  const form = document.getElementById("content-form");
  if (!form) return;
  if (!(await requireLogin())) return;

  const $ = x => document.getElementById(x);
  const params = new URLSearchParams(location.search);
  let type = normalizeContentType(params.get("type"));
  const id = params.get("id");

  function syncFields() {
    $("form-title").textContent = (id ? "Edit " : "Add new ") + type.toLowerCase();
    $("type-field").value = type;
    $("company-row").style.display = type === "Job" ? "block" : "none";
    $("event-row").style.display = type === "Event" ? "block" : "none";
    const imageRow = $("image-row");
    if (imageRow) imageRow.style.display = type === "Job" ? "none" : "block";
    const backLink = document.querySelector("header a[href^='admin-dashboard.html']");
    if (backLink) backLink.href = "admin-dashboard.html?type=" + encodeURIComponent(type);
  }
  syncFields();
  bindPhotoPreview("image-field", "image-preview");

  if (id) {
    try {
      const item = await api(`/api/content/${encodeURIComponent(id)}`);
      type = normalizeContentType(item.type || type);
      syncFields();
      $("title-field").value = item.title || "";
      $("desc-field").value = item.desc || "";
      $("date-field").value = item.date || "";
      $("time-field").value = item.time || "";
      $("duration-field").value = item.duration || "";
      $("venue-field").value = item.venue || "";
      $("company-field").value = item.company || "";
      $("link-field").value = item.link || "";
      const preview = $("image-preview");
      if (preview) {
        if (item.img) {
          preview.src = item.img;
          preview.dataset.existingSrc = item.img;
          preview.style.display = "block";
        } else {
          preview.style.display = "none";
          preview.dataset.existingSrc = "";
        }
      }
      const rmWrap = $("image-remove-wrap");
      const rmChk = $("image-remove");
      if (rmWrap) rmWrap.style.display = item.img && type !== "Job" ? "inline-flex" : "none";
      if (rmChk) rmChk.checked = false;
      const badge = $("form-status-badge");
      if (badge) {
        const isDraft = item.status === "Draft";
        badge.textContent = isDraft ? "Draft" : "Published";
        badge.className = "status-pill " + (isDraft ? "draft" : "pub");
        badge.style.display = "inline-block";
      }
    } catch (err) {
      $("form-error").textContent = err.message;
    }
  }

  async function save(publish) {
    let link = $("link-field").value.trim();
    if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
    const title = $("title-field").value.trim();
    const desc = $("desc-field").value.trim();
    const date = $("date-field").value;
    if (!title || !date) { $("form-error").textContent = "Title and date are required."; return; }

    const imageInput = $("image-field");
    const imageFile = type !== "Job" && imageInput && imageInput.files ? imageInput.files[0] : null;
    if (imageFile && imageFile.size > 10 * 1024 * 1024) {
      $("form-error").textContent = "Photo must be under 10 MB.";
      return;
    }

    const fd = new FormData();
    fd.append("type", type);
    fd.append("title", title);
    fd.append("desc", desc);
    fd.append("date", date);
    if (type === "Event") {
      fd.append("time", $("time-field").value);
      fd.append("duration", $("duration-field").value);
      fd.append("venue", $("venue-field").value.trim());
    }
    if (type === "Job") {
      fd.append("company", $("company-field").value.trim());
    }
    fd.append("link", link);
    fd.append("status", publish ? "Published" : "Draft");
    if (imageFile) fd.append("image", imageFile);
    else if (id && type !== "Job" && $("image-remove")?.checked) fd.append("removePhoto", "true");

    $("form-error").textContent = "";
    try {
      if (id) {
        await api(`/api/content/${encodeURIComponent(id)}`, { method: "PUT", body: fd });
      } else {
        await api("/api/content", { method: "POST", body: fd });
      }
      location.href = "admin-dashboard.html?type=" + encodeURIComponent(type);
    } catch (err) {
      $("form-error").textContent = err.message;
    }
  }
  $("save-draft-btn").addEventListener("click", () => save(false));
  $("publish-btn").addEventListener("click", () => save(true));
}

/* ---- admin: resource upload & edit ---- */
async function initResourceAdmin() {
  const form = document.getElementById("resource-form");
  if (!form) return;
  if (!(await requireLogin())) return;

  const fileInput = form.querySelector('input[type="file"]');
  const tbody = document.getElementById("resource-table-body");
  const heading = document.getElementById("res-form-heading");
  const fileLabel = document.getElementById("res-file-label");
  const submitBtn = document.getElementById("resource-upload-btn");
  const cancelBtn = document.getElementById("resource-cancel-btn");
  let editingId = null;
  let itemsCache = [];

  function resetForm() {
    editingId = null;
    document.getElementById("res-title").value = "";
    document.getElementById("res-category").value = "Lecture notes";
    document.getElementById("res-batch").value = "";
    fileInput.value = "";
    document.getElementById("resource-error").textContent = "";
    if (heading) heading.textContent = "Upload resource";
    if (fileLabel) fileLabel.textContent = "Upload file (max 25 MB)";
    if (submitBtn) submitBtn.innerHTML = ICONS.upload + "<span>Upload</span>";
    if (cancelBtn) cancelBtn.style.display = "none";
  }

  async function draw() {
    tbody.innerHTML = '<tr><td colspan="4" class="empty">Loading...</td></tr>';
    try {
      itemsCache = await api("/api/resources");
      tbody.innerHTML = itemsCache.length
        ? itemsCache.map(r => {
          const sizeStr = fmtBytes(r.fileSize);
          return `<tr>
            <td>${esc(r.title)}${sizeStr ? ` <small>(${esc(sizeStr)})</small>` : ""}${r.file ? "" : " <small>(no file)</small>"}</td>
            <td>${esc(r.category)}</td>
            <td>${esc(r.batch)}</td>
            <td><div class="act-group">
              ${r.viewUrl ? `<a class="act-btn dl" href="${esc(r.viewUrl)}" target="_blank" rel="noopener">${ICONS.eye}<span>Open</span></a>` : ""}
              ${r.file ? `<a class="act-btn dl" href="${esc(r.file)}">${ICONS.download}<span>Download</span></a>` : ""}
              <a class="act-btn edit" href="#" onclick="editResource('${esc(r.id)}'); return false;">${ICONS.edit}<span>Edit</span></a>
              <a class="act-btn del" href="#" onclick="deleteResource('${esc(r.id)}'); return false;">${ICONS.trash}<span>Delete</span></a>
            </div></td>
          </tr>`;
        }).join("")
        : '<tr><td colspan="4" class="empty">No resources uploaded yet.</td></tr>';
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="4" class="error">${esc(err.message)}</td></tr>`;
    }
  }

  window.editResource = function (id) {
    const r = itemsCache.find(x => String(x.id) === String(id));
    if (!r) return;
    editingId = id;
    document.getElementById("res-title").value = r.title || "";
    document.getElementById("res-category").value = r.category || "Lecture notes";
    document.getElementById("res-batch").value = r.batch || "";
    fileInput.value = "";
    document.getElementById("resource-error").textContent = "";
    if (heading) heading.textContent = "Edit resource";
    if (fileLabel) fileLabel.textContent = "Replace file (optional, max 25 MB)";
    if (submitBtn) submitBtn.innerHTML = ICONS.save + "<span>Save Changes</span>";
    if (cancelBtn) cancelBtn.style.display = "inline-block";
    form.scrollIntoView({ behavior: "smooth" });
  };

  window.deleteResource = async function (id) {
    if (!confirm("Delete this resource?")) return;
    try {
      await api(`/api/resources/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (String(editingId) === String(id)) resetForm();
      draw();
    } catch (err) {
      alert(err.message);
    }
  };

  if (cancelBtn) cancelBtn.addEventListener("click", resetForm);

  submitBtn.addEventListener("click", async () => {
    const errEl = document.getElementById("resource-error");
    const title = document.getElementById("res-title").value.trim();
    const category = document.getElementById("res-category").value;
    const batch = document.getElementById("res-batch").value.trim();
    const file = fileInput.files[0];

    if (!title || !batch) { errEl.textContent = "File title and batch are required."; return; }
    if (!editingId && !file) { errEl.textContent = "Please select a file to upload."; return; }
    if (file && file.size > 25 * 1024 * 1024) { errEl.textContent = "File must be under 25 MB."; return; }

    const fd = new FormData();
    fd.append("title", title);
    fd.append("category", category);
    fd.append("batch", batch);
    if (file) fd.append("file", file);

    errEl.textContent = "";
    try {
      if (editingId) {
        await api(`/api/resources/${encodeURIComponent(editingId)}`, { method: "PUT", body: fd });
      } else {
        await api("/api/resources", { method: "POST", body: fd });
      }
      resetForm();
      draw();
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
  draw();
}

/* ---- admin: gallery upload & album management ---- */
async function initGalleryAdmin() {
  const form = document.getElementById("gallery-form");
  if (!form) return;
  if (!(await requireLogin())) return;

  const fileInput = form.querySelector('input[type="file"]');
  const albumSel = document.getElementById("gal-album");
  const filterSel = document.getElementById("gal-filter-album");
  const albumListEl = document.getElementById("admin-album-list");
  const grid = document.getElementById("admin-gallery-grid");
  const albHeading = document.getElementById("alb-form-heading");
  const albumFormBtn = document.getElementById("album-create-btn");
  const albumCancelBtn = document.getElementById("album-cancel-btn");
  let albumsCache = [];
  let editingAlbumId = null;

  function resetAlbumForm() {
    editingAlbumId = null;
    ["alb-title", "alb-year", "alb-venue", "alb-tagline", "alb-desc"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const errEl = document.getElementById("album-error");
    if (errEl) errEl.textContent = "";
    if (albHeading) albHeading.textContent = "Create new album";
    if (albumFormBtn) albumFormBtn.innerHTML = ICONS.plus + "<span>Create Album</span>";
    if (albumCancelBtn) albumCancelBtn.style.display = "none";
  }

  async function loadAlbums() {
    try {
      const { albums } = await api("/api/gallery");
      albumsCache = albums;
      const optionsHtml = albums.map(a =>
        `<option value="${esc(a.id)}">${esc(a.title)}${a.year ? ` (${esc(a.year)})` : ""}</option>`
      ).join("");
      if (albumSel) {
        const prev = albumSel.value;
        albumSel.innerHTML = '<option value="">Standalone / Unassigned</option>' + optionsHtml;
        if (prev) albumSel.value = prev;
      }
      if (filterSel) {
        const prev = filterSel.value;
        filterSel.innerHTML = '<option value="">All albums (recent 48)</option><option value="standalone">Standalone / Unassigned</option>' + optionsHtml;
        if (prev) filterSel.value = prev;
      }
      if (albumListEl) {
        albumListEl.innerHTML = albums.length
          ? albums.map(a => `
            <div class="album-row">
              <div class="album-row-meta">
                <strong>${esc(a.title)}${a.year ? ` (${esc(a.year)})` : ""}</strong>
                <small>${esc(a.venue || "SUST")} • ${a.photos ? a.photos.length : 0} photo(s)</small>
              </div>
              <div class="act-group">
                <a class="act-btn edit" href="#" onclick="editAlbum('${esc(a.id)}'); return false;">${ICONS.edit}<span>Edit</span></a>
                <a class="act-btn del" href="#" onclick="deleteAlbum('${esc(a.id)}'); return false;">${ICONS.trash}<span>Delete</span></a>
              </div>
            </div>`).join("")
          : '<p class="empty">No albums created yet.</p>';
      }
    } catch { }
  }

  async function draw() {
    grid.innerHTML = '<p class="empty">Loading...</p>';
    try {
      const filter = filterSel ? filterSel.value : "";
      const url = filter ? `/api/gallery/photos?album_id=${encodeURIComponent(filter)}` : "/api/gallery/photos";
      const items = await api(url);
      const visible = filter ? items : items.slice(0, 48);
      grid.innerHTML = visible.length
        ? visible.map(g => `<div class="gallery-item" title="${esc(g.title)}${g.album_title ? " — " + esc(g.album_title) : ""}">
            <img src="${esc(g.src)}" alt="${esc(g.title)}" loading="lazy">
            <span class="gal-cap">${esc(g.title)}</span>
            <button type="button" class="gal-feat-btn${g.is_featured ? " active" : ""}" title="${g.is_featured ? "Featured on Home (click to unfeature)" : "Feature on Home"}" onclick="toggleFeaturePhoto('${esc(g.id)}', ${!g.is_featured})">${g.is_featured ? "★" : "☆"}</button>
            <button type="button" class="gal-del" title="Delete image" onclick="deleteGallery('${esc(g.id)}')">×</button>
          </div>`).join("")
        : '<p class="empty">No images in this view.</p>';
    } catch (err) {
      grid.innerHTML = `<p class="error">${esc(err.message)}</p>`;
    }
  }

  window.editAlbum = function (id) {
    const a = albumsCache.find(x => String(x.id) === String(id));
    if (!a) return;
    editingAlbumId = id;
    document.getElementById("alb-title").value = a.title || "";
    document.getElementById("alb-year").value = a.year || "";
    document.getElementById("alb-venue").value = a.venue || "";
    document.getElementById("alb-tagline").value = a.tagline || "";
    document.getElementById("alb-desc").value = a.desc || "";
    if (albHeading) albHeading.textContent = "Edit album";
    if (albumFormBtn) albumFormBtn.innerHTML = ICONS.save + "<span>Save Album</span>";
    if (albumCancelBtn) albumCancelBtn.style.display = "inline-block";
    document.getElementById("album-form").scrollIntoView({ behavior: "smooth" });
  };

  window.deleteAlbum = async function (id) {
    if (!confirm("Delete this album? Its photos will become standalone rather than deleted.")) return;
    try {
      await api(`/api/gallery/albums/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (String(editingAlbumId) === String(id)) resetAlbumForm();
      if (filterSel && filterSel.value === String(id)) filterSel.value = "";
      await loadAlbums();
      draw();
    } catch (err) {
      alert(err.message);
    }
  };

  window.toggleFeaturePhoto = async function (id, nextState) {
    try {
      await api(`/api/gallery/photos/${encodeURIComponent(id)}/feature`, {
        method: "PATCH",
        body: { is_featured: nextState }
      });
      draw();
    } catch (err) {
      alert(err.message);
    }
  };

  window.deleteGallery = async function (id) {
    if (!confirm("Delete this image?")) return;
    try {
      await api(`/api/gallery/photos/${encodeURIComponent(id)}`, { method: "DELETE" });
      await loadAlbums();
      draw();
    } catch (err) {
      alert(err.message);
    }
  };

  if (filterSel) filterSel.addEventListener("change", draw);
  if (albumCancelBtn) albumCancelBtn.addEventListener("click", resetAlbumForm);

  if (albumFormBtn) {
    albumFormBtn.addEventListener("click", async () => {
      const errEl = document.getElementById("album-error");
      const title = document.getElementById("alb-title").value.trim();
      const year = document.getElementById("alb-year").value.trim();
      const venue = document.getElementById("alb-venue").value.trim();
      const tagline = document.getElementById("alb-tagline").value.trim();
      const desc = document.getElementById("alb-desc").value.trim();
      if (!title) { errEl.textContent = "Album title is required."; return; }
      errEl.textContent = "";
      try {
        if (editingAlbumId) {
          await api(`/api/gallery/albums/${encodeURIComponent(editingAlbumId)}`, {
            method: "PUT",
            body: { title, year, venue, tagline, desc }
          });
          resetAlbumForm();
          await loadAlbums();
          draw();
        } else {
          const created = await api("/api/gallery/albums", {
            method: "POST",
            body: { title, year, venue, tagline, desc }
          });
          resetAlbumForm();
          await loadAlbums();
          if (albumSel) albumSel.value = created.id;
          draw();
        }
      } catch (err) {
        errEl.textContent = err.message;
      }
    });
  }

  document.getElementById("gallery-upload-btn").addEventListener("click", async () => {
    const errEl = document.getElementById("gallery-error");
    const title = document.getElementById("gal-title").value.trim();
    const category = document.getElementById("gal-category").value;
    const batch = document.getElementById("gal-batch").value.trim();
    const albumId = albumSel ? albumSel.value : "";
    const file = fileInput.files[0];

    if (!title) { errEl.textContent = "File title is required."; return; }
    if (!file) { errEl.textContent = "Choose an image file."; return; }
    if (file.size > 10 * 1024 * 1024) { errEl.textContent = "Image must be under 10 MB."; return; }

    const fd = new FormData();
    fd.append("title", title);
    fd.append("category", category);
    fd.append("batch", batch);
    if (albumId) fd.append("album_id", albumId);
    fd.append("image", file);

    errEl.textContent = "";
    try {
      await api("/api/gallery/photos", { method: "POST", body: fd });
      document.getElementById("gal-title").value = "";
      document.getElementById("gal-batch").value = "";
      fileInput.value = "";
      await loadAlbums();
      draw();
    } catch (err) {
      errEl.textContent = err.message;
    }
  });

  await loadAlbums();
  draw();
}

/* ---- admin: achievements (add, edit, delete) ---- */
async function initAchievementAdmin() {
  const form = document.getElementById("achievement-form");
  if (!form) return;
  if (!(await requireLogin())) return;

  const $ = x => document.getElementById(x);
  let editingId = null;
  let itemsCache = [];

  function resetForm() {
    editingId = null;
    ["ach-name", "ach-title", "ach-desc", "ach-date", "ach-venue", "ach-rank", "ach-teams", "ach-tags"].forEach(k => $(k).value = "");
    $("ach-photo").value = "";
    const preview = $("ach-photo-preview");
    preview.style.display = "none";
    preview.dataset.existingSrc = "";
    const rmWrap = $("ach-remove-photo-wrap");
    const rmChk = $("ach-remove-photo");
    if (rmWrap) rmWrap.style.display = "none";
    if (rmChk) rmChk.checked = false;
    $("achievement-error").textContent = "";
    const heading = $("ach-form-heading");
    if (heading) heading.textContent = "Add achievement";
    const cancelBtn = $("achievement-cancel-btn");
    if (cancelBtn) cancelBtn.style.display = "none";
  }

  async function drawTable() {
    const tbody = $("achievement-table-body");
    tbody.innerHTML = '<tr><td colspan="3" class="empty">Loading...</td></tr>';
    try {
      itemsCache = await api("/api/achievements");
      const sorted = [...itemsCache].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      tbody.innerHTML = sorted.length
        ? sorted.map(a => `<tr>
            <td>${a.photo ? `<img src="${esc(a.photo)}" style="width:32px;height:32px;border-radius:6px;object-fit:cover;vertical-align:middle;margin-right:8px;">` : ""}${esc(a.name)}</td>
            <td>${esc(a.title)}${a.date ? " <small>(" + esc(a.date) + ")</small>" : ""}</td>
            <td><div class="act-group">
                <a class="act-btn edit" href="#" onclick="editAchievement('${esc(a.id)}'); return false;">${ICONS.edit}<span>Edit</span></a>
                <a class="act-btn del" href="#" onclick="deleteAchievement('${esc(a.id)}'); return false;">${ICONS.trash}<span>Delete</span></a>
            </div></td>
          </tr>`).join("")
        : '<tr><td colspan="3" class="empty">No achievements yet.</td></tr>';
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="3" class="error">${esc(err.message)}</td></tr>`;
    }
  }

  window.editAchievement = function (id) {
    const a = itemsCache.find(x => String(x.id) === String(id));
    if (!a) return;
    editingId = id;
    $("ach-name").value = a.name || "";
    $("ach-title").value = a.title || "";
    $("ach-desc").value = a.desc || "";
    $("ach-date").value = a.date || "";
    $("ach-venue").value = a.venue || "";
    $("ach-rank").value = a.rank || "";
    $("ach-teams").value = a.teams || "";
    $("ach-tags").value = (a.tags || []).join(", ");
    const preview = $("ach-photo-preview");
    if (a.photo) {
      preview.src = a.photo;
      preview.dataset.existingSrc = a.photo;
      preview.style.display = "block";
    } else {
      preview.style.display = "none";
      preview.dataset.existingSrc = "";
    }
    const rmWrap = $("ach-remove-photo-wrap");
    const rmChk = $("ach-remove-photo");
    if (rmWrap) rmWrap.style.display = a.photo ? "inline-flex" : "none";
    if (rmChk) rmChk.checked = false;
    const heading = $("ach-form-heading");
    if (heading) heading.textContent = "Edit achievement";
    const cancelBtn = $("achievement-cancel-btn");
    if (cancelBtn) cancelBtn.style.display = "inline-block";
    form.scrollIntoView({ behavior: "smooth" });
  };

  window.deleteAchievement = async function (id) {
    if (!confirm("Delete this achievement?")) return;
    try {
      await api(`/api/achievements/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (String(editingId) === String(id)) resetForm();
      drawTable();
    } catch (err) {
      alert(err.message);
    }
  };

  bindPhotoPreview("ach-photo", "ach-photo-preview");
  const cancelBtn = $("achievement-cancel-btn");
  if (cancelBtn) cancelBtn.addEventListener("click", resetForm);

  $("achievement-save-btn").addEventListener("click", async () => {
    const name = $("ach-name").value.trim();
    const title = $("ach-title").value.trim();
    if (!name || !title) { $("achievement-error").textContent = "Name and title are required."; return; }
    const photoFile = $("ach-photo").files[0];
    if (photoFile && photoFile.size > 10 * 1024 * 1024) { $("achievement-error").textContent = "Photo must be under 10 MB."; return; }

    const fd = new FormData();
    fd.append("name", name);
    fd.append("title", title);
    fd.append("desc", $("ach-desc").value.trim());
    fd.append("date", $("ach-date").value);
    fd.append("venue", $("ach-venue").value.trim());
    fd.append("rank", $("ach-rank").value.trim());
    fd.append("teams", $("ach-teams").value.trim());
    fd.append("tags", $("ach-tags").value);
    if (photoFile) fd.append("photo", photoFile);
    else if (editingId && $("ach-remove-photo")?.checked) fd.append("removePhoto", "true");

    $("achievement-error").textContent = "";
    try {
      if (editingId) {
        await api(`/api/achievements/${encodeURIComponent(editingId)}`, { method: "PUT", body: fd });
      } else {
        await api("/api/achievements", { method: "POST", body: fd });
      }
      resetForm();
      drawTable();
    } catch (err) {
      $("achievement-error").textContent = err.message;
    }
  });
  drawTable();
}

/* ---- admin: committee (add, edit, delete) ---- */
async function initCommitteeAdmin() {
  const form = document.getElementById("committee-form");
  if (!form) return;
  if (!(await requireLogin())) return;

  const $ = x => document.getElementById(x);
  const termFilter = $("committee-term-filter");
  let editingId = null;
  let itemsCache = [];

  function resetForm() {
    editingId = null;
    $("mem-name").value = "";
    $("mem-note").value = "";
    $("mem-email").value = "";
    $("mem-photo").value = "";
    const preview = $("mem-photo-preview");
    if (preview) {
      preview.style.display = "none";
      preview.dataset.existingSrc = "";
    }
    const rmWrap = $("mem-remove-photo-wrap");
    const rmChk = $("mem-remove-photo");
    if (rmWrap) rmWrap.style.display = "none";
    if (rmChk) rmChk.checked = false;
    $("committee-error").textContent = "";
    const heading = $("mem-form-heading");
    if (heading) heading.textContent = "Add committee member";
    const cancelBtn = $("committee-cancel-btn");
    if (cancelBtn) cancelBtn.style.display = "none";
  }

  function renderRows() {
    const tbody = $("committee-table-body");
    const selectedTerm = termFilter ? termFilter.value : "";
    const filtered = itemsCache
      .filter(m => !selectedTerm || m.term === selectedTerm)
      .slice()
      .sort((a, b) => (parseInt(b.term, 10) || 0) - (parseInt(a.term, 10) || 0) || roleRank(a.role) - roleRank(b.role));

    tbody.innerHTML = filtered.length
      ? filtered.map(m => `<tr>
          <td>${m.photo ? `<img src="${esc(m.photo)}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:8px;">` : ""}${esc(m.name)}</td>
          <td>${esc(m.role)}</td>
          <td>${esc(m.term)}</td>
          <td><div class="act-group">
              <a class="act-btn edit" href="#" onclick="editCommitteeMember('${esc(m.id)}'); return false;">${ICONS.edit}<span>Edit</span></a>
              <a class="act-btn del" href="#" onclick="deleteCommitteeMember('${esc(m.id)}'); return false;">${ICONS.trash}<span>Delete</span></a>
          </div></td>
        </tr>`).join("")
      : '<tr><td colspan="4" class="empty">No committee members found.</td></tr>';
  }

  async function drawTable() {
    const tbody = $("committee-table-body");
    tbody.innerHTML = '<tr><td colspan="4" class="empty">Loading...</td></tr>';
    try {
      itemsCache = await api("/api/committee");
      if (termFilter) {
        const prev = termFilter.value;
        const terms = [...new Set(itemsCache.map(m => m.term).filter(Boolean))]
          .sort((a, b) => (parseInt(b, 10) || 0) - (parseInt(a, 10) || 0));
        termFilter.innerHTML = '<option value="">All terms</option>' +
          terms.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join("");
        if (prev && terms.includes(prev)) termFilter.value = prev;
      }
      renderRows();
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="4" class="error">${esc(err.message)}</td></tr>`;
    }
  }

  if (termFilter) termFilter.addEventListener("change", renderRows);

  function setSelectValue(sel, val) {
    if (!sel || !val) return;
    const exists = Array.from(sel.options).some(o => o.value === val || o.text === val);
    if (!exists) {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val;
      sel.appendChild(opt);
    }
    sel.value = val;
  }

  window.editCommitteeMember = function (id) {
    const m = itemsCache.find(x => String(x.id) === String(id));
    if (!m) return;
    editingId = id;
    setSelectValue($("mem-term"), m.term || "6th Executive Committee");
    $("mem-name").value = m.name || "";
    const roleVal = String(m.role || "").replace(/Organising/g, "Organizing");
    setSelectValue($("mem-role"), roleVal);
    $("mem-note").value = m.note || "";
    $("mem-email").value = m.email || "";
    const preview = $("mem-photo-preview");
    if (preview) {
      if (m.photo) {
        preview.src = m.photo;
        preview.dataset.existingSrc = m.photo;
        preview.style.display = "block";
      } else {
        preview.style.display = "none";
        preview.dataset.existingSrc = "";
      }
    }
    const rmWrap = $("mem-remove-photo-wrap");
    const rmChk = $("mem-remove-photo");
    if (rmWrap) rmWrap.style.display = m.photo ? "inline-flex" : "none";
    if (rmChk) rmChk.checked = false;
    const heading = $("mem-form-heading");
    if (heading) heading.textContent = "Edit committee member";
    const cancelBtn = $("committee-cancel-btn");
    if (cancelBtn) cancelBtn.style.display = "inline-block";
    form.scrollIntoView({ behavior: "smooth" });
  };

  window.deleteCommitteeMember = async function (id) {
    if (!confirm("Delete this member?")) return;
    try {
      await api(`/api/committee/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (String(editingId) === String(id)) resetForm();
      drawTable();
    } catch (err) {
      alert(err.message);
    }
  };

  bindPhotoPreview("mem-photo", "mem-photo-preview");
  const cancelBtn = $("committee-cancel-btn");
  if (cancelBtn) cancelBtn.addEventListener("click", resetForm);

  $("committee-save-btn").addEventListener("click", async () => {
    const term = $("mem-term").value;
    const name = $("mem-name").value.trim();
    const role = $("mem-role").value.trim();
    const note = $("mem-note").value.trim();
    const email = $("mem-email").value.trim();
    const photoFile = $("mem-photo").files[0];

    if (!name || !role) { $("committee-error").textContent = "Name and role are required."; return; }
    if (photoFile && photoFile.size > 8 * 1024 * 1024) { $("committee-error").textContent = "Photo must be under 8 MB."; return; }

    const fd = new FormData();
    fd.append("term", term);
    fd.append("name", name);
    fd.append("role", role);
    fd.append("note", note);
    fd.append("email", email);
    if (photoFile) fd.append("photo", photoFile);
    else if (editingId && $("mem-remove-photo")?.checked) fd.append("removePhoto", "true");

    $("committee-error").textContent = "";
    try {
      if (editingId) {
        await api(`/api/committee/${encodeURIComponent(editingId)}`, { method: "PUT", body: fd });
      } else {
        await api("/api/committee", { method: "POST", body: fd });
      }
      resetForm();
      drawTable();
    } catch (err) {
      $("committee-error").textContent = err.message;
    }
  });

  drawTable();
}

/* ---- admin: contact messages ---- */
async function initMessagesAdmin() {
  const tbody = document.getElementById("messages-table-body");
  if (!tbody) return;
  if (!(await requireLogin())) return;

  const filterSel = document.getElementById("msg-status-filter");
  const unreadBadge = document.getElementById("msg-unread-badge");
  let itemsCache = [];

  function renderRows() {
    const unreadCount = itemsCache.filter(m => !m.is_read).length;
    if (unreadBadge) {
      unreadBadge.textContent = unreadCount + " unread";
      unreadBadge.style.display = unreadCount > 0 ? "inline-block" : "none";
    }
    const mode = filterSel ? filterSel.value : "all";
    const filtered = itemsCache.filter(m =>
      mode === "unread" ? !m.is_read : mode === "read" ? m.is_read : true
    );
    tbody.innerHTML = filtered.length
      ? filtered.map(m => `
        <tr class="${m.is_read ? "" : "msg-unread"}">
          <td>
            <div class="sender-profile">
              <span class="sender-avatar sender-avatar-${getAvatarTone(m.email || m.name)}">${esc(getSenderInitials(m.name, m.email))}</span>
              <div class="sender-details">
                <strong class="sender-name">${esc(m.name)}</strong>
                <a class="sender-email" href="mailto:${esc(m.email)}" title="Send email to ${esc(m.email)}">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="M22 7l-10 6L2 7"></path></svg>
                  <span>${esc(m.email)}</span>
                </a>
              </div>
            </div>
          </td>
          <td>
            <div class="message-cell-content">
              ${m.subject ? `<strong>${esc(m.subject)}</strong><br>` : ""}${esc(m.message)}
            </div>
          </td>
          <td>${esc(String(m.created_at || "").slice(0, 16).replace("T", " "))}</td>
          <td><span class="status-pill ${m.is_read ? "pub" : "draft"}">${m.is_read ? "Read" : "Unread"}</span></td>
          <td><div class="act-group">
            <a class="act-btn read" href="#" onclick="toggleReadMsg('${esc(m.id)}', ${!m.is_read}); return false;">${ICONS.check}<span>Mark ${m.is_read ? "unread" : "read"}</span></a>
            <a class="act-btn del" href="#" onclick="deleteMsg('${esc(m.id)}'); return false;">${ICONS.trash}<span>Delete</span></a>
          </div></td>
        </tr>`).join("")
      : '<tr><td colspan="5" class="empty">No contact messages match this filter.</td></tr>';
  }

  async function draw() {
    tbody.innerHTML = '<tr><td colspan="5" class="empty">Loading...</td></tr>';
    try {
      itemsCache = await api("/api/contact");
      renderRows();
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="5" class="error">${esc(err.message)}</td></tr>`;
    }
  }

  if (filterSel) filterSel.addEventListener("change", renderRows);

  window.toggleReadMsg = async function (id, nextState) {
    try {
      await api(`/api/contact/${encodeURIComponent(id)}/read`, {
        method: "PATCH",
        body: { is_read: nextState }
      });
      draw();
    } catch (err) {
      alert(err.message);
    }
  };

  window.deleteMsg = async function (id) {
    if (!confirm("Delete this message?")) return;
    try {
      await api(`/api/contact/${encodeURIComponent(id)}`, { method: "DELETE" });
      draw();
    } catch (err) {
      alert(err.message);
    }
  };

  draw();
}

/* ---------- run on every page load ---------- */
document.addEventListener("DOMContentLoaded", () => {
  enhanceShellUI();
  highlightNav();

  renderHome();
  renderCardList("notice-list", "Notice", noticeCard);
  renderEvents();
  renderCardList("job-list", "Job", jobCard);
  renderResources();
  renderGalleryPage();
  renderAchievements();
  renderCommittee();
  bindContactForm();

  bindLoginForm();
  bindLogout();
  initAdminDashboard();
  initContentForm();
  initResourceAdmin();
  initGalleryAdmin();
  initAchievementAdmin();
  initCommitteeAdmin();
  initMessagesAdmin();
});
