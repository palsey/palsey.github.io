// Clean URL: hide index.html in address bar
(() => {
  try {
    const p = window.location.pathname;
    if (p.endsWith('/index.html')) {
      const clean = p.slice(0, -'/index.html'.length) + '/';
      history.replaceState(null, '', clean + window.location.search + window.location.hash);
    }
  } catch (_) {}
})();

/* =========================================================
   FOREO RP — ОСНОВНЫЕ ССЫЛКИ, КОТОРЫЕ МОЖНО ИЗМЕНИТЬ:
   1) SERVER_IP_RU     — IP для foreorp.ru
   2) SERVER_IP_ONLINE — IP для foreorp.online
   3) DONATE_URL       — ссылка на сайт доната
   4) LAUNCHER_EXE_URL — основная ссылка: установщик .exe
   5) GITHUB_URL       — страница релизов GitHub
   6) VIDEO_GUIDE_URL  — видео-гайд по установке
   7) LAUNCHER_REPO_URL — репозиторий с исходным кодом лаунчера
   Discord-ссылка уже указана ниже и менять её не нужно.
   ========================================================= */

const SERVER_IP_RU = "mc.foreorp.ru";
const SERVER_IP_ONLINE = "mc.foreorp.online";

// Сайт открыт на foreorp.online → показываем и проверяем mc.foreorp.online.
function isOnlineDomain() {
  const host = (window.location.hostname || "").toLowerCase();
  return host === "foreorp.online" || host.endsWith(".foreorp.online");
}

const SERVER_IP = isOnlineDomain() ? SERVER_IP_ONLINE : SERVER_IP_RU;
// Страница пополнения на этом же сайте. Домен выбирается автоматически.
const DONATE_URL = (isOnlineDomain() ? "https://foreorp.online" : "https://foreorp.ru") + "/payment/";
// Публичная страница оплаты DonatePay. Это не секретный ключ, его можно хранить в JS.
const DONATEPAY_URL = "https://new.donatepay.ru/donate/1546093";
const LAUNCHER_EXE_URL = "https://github.com/palsey/foreorp-launcher/releases/download/v1.1.0/ForeoRP-Launcher-1.1.0-x64.exe";
const GITHUB_URL = "https://github.com/palsey/foreorp-launcher/releases";
const LAUNCHER_REPO_URL = "https://github.com/palsey/foreorp-launcher";
const VIDEO_GUIDE_URL = "https://youtu.be/_DD9a7ppbnY";

// Делаем ссылку для встроенного плеера из обычной ссылки YouTube.
// Понимаем youtu.be, /watch?v=, /embed/ и /shorts/.
function toYouTubeEmbedUrl(url) {
  try {
    const parsed = new URL(url);
    let id = "";

    if (parsed.hostname === "youtu.be") {
      id = parsed.pathname.slice(1);
    } else if (parsed.hostname.endsWith("youtube.com")) {
      id = parsed.searchParams.get("v") || "";
      if (!id) {
        const match = parsed.pathname.match(/\/(?:embed|shorts)\/([^/]+)/);
        if (match) id = match[1];
      }
    }

    if (!id) return url;
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`;
  } catch (error) {
    return url;
  }
}

const VIDEO_EMBED_URL = toYouTubeEmbedUrl(VIDEO_GUIDE_URL);

const DISCORD_URL = "https://discord.gg/YjjSMtzjgp";

/* ---------------- Конфигурация страницы ---------------- */

const CONFIG = {
  ip: SERVER_IP,
  donate: DONATE_URL,
  donatepay: DONATEPAY_URL,
  launcherExe: LAUNCHER_EXE_URL,
  github: GITHUB_URL,
  githubSource: LAUNCHER_REPO_URL,
  video: VIDEO_GUIDE_URL,
  videoEmbed: VIDEO_EMBED_URL,
  discord: DISCORD_URL
};

function applyConfig() {
  document.querySelectorAll("[data-config-text]").forEach((el) => {
    const key = el.dataset.configText;
    if (CONFIG[key]) el.textContent = CONFIG[key];
  });

  document.querySelectorAll("[data-config-src]").forEach((el) => {
    const key = el.dataset.configSrc;
    const value = CONFIG[key];
    if (value) el.setAttribute("src", value);
  });

  document.querySelectorAll("[data-config-href]").forEach((el) => {
    const key = el.dataset.configHref;
    const value = CONFIG[key];
    if (!value) return;

    el.setAttribute("href", value);

    // Если вместо внешней ссылки указан якорь (например, #download),
    // не открываем его в новой вкладке.
    if (value.startsWith("#")) {
      el.removeAttribute("target");
      el.removeAttribute("rel");
    }
  });
}

/* ---------------- Статус сервера ---------------- */

const statusBadge = document.getElementById("statusBadge");
const statusText = document.getElementById("statusText");
const statusHint = document.getElementById("statusHint");
const playerCount = document.getElementById("playerCount");

function setStatus(state, text, hint, players) {
  if (statusBadge) statusBadge.className = `status-badge is-${state}`;
  if (statusText) statusText.textContent = text;
  if (statusHint) statusHint.textContent = hint;
  if (playerCount && players !== undefined) playerCount.textContent = players;
}

function normalizeHost(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^tcp:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/\/$/, "");
}

async function fetchWithTimeout(url, timeoutMs = 7000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

async function updateServerStatus() {
  const host = normalizeHost(SERVER_IP);

  if (!host) {
    setStatus(
      "offline",
      "IP не указан",
      "Заполните SERVER_IP в начале script.js, чтобы включить живой статус.",
      "—"
    );
    return;
  }

  setStatus("loading", "Проверяем...", "Запрашиваем актуальный статус сервера...", "—");

  try {
    const response = await fetchWithTimeout(
      `https://api.mcsrvstat.us/3/${encodeURIComponent(host)}`
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    if (data && data.online === true) {
      const online = Number(data.players?.online || 0);
      const max = Number(data.players?.max || 0);
      const players = max > 0 ? `${online} / ${max}` : String(online);

      setStatus(
        "online",
        "Онлайн",
        "Сервер доступен. Присоединяйся — твоя история начинается здесь.",
        players
      );
    } else {
      setStatus(
        "offline",
        "Тех. работы",
        "Сервер сейчас недоступен. Это нормально для техработ — попробуйте зайти позже или следите за новостями в Discord.",
        "—"
      );
    }
  } catch (error) {
    setStatus(
      "offline",
      "Статус недоступен",
      "Не удалось получить ответ от сервиса статуса. Проверьте соединение и попробуйте позже; Discord остаётся актуальным источником новостей.",
      "—"
    );
  }
}

/* ---------------- Копирование IP ---------------- */

const toast = document.getElementById("toast");
const toastText = document.getElementById("toastText");
let toastTimer;

function showToast(message, isError = false) {
  if (!toast || !toastText) return;

  toastText.textContent = message;
  toast.classList.toggle("is-error", isError);
  toast.classList.add("is-visible");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2300);
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  // Fallback для локального открытия файла и старых браузеров.
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch (error) {
    copied = false;
  }

  document.body.removeChild(textarea);
  return copied;
}

async function handleCopyIp() {
  const ip = normalizeHost(SERVER_IP);

  if (!ip) {
    showToast("Сначала укажите IP в script.js", true);
    return;
  }

  try {
    const copied = await copyToClipboard(ip);
    showToast(copied ? "IP скопирован!" : "Не удалось скопировать", !copied);
  } catch (error) {
    showToast("Не удалось скопировать", true);
  }
}

["copyIp", "copyIpIcon"].forEach((id) => {
  const button = document.getElementById(id);
  if (button) button.addEventListener("click", handleCopyIp);
});

/* ---------------- Дата релиза ---------------- */

// Текст на странице не содержит год, но дата хранится здесь в одном месте.
// 18:00 указано по московскому времени (+03:00).
const RELEASE_DATE = new Date("2026-12-04T18:00:00+03:00");

function updateReleaseLabels() {
  const released = Date.now() >= RELEASE_DATE.getTime();
  document.querySelectorAll("[data-release-label]").forEach((el) => {
    el.hidden = released;
  });
}

/* ---------------- Мобильное меню и навигация ---------------- */

const navToggle = document.getElementById("navToggle");
const nav = document.getElementById("mainNav");
const mobileNavQuery = window.matchMedia ? window.matchMedia("(max-width: 760px)") : null;

// Скрытое мобильное меню не должно попадать в tab-порядок.
function syncNavAccessibility() {
  if (!nav) return;

  const isHidden = Boolean(mobileNavQuery && mobileNavQuery.matches) && !nav.classList.contains("is-open");
  if (isHidden) {
    const active = document.activeElement;
    if (active && nav.contains(active)) active.blur();
    nav.setAttribute("inert", "");
  } else {
    nav.removeAttribute("inert");
  }
}

function closeNav() {
  if (!nav || !navToggle) return;
  nav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Открыть меню");
  syncNavAccessibility();
}

function handleNavViewportChange(event) {
  if (!event.matches) {
    closeNav();
    return;
  }
  syncNavAccessibility();
}

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    syncNavAccessibility();
  });

  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target) && !navToggle.contains(event.target)) closeNav();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });

  if (mobileNavQuery) {
    if (typeof mobileNavQuery.addEventListener === "function") {
      mobileNavQuery.addEventListener("change", handleNavViewportChange);
    } else if (typeof mobileNavQuery.addListener === "function") {
      mobileNavQuery.addListener(handleNavViewportChange);
    }
  }

  syncNavAccessibility();
}

document.querySelectorAll(".nav a[href^='#']").forEach((link) => {
  link.addEventListener("click", closeNav);
});

const navLinks = Array.from(document.querySelectorAll(".nav-link[href^='#']"));
const sections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window && navLinks.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------------- Запуск ---------------- */

applyConfig();
updateReleaseLabels();
setInterval(updateReleaseLabels, 60000);

if (statusBadge || statusText || statusHint || playerCount) {
  updateServerStatus();
  setInterval(updateServerStatus, 60000);
}


// Donate tabs
document.querySelectorAll('.donate-tab[data-dtab]').forEach(btn => {
  btn.addEventListener('click', () => {
    const wrap = btn.closest('.donate-tabs-wrap');
    if (!wrap) return;
    const tab = btn.getAttribute('data-dtab');
    wrap.querySelectorAll('.donate-tab').forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-selected','false'); });
    wrap.querySelectorAll('.donate-tab-panel').forEach(p => p.classList.remove('is-active'));
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected','true');
    const panel = wrap.querySelector('.donate-tab-panel[data-dpanel="' + tab + '"]');
    if (panel) panel.classList.add('is-active');
  });
});

// Video guide smooth scroll
document.querySelectorAll('a[href="#video-guide"]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var target = document.getElementById('video-guide');
    if (!target) return;
    e.preventDefault();
    var header = document.querySelector('.site-header');
    var offset = header ? header.getBoundingClientRect().height + 16 : 80;
    var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  });
});
