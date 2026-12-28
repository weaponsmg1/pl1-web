const statusEl = document.getElementById("wasm-status");
if (location.search.includes("debug=1")) {
  const dbg = document.getElementById("postal-logs");
  if (dbg) {
    dbg.hidden = false;
    dbg.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99;max-width:90vw;max-height:45vh;overflow:auto;background:rgba(0,0,0,0.85);color:#7CFC00;font:12px/1.35 monospace;padding:8px;pointer-events:none;margin:0;white-space:pre-wrap;";
  }
}
const titleEl = document.querySelector("title");
if (titleEl && typeof MutationObserver !== "undefined") {
  new MutationObserver(() => {
    if (document.title !== "Postal Web") document.title = "Postal Web";
  }).observe(titleEl, { childList: true, characterData: true, subtree: true });
}
const playCachedBtn = document.getElementById("play-cached");
const downloadSiteBtn = document.getElementById("download-site");
const dockToggleBtn = document.getElementById("dock-toggle");
const sideDock = document.getElementById("side-dock");
const optFps = document.getElementById("opt-fps");
const optFs = document.getElementById("opt-fs");
const optTouchRow = document.getElementById("opt-touch-row");
const optTouch = document.getElementById("opt-touch");
const optVol = document.getElementById("opt-vol");
const optVolVal = document.getElementById("opt-vol-val");
const optMute = document.getElementById("opt-mute");
const optBtnSizeRow = document.getElementById("opt-btn-size-row");
const optBtnSize = document.getElementById("opt-btn-size");
const optBtnSizeVal = document.getElementById("opt-btn-size-val");
const redownloadBtn = document.getElementById("redownload-site");
const clearCacheBtn = document.getElementById("clear-cache");
const exportSavesBtn = document.getElementById("export-saves");
const importSavesBtn = document.getElementById("import-saves");
const importSavesInput = document.getElementById("import-saves-file");
const progressWrap = document.getElementById("progress-wrap");
const progressFill = document.getElementById("progress-fill");
const menu = document.getElementById("wasm-menu");
const canvas = document.getElementById("canvas");
const hudTopLeft = document.getElementById("hud-top-left");
const fpsCounter = document.getElementById("fps-counter");
const hudSoundBtn = document.getElementById("hud-sound-btn");
const hudSoundIconOn = document.getElementById("hud-sound-icon-on");
const hudSoundIconOff = document.getElementById("hud-sound-icon-off");
const hudSoundPop = document.getElementById("hud-sound-pop");
const hudVol = document.getElementById("hud-vol");
const hudVolVal = document.getElementById("hud-vol-val");
const hudMute = document.getElementById("hud-mute");
const hudNextLevel = document.getElementById("hud-next-level");
const achOpenBtn = document.getElementById("ach-open");
const achCountEl = document.getElementById("ach-count");
const achModal = document.getElementById("ach-modal");
const achCloseBtn = document.getElementById("ach-close");
const achDialogSub = document.getElementById("ach-dialog-sub");
const achListEl = document.getElementById("ach-list");
const achToast = document.getElementById("ach-toast");
const achToastImg = document.getElementById("ach-toast-img");
const achToastTitle = document.getElementById("ach-toast-title");
const achToastDesc = document.getElementById("ach-toast-desc");

const ACHIEVEMENTS_KEY = "postal1-web-achievements";
const ACHIEVEMENTS = [
  ["And so it begins", "Kill your first victim."],
  ["Oh, you pressed F1", "Advance to the second level."],
  ["Dirty knees", "Duck under an incoming rocket."],
  ["Forrest Gump", "Run for 5 minutes total."],
  ["How Kevorkian!", "Execute a wounded victim."],
  ["Patrick Bateman", "Kill 100 people."],
  ["Dexter", "Kill 1,000 people."],
  ["Mickey and Mallory", "Kill 10,000 people."],
  ["Half-mast hard-on", "Complete Level 10."],
  ["Get a girlfriend", "Complete the entire game."],
  ["Bulletstorm", "Fire 1,000,000 bullets."],
  ["Peter North would be proud", "Hit 100,000 targets."],
  ["Holes is holes", "Take 10,000 hits."],
  ["Z for Zachariah", "Kill everyone on every level in a playthrough."],
  ["Boondock Saint", "Kill only hostiles in a playthrough."],
  ["I swear, the AR is for hunting!", "Complete the game using only the Machine Gun."],
  ["Army of One", "Use every weapon in the game."],
  ["From my cold, dead hands", "Complete a level on low health."],
  ["NOPE! Chuck Testa.", "Fight an ostrich."],
  ["You want our autograph too?", "Watch all of the credits."],
  ["Ballmer Baller", "Play POSTAL on a non-Windows platform."],
  ["The Hell's Fargo Wagon", "Firebomb the marching band."],
  ["Took a banger in the mouth", "Take a rocket straight to the face."],
  ["Never nude-ist", "Kill a naked person."],
  ["Sissy", "Enable cheat codes."],
  ["I'm afraid I just blue myself", "Commit suicide."],
  ["Bad touch!", "Touch someone while on fire."],
  ["Two Pump Chump", "Complete the game in under 60 minutes."],
  ["Solid as a rock", "Complete the game on the hardest difficulty."]
];

function loadAchievements() {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const unlockedAchievements = loadAchievements();
let achMetaById = {};
let achToastTimer = null;
const achToastQueue = [];

async function loadAchievementIcons() {
  try {
    const res = await fetch("assets/achievements/index.json", { cache: "no-cache" });
    if (!res.ok) return;
    const list = await res.json();
    if (Array.isArray(list)) {
      for (const item of list) {
        if (item && typeof item.id === "number") {
          achMetaById[item.id] = item;
        }
      }
    }
  } catch {}
}

function getAchInfo(idx) {
  const meta = achMetaById[idx];
  const fallback = ACHIEVEMENTS[idx] || ["Achievement", ""];
  return {
    title: (meta && meta.title) || fallback[0],
    desc: (meta && meta.desc) || fallback[1],
    icon: (meta && meta.icon) || "assets/achievements/09_complete_game_on.jpg",
    iconLocked: (meta && meta.iconLocked) || "assets/achievements/09_complete_game_off.jpg"
  };
}

function saveAchievements() {
  try {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(unlockedAchievements));
  } catch {}
}

function renderAchievementsUi() {
  const count = Object.keys(unlockedAchievements).length;
  if (achCountEl) achCountEl.textContent = count + "/" + ACHIEVEMENTS.length;
  if (achDialogSub) achDialogSub.textContent = count + " of " + ACHIEVEMENTS.length + " unlocked";
  if (!achListEl) return;
  achListEl.innerHTML = "";
  ACHIEVEMENTS.forEach((_, idx) => {
    const isUnlocked = Boolean(unlockedAchievements[idx]);
    const info = getAchInfo(idx);
    const item = document.createElement("div");
    item.className = "ach-item" + (isUnlocked ? " unlocked" : "");
    const imgSrc = isUnlocked ? info.icon : info.iconLocked;
    item.innerHTML =
      `<img class="ach-item-icon" src="${imgSrc}" alt="" loading="lazy">` +
      `<div><div class="ach-item-name">${info.title}</div><div class="ach-item-desc">${info.desc}</div></div>`;
    achListEl.appendChild(item);
  });
}

function showNextAchToast() {
  if (!achToast || achToastTimer || !achToastQueue.length) return;
  const idx = achToastQueue.shift();
  const info = getAchInfo(idx);
  if (achToastImg) achToastImg.src = info.icon;
  achToastTitle.textContent = info.title;
  achToastDesc.textContent = info.desc;
  achToast.hidden = false;
  achToastTimer = setTimeout(() => {
    achToast.hidden = true;
    achToastTimer = null;
    showNextAchToast();
  }, 4200);
}

window.__onPostalAchievement = (id) => {
  if (id < 0 || id >= ACHIEVEMENTS.length) return;
  if (unlockedAchievements[id]) return;
  unlockedAchievements[id] = Date.now();
  saveAchievements();
  renderAchievementsUi();
  achToastQueue.push(id);
  showNextAchToast();
};

window.__onPostalGoalMet = (met) => {
  if (hudNextLevel) hudNextLevel.hidden = !(gameRunning && met);
  if (touchNextBtn) touchNextBtn.classList.toggle("goal-ready", Boolean(gameRunning && met));
};

window.__onPostalSyncSaves = () => {
  syncSavesToIDB();
};

const touchHud = document.getElementById("touch-hud");
const touchHotbar = document.getElementById("touch-hotbar");
const touchGameplay = document.getElementById("touch-gameplay");
const touchMenuPad = document.getElementById("touch-menu-pad");
const touchUpBtn = document.getElementById("touch-up");
const touchDownBtn = document.getElementById("touch-down");
const touchLeftBtn = document.getElementById("touch-left");
const touchRightBtn = document.getElementById("touch-right");
const touchMenuEnterBtn = document.getElementById("touch-menu-enter");
const touchMenuEscBtn = document.getElementById("touch-menu-esc");
const touchStick = document.getElementById("touch-stick");
const touchKnob = document.getElementById("touch-knob");
const touchAimStick = document.getElementById("touch-aim-stick");
const touchAimKnob = document.getElementById("touch-aim-knob");
const touchWepPrevBtn = document.getElementById("touch-wep-prev");
const touchWepNextBtn = document.getElementById("touch-wep-next");
const touchFsBtn = document.getElementById("touch-fs");
const touchNextBtn = document.getElementById("touch-next");
const touchEscBtn = document.getElementById("touch-esc");
const touchRunBtn = document.getElementById("touch-run");
const touchDuckBtn = document.getElementById("touch-duck");
const touchExecBtn = document.getElementById("touch-exec");
const touchSuicideBtn = document.getElementById("touch-suicide");
const touchGrenBtn = document.getElementById("touch-gren");
const touchEnterBtn = document.getElementById("touch-enter");
const touchFireBtn = document.getElementById("touch-fire");
const touchSlotBtns = Array.from(document.querySelectorAll(".touch-slot[data-code]"));

const isTouchDevice = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);

const SETTINGS_KEY = "postal1-web-settings";
const DB_NAME = "postal1-web-gamedata";
const DB_VERSION = 1;
const SAVE_MOUNT = "/game/savegame";
const SAVE_DB_VERSION = 21;
const FETCH_CONCURRENCY = isTouchDevice ? 6 : 12;
const CACHE_BATCH_FILES = isTouchDevice ? 24 : 60;
const CACHE_BATCH_BYTES = (isTouchDevice ? 4 : 12) * 1024 * 1024;

let engineFactory = null;
let engineReady = false;
let busy = false;
let cachedMeta = null;
let remoteSource = null;
let savedFilesCount = 0;
let activeFS = null;
let activeMod = null;
let syncInFlight = false;
let fpsRafId = null;
let gameRunning = false;
let inGameMenu = true;

const nativeRAF = window.requestAnimationFrame.bind(window);
const nativeCancelRAF = window.cancelAnimationFrame.bind(window);

function loadSettings() {
  const defaults = {
    showFps: false,
    autoFullscreen: isTouchDevice,
    touchControls: isTouchDevice,
    buttonScale: 1,
    volume: 1,
    muted: false
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      showFps: typeof parsed.showFps === "boolean" ? parsed.showFps : defaults.showFps,
      autoFullscreen: typeof parsed.autoFullscreen === "boolean" ? parsed.autoFullscreen : defaults.autoFullscreen,
      touchControls: typeof parsed.touchControls === "boolean" ? parsed.touchControls : defaults.touchControls,
      buttonScale: typeof parsed.buttonScale === "number" && parsed.buttonScale >= 0.7 && parsed.buttonScale <= 1.45 ? parsed.buttonScale : defaults.buttonScale,
      volume: typeof parsed.volume === "number" && parsed.volume >= 0 && parsed.volume <= 1 ? parsed.volume : defaults.volume,
      muted: typeof parsed.muted === "boolean" ? parsed.muted : defaults.muted
    };
  } catch {
    return defaults;
  }
}

const settings = loadSettings();

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}

function syncAudioState() {
  window.__postalVolume = settings.volume;
  window.__postalMuted = settings.muted || settings.volume <= 0.001;
  const pct = Math.round(settings.volume * 100) + "%";
  const isMuted = window.__postalMuted;
  if (optVol) optVol.value = String(settings.volume);
  if (optVolVal) optVolVal.textContent = isMuted ? "Muted" : pct;
  if (optMute) {
    optMute.textContent = isMuted ? "Unmute" : "Mute";
    optMute.classList.toggle("muted", isMuted);
  }
  if (hudVol) hudVol.value = String(settings.volume);
  if (hudVolVal) hudVolVal.textContent = isMuted ? "0%" : pct;
  if (hudMute) {
    hudMute.textContent = isMuted ? "Unmute" : "Mute";
    hudMute.classList.toggle("muted", isMuted);
  }
  if (hudSoundBtn) hudSoundBtn.classList.toggle("muted", isMuted);
  if (hudSoundIconOn) hudSoundIconOn.hidden = isMuted;
  if (hudSoundIconOff) hudSoundIconOff.hidden = !isMuted;
}

function isTouchEnabled() {
  return isTouchDevice && Boolean(settings.touchControls);
}

function syncTouchHudVisibility() {
  const enabled = isTouchEnabled();
  document.body.classList.toggle("touch-mode", enabled);
  if (touchHud) touchHud.hidden = !(gameRunning && enabled);
  if (touchMenuPad) touchMenuPad.hidden = !inGameMenu;
  if (touchGameplay) touchGameplay.hidden = inGameMenu;
  if (touchHotbar) touchHotbar.hidden = inGameMenu;
}

window.__onPostalMenuMode = (isMenu) => {
  inGameMenu = Boolean(isMenu);
  syncTouchHudVisibility();
};

function syncSettingsUi() {
  optFps.checked = settings.showFps;
  optFs.checked = settings.autoFullscreen;
  if (optTouchRow) optTouchRow.hidden = !isTouchDevice;
  if (optTouch) optTouch.checked = settings.touchControls;
  if (optBtnSizeRow) optBtnSizeRow.hidden = !isTouchEnabled();
  if (optBtnSize && optBtnSizeVal) {
    optBtnSize.value = String(settings.buttonScale);
    optBtnSizeVal.textContent = Math.round(settings.buttonScale * 100) + "%";
  }
  if (touchHud) {
    touchHud.style.setProperty("--touch-scale", String(settings.buttonScale));
  }
  syncTouchHudVisibility();
  syncAudioState();
}

function updateFpsLoop() {
  const active = canvas.classList.contains("active") && settings.showFps;
  fpsCounter.hidden = !active;
  if (!active) {
    if (fpsRafId !== null) {
      nativeCancelRAF(fpsRafId);
      fpsRafId = null;
    }
    return;
  }
  if (fpsRafId !== null) return;
  let frames = 0;
  let last = performance.now();
  const tick = (now) => {
    if (!canvas.classList.contains("active") || !settings.showFps) {
      fpsRafId = null;
      fpsCounter.hidden = true;
      return;
    }
    frames++;
    const delta = now - last;
    if (delta >= 500) {
      const fps = Math.round((frames * 1000) / delta);
      fpsCounter.textContent = fps + " FPS";
      frames = 0;
      last = now;
    }
    fpsRafId = nativeRAF(tick);
  };
  fpsRafId = nativeRAF(tick);
}

function setStatus(text) {
  statusEl.textContent = text;
}

let lastProgressRatio = -1;
function setProgress(ratio, reset) {
  if (ratio == null || Number.isNaN(ratio)) {
    lastProgressRatio = -1;
    progressWrap.hidden = true;
    progressFill.style.transform = "scaleX(0)";
    return;
  }
  let clamped = Math.max(0, Math.min(1, ratio));
  if (!reset && lastProgressRatio >= 0) {
    clamped = Math.max(lastProgressRatio, clamped);
  }
  lastProgressRatio = clamped;
  progressWrap.hidden = false;
  progressFill.style.transform = "scaleX(" + clamped.toFixed(4) + ")";
}

function formatMB(bytes) {
  return (bytes / 1048576).toFixed(bytes >= 104857600 ? 0 : 1) + " MB";
}

function setBusy(state) {
  busy = state;
  playCachedBtn.disabled = state;
  downloadSiteBtn.disabled = state;
  if (state) {
    redownloadBtn.disabled = true;
    clearCacheBtn.disabled = true;
    exportSavesBtn.disabled = true;
    importSavesBtn.disabled = true;
  } else {
    refreshMenuState();
  }
}

function refreshMenuState() {
  const hasCache = !!(cachedMeta && cachedMeta.complete && cachedMeta.count > 0);
  const hasRemote = !!(remoteSource && remoteSource.files && remoteSource.files.length > 0);

  playCachedBtn.hidden = !hasCache;
  downloadSiteBtn.hidden = hasCache || !hasRemote;
  redownloadBtn.disabled = busy || !hasRemote;
  clearCacheBtn.disabled = busy || !hasCache;
  exportSavesBtn.disabled = busy || savedFilesCount === 0;
  importSavesBtn.disabled = busy;

  if (hasCache) {
    playCachedBtn.querySelector(".action-label").textContent = "Play";
  }
  if (hasRemote && !hasCache) {
    const sizeText = remoteSource.bytes ? " (" + formatMB(remoteSource.bytes) + ")" : "";
    downloadSiteBtn.querySelector(".action-label").textContent = "Download & Play" + sizeText;
  }

  if (!busy && engineReady) {
    if (hasCache) setStatus("Ready to play (" + cachedMeta.count + " files cached).");
    else if (hasRemote) setStatus("Ready to load game files (" + remoteSource.files.length + " files).");
    else setStatus("Game assets not found. Configure local-game.json or resources/index.json.");
  }
}

// ---------- IndexedDB Game Cache ----------
function openCacheDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("files")) db.createObjectStore("files");
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readCacheMeta() {
  const db = await openCacheDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("meta", "readonly");
    const req = tx.objectStore("meta").get("manifest");
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function writeCacheBatch(entries) {
  if (!entries.length) return;
  const db = await openCacheDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readwrite");
    const store = tx.objectStore("files");
    for (const [key, data] of entries) {
      store.put(data, key);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function writeCacheMeta(meta) {
  const db = await openCacheDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("meta", "readwrite");
    tx.objectStore("meta").put(meta, "manifest");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function clearCacheDB() {
  const db = await openCacheDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["files", "meta"], "readwrite");
    tx.objectStore("files").clear();
    tx.objectStore("meta").clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function readAllCachedFiles(onProgress) {
  const db = await openCacheDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readonly");
    const store = tx.objectStore("files");
    const files = [];
    let idx = 0;
    const req = store.openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor) {
        resolve(files);
        return;
      }
      files.push([String(cursor.key), cursor.value]);
      idx++;
      if (onProgress && idx % 20 === 0) onProgress(idx);
      cursor.continue();
    };
    req.onerror = () => reject(req.error);
  });
}

// ---------- Saves Export / Import (IDBFS) ----------
function openSaveDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(SAVE_MOUNT, SAVE_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("FILE_DATA")) {
        const store = db.createObjectStore("FILE_DATA");
        store.createIndex("timestamp", "timestamp", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function countSavedFiles() {
  try {
    const db = await openSaveDB();
    return await new Promise((resolve) => {
      const tx = db.transaction("FILE_DATA", "readonly");
      const store = tx.objectStore("FILE_DATA");
      let count = 0;
      const req = store.openCursor();
      req.onsuccess = () => {
        const c = req.result;
        if (!c) { resolve(count); return; }
        if (c.value && c.value.contents) count++;
        c.continue();
      };
      req.onerror = () => resolve(0);
    });
  } catch {
    return 0;
  }
}

function uint8ToBase64(bytes) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToUint8(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function exportSaves() {
  const db = await openSaveDB();
  const entries = await new Promise((resolve, reject) => {
    const tx = db.transaction("FILE_DATA", "readonly");
    const store = tx.objectStore("FILE_DATA");
    const list = [];
    const req = store.openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) { resolve(list); return; }
      if (c.value && c.value.contents) {
        list.push({
          key: String(c.key),
          mode: c.value.mode || 33206,
          timestamp: c.value.timestamp ? new Date(c.value.timestamp).toISOString() : new Date().toISOString(),
          data: uint8ToBase64(new Uint8Array(c.value.contents))
        });
      }
      c.continue();
    };
    req.onerror = () => reject(req.error);
  });
  const blob = new Blob([JSON.stringify({ game: "postal1-web", version: 1, files: entries }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "postal1-saves.json";
  a.click();
  URL.revokeObjectURL(url);
  setStatus("Exported " + entries.length + " save file(s).");
}

async function importSaves(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (!parsed || !Array.isArray(parsed.files)) throw new Error("Invalid save archive.");
  const db = await openSaveDB();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("FILE_DATA", "readwrite");
    const store = tx.objectStore("FILE_DATA");
    for (const item of parsed.files) {
      if (!item || !item.key || !item.data) continue;
      store.put({
        timestamp: new Date(item.timestamp || Date.now()),
        mode: item.mode || 33206,
        contents: base64ToUint8(item.data)
      }, item.key);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  savedFilesCount = await countSavedFiles();
  refreshMenuState();
  setStatus("Imported " + parsed.files.length + " save file(s).");
}

// ---------- Remote Asset Discovery & Download ----------
async function discoverRemoteSource() {
  try {
    const res = await fetch("resources/index.json", { cache: "no-cache" });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.files) && data.files.length > 0) {
        return { baseUrl: "resources/", files: data.files, chunks: data.chunks || {}, bytes: data.bytes || 0 };
      }
    }
  } catch {}

  try {
    const res = await fetch("/game-index", { cache: "no-cache" });
    if (res.ok) {
      const data = await res.json();
      const files = Array.isArray(data) ? data : (data && data.files);
      const bytes = Array.isArray(data) ? 0 : (data && data.bytes) || 0;
      if (files && files.length > 0) {
        return { baseUrl: "/game/", files, chunks: {}, bytes };
      }
    }
  } catch {}

  return null;
}

async function downloadAllAssets(source) {
  await clearCacheDB();
  const chunkEntries = Object.entries(source.chunks || {});
  const total = source.files.length + chunkEntries.length;
  let completed = 0;
  let downloadedBytes = 0;
  let cursor = 0;
  let batch = [];
  let batchBytes = 0;

  async function flushBatch() {
    if (!batch.length) return;
    const toWrite = batch;
    batch = [];
    batchBytes = 0;
    await writeCacheBatch(toWrite);
  }

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= source.files.length) break;
      const rel = source.files[idx];
      const url = source.baseUrl + rel.split("/").map(encodeURIComponent).join("/");
      const resp = await fetch(url);
      if (!resp.ok) throw new Error("Failed to fetch " + rel + " (" + resp.status + ")");
      const buf = new Uint8Array(await resp.arrayBuffer());
      batch.push([rel, buf]);
      batchBytes += buf.byteLength;
      downloadedBytes += buf.byteLength;
      completed++;
      if (batch.length >= CACHE_BATCH_FILES || batchBytes >= CACHE_BATCH_BYTES) {
        await flushBatch();
      }
      setProgress(completed / total);
      setStatus("Downloading game files: " + completed + " / " + total + " (" + formatMB(downloadedBytes) + ")");
    }
  }

  setProgress(0, true);
  const runners = [];
  for (let i = 0; i < FETCH_CONCURRENCY; i++) runners.push(worker());
  await Promise.all(runners);
  await flushBatch();

  // Download and reassemble any chunked large files in parallel with live byte progress
  for (const [targetRel, partList] of chunkEntries) {
    let chunkDownloaded = 0;
    let chunkTotal = 0;
    const partTotals = new Array(partList.length).fill(0);
    const partLoaded = new Array(partList.length).fill(0);

    const updateChunkStatus = () => {
      const totalStr = chunkTotal > 0 ? " / " + formatMB(chunkTotal) : "";
      setStatus(`Downloading ${targetRel}: ${formatMB(chunkDownloaded)}${totalStr}`);
      if (chunkTotal > 0) {
        const baseRatio = completed / total;
        const stepRatio = (1 / total) * (chunkDownloaded / chunkTotal);
        setProgress(Math.min(0.99, baseRatio + stepRatio));
      }
    };

    updateChunkStatus();
    const parts = await Promise.all(partList.map(async (partRel, i) => {
      const url = source.baseUrl + partRel.split("/").map(encodeURIComponent).join("/");
      const resp = await fetch(url);
      if (!resp.ok) throw new Error("Failed to fetch " + partRel + " (" + resp.status + ")");
      const cl = Number(resp.headers.get("content-length") || 0);
      if (cl > 0) {
        partTotals[i] = cl;
        chunkTotal = partTotals.reduce((a, b) => a + b, 0);
      }
      if (!resp.body || !resp.body.getReader) {
        const buf = new Uint8Array(await resp.arrayBuffer());
        partLoaded[i] = buf.byteLength;
        chunkDownloaded = partLoaded.reduce((a, b) => a + b, 0);
        updateChunkStatus();
        return buf;
      }
      const reader = resp.body.getReader();
      const chunksArr = [];
      let received = 0;
      let lastUi = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunksArr.push(value);
        received += value.byteLength;
        partLoaded[i] = received;
        chunkDownloaded = partLoaded.reduce((a, b) => a + b, 0);
        const now = performance.now();
        if (now - lastUi > 120) {
          lastUi = now;
          updateChunkStatus();
        }
      }
      updateChunkStatus();
      const out = new Uint8Array(received);
      let off = 0;
      for (const c of chunksArr) {
        out.set(c, off);
        off += c.byteLength;
      }
      return out;
    }));

    setStatus(`Saving ${targetRel} to browser cache...`);
    let mergedLen = 0;
    for (const p of parts) mergedLen += p.byteLength;
    downloadedBytes += mergedLen;
    const merged = new Uint8Array(mergedLen);
    let offset = 0;
    for (let i = 0; i < parts.length; i++) {
      merged.set(parts[i], offset);
      offset += parts[i].byteLength;
      parts[i] = null;
    }
    await writeCacheBatch([[targetRel, merged]]);
    completed++;
    setProgress(completed / total);
    setStatus("Downloading game files: " + completed + " / " + total + " (" + formatMB(downloadedBytes) + ")");
  }

  const meta = { complete: true, count: total, bytes: downloadedBytes, updatedAt: Date.now() };
  await writeCacheMeta(meta);
  cachedMeta = meta;
}

// ---------- Emscripten FS & Launch ----------
function ensureDir(FS, dirPath) {
  const parts = dirPath.split("/").filter(Boolean);
  let cur = "";
  for (const part of parts) {
    cur += "/" + part;
    try {
      FS.mkdir(cur);
    } catch {}
  }
}

function syncSavesToIDB() {
  if (!activeFS || syncInFlight) return;
  syncInFlight = true;
  activeFS.syncfs(false, (err) => {
    syncInFlight = false;
    if (err) console.warn("IDBFS save sync error:", err);
  });
}

async function loadEngineScript() {
  if (typeof window.createPostalModule === "function") {
    return window.createPostalModule;
  }
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "wasm-dist/postal.js?v=12";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load wasm-dist/postal.js"));
    document.head.appendChild(script);
  });
  if (typeof window.createPostalModule !== "function") {
    throw new Error("createPostalModule is not defined");
  }
  return window.createPostalModule;
}

function requestGameFullscreen() {
  if (!settings.autoFullscreen) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (req) {
    try { req.call(el).catch?.(() => {}); } catch {}
  }
}

async function launchGame() {
  setBusy(true);
  try {
    setProgress(0, true);
    setStatus("Initializing WebAssembly engine...");
    const createModule = engineFactory || await loadEngineScript();

    const mod = await createModule({
      canvas,
      locateFile: (path) => "wasm-dist/" + path + "?v=12",
      print: (txt) => console.log("[POSTAL]", txt),
      printErr: (txt) => console.warn("[POSTAL]", txt)
    });

    const FS = mod.FS;
    const IDBFS = mod.IDBFS;
    activeFS = FS;
    activeMod = mod;

    ensureDir(FS, "/game");
    ensureDir(FS, SAVE_MOUNT);

    setStatus("Mounting persistent saves...");
    FS.mount(IDBFS, {}, SAVE_MOUNT);
    await new Promise((resolve, reject) => {
      FS.syncfs(true, (err) => (err ? reject(err) : resolve()));
    });

    setStatus("Loading cached game files into memory...");
    const totalExpected = (cachedMeta && cachedMeta.count) || 1;
    const cachedFiles = await readAllCachedFiles((n) => {
      setProgress(Math.min(0.45, (n / totalExpected) * 0.45));
    });

    let written = 0;
    let postalIniBytes = null;
    for (const [rel, data] of cachedFiles) {
      const cleanRel = rel.replace(/^\/+/, "");
      const lower = cleanRel.toLowerCase();
      if (lower.startsWith("savegame/")) continue; // keep persistent saves in IDBFS
      const fullPath = "/game/" + cleanRel;
      const lastSlash = fullPath.lastIndexOf("/");
      if (lastSlash > 0) ensureDir(FS, fullPath.slice(0, lastSlash));
      let bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
      if (lower.endsWith(".ini")) {
        const text = new TextDecoder("latin1").decode(bytes).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        const clean = new Uint8Array(text.length);
        for (let i = 0; i < text.length; i++) clean[i] = text.charCodeAt(i) & 0xff;
        bytes = clean;
      } else if (lower.endsWith(".lgk")) {
        const text = new TextDecoder("latin1").decode(bytes).replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\n/g, "\r\n");
        const crlf = new Uint8Array(text.length);
        for (let i = 0; i < text.length; i++) crlf[i] = text.charCodeAt(i) & 0xff;
        bytes = crlf;
      }
      FS.writeFile(fullPath, bytes);
      if (lower === "postal.ini") postalIniBytes = bytes;
      written++;
      if (written % 25 === 0 || written === cachedFiles.length) {
        setProgress(0.45 + 0.55 * (written / cachedFiles.length));
        setStatus("Mounting files: " + written + " / " + cachedFiles.length);
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    // Ensure case-variant postal.ini exists for Unix prefs lookup
    if (postalIniBytes) {
      try { FS.stat("/game/postal.ini"); } catch { FS.writeFile("/game/postal.ini", postalIniBytes); }
      try { FS.stat("/game/POSTAL.INI"); } catch { FS.writeFile("/game/POSTAL.INI", postalIniBytes); }
    }

    FS.chdir("/game");

    setProgress(null);
    menu.hidden = true;
    canvas.classList.add("active");
    if (hudTopLeft) hudTopLeft.hidden = false;
    gameRunning = true;
    inGameMenu = true;
    syncTouchHudVisibility();
    updateFpsLoop();
    requestGameFullscreen();
    canvas.focus({ preventScroll: true });

    setInterval(syncSavesToIDB, 5000);
    window.addEventListener("pagehide", syncSavesToIDB);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") syncSavesToIDB();
    });

    window.__onPostalExit = () => {
      if (!gameRunning) return;
      gameRunning = false;
      if (document.pointerLockElement && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch {}
      }
      if (document.fullscreenElement && document.exitFullscreen) {
        try { document.exitFullscreen().catch?.(() => {}); } catch {}
      }
      const finish = () => {
        window.location.reload();
      };
      if (activeFS && !syncInFlight) {
        syncInFlight = true;
        let done = false;
        const once = () => {
          if (done) return;
          done = true;
          syncInFlight = false;
          finish();
        };
        setTimeout(once, 800);
        try {
          activeFS.syncfs(false, once);
        } catch {
          once();
        }
      } else {
        finish();
      }
    };

    mod.callMain([]);
  } catch (err) {
    console.error(err);
    menu.hidden = false;
    canvas.classList.remove("active");
    if (hudTopLeft) hudTopLeft.hidden = true;
    if (hudSoundPop) hudSoundPop.hidden = true;
    if (touchHud) touchHud.hidden = true;
    gameRunning = false;
    setProgress(null);
    setStatus("Error: " + (err && err.message ? err.message : String(err)));
    setBusy(false);
  }
}

// ---------- Pointer Lock & Context Menu ----------
canvas.addEventListener("contextmenu", (e) => {
  if (gameRunning) e.preventDefault();
});

canvas.addEventListener("mousedown", () => {
  if (!gameRunning || isTouchEnabled()) return;
  canvas.focus({ preventScroll: true });
  if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
    try {
      const p = canvas.requestPointerLock();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }
});

// ---------- Keyboard & Touch Helpers ----------
const preventKeys = new Set(["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "F1", "F9", "Tab", "AltLeft", "AltRight"]);
window.addEventListener("keydown", (e) => {
  if (!gameRunning) return;
  if (preventKeys.has(e.code)) e.preventDefault();
}, { passive: false });

function dispatchKey(type, code, key, keyCode) {
  const ev = new KeyboardEvent(type, {
    code,
    key,
    keyCode,
    which: keyCode,
    bubbles: true,
    cancelable: true
  });
  window.dispatchEvent(ev);
}

function bindTapButton(btn, code, key, keyCode) {
  if (!btn) return;
  let lastTap = 0;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const now = performance.now();
    if (now - lastTap < 130) return;
    lastTap = now;
    btn.classList.add("active");
    dispatchKey("keydown", code, key, keyCode);
    setTimeout(() => {
      dispatchKey("keyup", code, key, keyCode);
      btn.classList.remove("active");
    }, 45);
  });
}

function bindHoldButton(btn, code, key, keyCode) {
  if (!btn) return;
  let active = false;
  const down = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (active) return;
    active = true;
    btn.classList.add("active");
    dispatchKey("keydown", code, key, keyCode);
  };
  const up = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!active) return;
    active = false;
    btn.classList.remove("active");
    dispatchKey("keyup", code, key, keyCode);
  };
  btn.addEventListener("pointerdown", down);
  btn.addEventListener("pointerup", up);
  btn.addEventListener("pointercancel", up);
  btn.addEventListener("pointerleave", up);
}

function bindToggleButton(btn, code, key, keyCode) {
  if (!btn) return;
  let active = false;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    active = !active;
    btn.classList.toggle("active", active);
    dispatchKey(active ? "keydown" : "keyup", code, key, keyCode);
  });
}

if (touchHud) {
  touchHud.addEventListener("mousedown", (e) => e.stopPropagation());

  // Menu D-pad + Enter + Back (strict single-step tap)
  bindTapButton(touchUpBtn, "ArrowUp", "ArrowUp", 38);
  bindTapButton(touchDownBtn, "ArrowDown", "ArrowDown", 40);
  bindTapButton(touchLeftBtn, "ArrowLeft", "ArrowLeft", 37);
  bindTapButton(touchRightBtn, "ArrowRight", "ArrowRight", 39);
  bindTapButton(touchMenuEnterBtn, "Enter", "Enter", 13);
  bindTapButton(touchMenuEscBtn, "Escape", "Escape", 27);

  // Gameplay buttons
  bindToggleButton(touchRunBtn, "ShiftLeft", "Shift", 16);
  bindToggleButton(touchDuckBtn, "KeyF", "f", 70);
  bindHoldButton(touchExecBtn, "KeyX", "x", 88);
  bindTapButton(touchSuicideBtn, "KeyQ", "q", 81);
  bindHoldButton(touchEnterBtn, "Enter", "Enter", 13);
  bindHoldButton(touchEscBtn, "Escape", "Escape", 27);
  bindHoldButton(touchWepPrevBtn, "BracketLeft", "[", 219);
  bindHoldButton(touchWepNextBtn, "BracketRight", "]", 221);

  let touchAimX = 320;
  let touchAimY = 240;
  let fireBtnHeld = false;
  let aimStickFiring = false;
  const syncTouchAim = () => {
    const firing = fireBtnHeld || aimStickFiring;
    if (activeMod && typeof activeMod._postal_set_touch_aim === "function") {
      activeMod._postal_set_touch_aim(Math.round(touchAimX), Math.round(touchAimY), firing ? 1 : 0);
    }
  };

  if (touchFireBtn) {
    const fireDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      fireBtnHeld = true;
      touchFireBtn.classList.add("active");
      syncTouchAim();
      dispatchKey("keydown", "ControlLeft", "Control", 17);
    };
    const fireUp = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!fireBtnHeld) return;
      fireBtnHeld = false;
      touchFireBtn.classList.remove("active");
      syncTouchAim();
      dispatchKey("keyup", "ControlLeft", "Control", 17);
    };
    touchFireBtn.addEventListener("pointerdown", fireDown);
    touchFireBtn.addEventListener("pointerup", fireUp);
    touchFireBtn.addEventListener("pointercancel", fireUp);
    touchFireBtn.addEventListener("pointerleave", fireUp);
  }

  if (touchGrenBtn) {
    let grenHeld = false;
    const grenDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (grenHeld) return;
      grenHeld = true;
      touchGrenBtn.classList.add("active");
      touchSlotBtns.forEach((b) => b.classList.toggle("active", b.dataset.code === "Digit4"));
      dispatchKey("keydown", "Digit4", "4", 52);
      setTimeout(() => dispatchKey("keyup", "Digit4", "4", 52), 35);
      setTimeout(() => {
        if (!grenHeld) return;
        fireBtnHeld = true;
        syncTouchAim();
        dispatchKey("keydown", "ControlLeft", "Control", 17);
      }, 45);
    };
    const grenUp = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!grenHeld) return;
      grenHeld = false;
      touchGrenBtn.classList.remove("active");
      fireBtnHeld = false;
      syncTouchAim();
      dispatchKey("keyup", "ControlLeft", "Control", 17);
    };
    touchGrenBtn.addEventListener("pointerdown", grenDown);
    touchGrenBtn.addEventListener("pointerup", grenUp);
    touchGrenBtn.addEventListener("pointercancel", grenUp);
    touchGrenBtn.addEventListener("pointerleave", grenUp);
  }

  if (touchNextBtn) {
    touchNextBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      touchNextBtn.classList.add("active");
      if (activeMod && typeof activeMod._postal_trigger_next_level === "function") {
        activeMod._postal_trigger_next_level();
      }
      dispatchKey("keydown", "F1", "F1", 112);
    });
    const nextUp = (e) => {
      e.preventDefault();
      touchNextBtn.classList.remove("active");
      dispatchKey("keyup", "F1", "F1", 112);
    };
    touchNextBtn.addEventListener("pointerup", nextUp);
    touchNextBtn.addEventListener("pointercancel", nextUp);
  }

  for (const slot of touchSlotBtns) {
    const code = slot.dataset.code;
    const digit = code.replace("Digit", "");
    slot.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      touchSlotBtns.forEach((b) => b.classList.remove("active"));
      slot.classList.add("active");
      dispatchKey("keydown", code, digit, 48 + Number(digit));
    });
    const slotUp = (e) => {
      e.preventDefault();
      dispatchKey("keyup", code, digit, 48 + Number(digit));
    };
    slot.addEventListener("pointerup", slotUp);
    slot.addEventListener("pointercancel", slotUp);
  }

  if (touchFsBtn) {
    touchFsBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch?.(() => {});
      } else {
        document.exitFullscreen?.().catch?.(() => {});
      }
    });
  }

  // Left virtual joystick -> WASD (Pointer Events: works on touch & desktop preview)
  if (touchStick && touchKnob) {
    let stickPtrId = null;
    const dirs = { w: false, a: false, s: false, d: false };
    const setDir = (k, code, keyCode, on) => {
      if (dirs[k] === on) return;
      dirs[k] = on;
      dispatchKey(on ? "keydown" : "keyup", code, k, keyCode);
    };
    const updateStick = (e) => {
      const rect = touchStick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.4;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      touchKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      const dead = maxR * 0.26;
      setDir("w", "KeyW", 87, dy < -dead);
      setDir("s", "KeyS", 83, dy > dead);
      setDir("a", "KeyA", 65, dx < -dead);
      setDir("d", "KeyD", 68, dx > dead);
    };
    const resetStick = () => {
      stickPtrId = null;
      touchKnob.style.transform = "translate(0px, 0px)";
      setDir("w", "KeyW", 87, false);
      setDir("s", "KeyS", 83, false);
      setDir("a", "KeyA", 65, false);
      setDir("d", "KeyD", 68, false);
    };
    touchStick.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (stickPtrId !== null) return;
      stickPtrId = e.pointerId;
      touchStick.setPointerCapture?.(e.pointerId);
      updateStick(e);
    });
    touchStick.addEventListener("pointermove", (e) => {
      if (e.pointerId !== stickPtrId) return;
      e.preventDefault();
      updateStick(e);
    });
    touchStick.addEventListener("pointerup", (e) => {
      if (e.pointerId === stickPtrId) resetStick();
    });
    touchStick.addEventListener("pointercancel", (e) => {
      if (e.pointerId === stickPtrId) resetStick();
    });
  }

  // Right combined AIM & FIRE stick: touch/hold fires immediately, drag aims 360° while firing
  if (touchAimStick && touchAimKnob) {
    let aimPtrId = null;
    const setFiringKey = (on) => {
      if (aimStickFiring === on) return;
      aimStickFiring = on;
      touchAimStick.classList.toggle("firing", on);
      syncTouchAim();
      dispatchKey(on ? "keydown" : "keyup", "ControlLeft", "Control", 17);
    };
    const updateAim = (e) => {
      const rect = touchAimStick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.42;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      touchAimKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      if (dist > maxR * 0.12) {
        const nx = dx / maxR;
        const ny = dy / maxR;
        touchAimX = Math.max(0, Math.min(639, 320 + nx * 240));
        touchAimY = Math.max(0, Math.min(479, 240 + ny * 180));
        syncTouchAim();
      }
      setFiringKey(true);
    };
    const resetAim = () => {
      aimPtrId = null;
      touchAimKnob.style.transform = "translate(0px, 0px)";
      setFiringKey(false);
    };
    touchAimStick.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (aimPtrId !== null) return;
      aimPtrId = e.pointerId;
      touchAimStick.setPointerCapture?.(e.pointerId);
      updateAim(e);
    });
    touchAimStick.addEventListener("pointermove", (e) => {
      if (e.pointerId !== aimPtrId) return;
      e.preventDefault();
      updateAim(e);
    });
    touchAimStick.addEventListener("pointerup", (e) => {
      if (e.pointerId === aimPtrId) resetAim();
    });
    touchAimStick.addEventListener("pointercancel", (e) => {
      if (e.pointerId === aimPtrId) resetAim();
    });
  }
}

// ---------- UI Wiring ----------
dockToggleBtn.addEventListener("click", () => {
  const open = !sideDock.hidden;
  sideDock.hidden = open;
  dockToggleBtn.setAttribute("aria-expanded", String(!open));
});

document.addEventListener("click", (e) => {
  if (!sideDock.hidden && !sideDock.contains(e.target) && !dockToggleBtn.contains(e.target)) {
    sideDock.hidden = true;
    dockToggleBtn.setAttribute("aria-expanded", "false");
  }
});

optFps.addEventListener("change", () => {
  settings.showFps = optFps.checked;
  saveSettings();
  updateFpsLoop();
});

optFs.addEventListener("change", () => {
  settings.autoFullscreen = optFs.checked;
  saveSettings();
});

if (optTouch) {
  optTouch.addEventListener("change", () => {
    settings.touchControls = optTouch.checked;
    saveSettings();
    syncSettingsUi();
  });
}

function setVolume(val) {
  settings.volume = Math.max(0, Math.min(1, Number(val)));
  if (settings.volume > 0) settings.muted = false;
  saveSettings();
  syncAudioState();
}

function toggleMute() {
  if (settings.muted || settings.volume <= 0.001) {
    settings.muted = false;
    if (settings.volume <= 0.001) settings.volume = 0.8;
  } else {
    settings.muted = true;
  }
  saveSettings();
  syncAudioState();
}

if (optVol) optVol.addEventListener("input", () => setVolume(optVol.value));
if (optMute) optMute.addEventListener("click", toggleMute);
if (hudVol) hudVol.addEventListener("input", () => setVolume(hudVol.value));
if (hudMute) hudMute.addEventListener("click", toggleMute);

if (hudSoundBtn && hudSoundPop) {
  hudSoundBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    hudSoundPop.hidden = !hudSoundPop.hidden;
  });
  hudTopLeft?.addEventListener("mousedown", (e) => e.stopPropagation());
  document.addEventListener("click", (e) => {
    if (!hudSoundPop.hidden && !hudTopLeft.contains(e.target)) {
      hudSoundPop.hidden = true;
    }
  });
}

if (optBtnSize) {
  optBtnSize.addEventListener("input", () => {
    settings.buttonScale = Number(optBtnSize.value);
    saveSettings();
    syncSettingsUi();
  });
}

playCachedBtn.addEventListener("click", () => {
  if (!busy) launchGame();
});

downloadSiteBtn.addEventListener("click", async () => {
  if (busy || !remoteSource) return;
  setBusy(true);
  try {
    await downloadAllAssets(remoteSource);
    await launchGame();
  } catch (err) {
    console.error(err);
    setProgress(null);
    setStatus("Download failed: " + (err && err.message ? err.message : String(err)));
    setBusy(false);
  }
});

redownloadBtn.addEventListener("click", async () => {
  if (busy || !remoteSource) return;
  sideDock.hidden = true;
  setBusy(true);
  try {
    await downloadAllAssets(remoteSource);
    setProgress(null);
    setStatus("Game files re-downloaded.");
  } catch (err) {
    setProgress(null);
    setStatus("Re-download failed: " + (err && err.message ? err.message : String(err)));
  } finally {
    setBusy(false);
  }
});

clearCacheBtn.addEventListener("click", async () => {
  if (busy) return;
  sideDock.hidden = true;
  setBusy(true);
  try {
    await clearCacheDB();
    cachedMeta = null;
    setStatus("Cached game files deleted.");
  } finally {
    setBusy(false);
  }
});

exportSavesBtn.addEventListener("click", () => {
  if (!busy) exportSaves().catch((e) => setStatus("Export error: " + e.message));
});

importSavesBtn.addEventListener("click", () => {
  if (!busy) importSavesInput.click();
});

importSavesInput.addEventListener("change", async () => {
  const file = importSavesInput.files && importSavesInput.files[0];
  importSavesInput.value = "";
  if (!file) return;
  setBusy(true);
  try {
    await importSaves(file);
  } catch (err) {
    setStatus("Import error: " + (err && err.message ? err.message : String(err)));
  } finally {
    setBusy(false);
  }
});

if (hudNextLevel) {
  hudNextLevel.addEventListener("mousedown", (e) => e.stopPropagation());
  hudNextLevel.addEventListener("click", (e) => {
    e.stopPropagation();
    if (activeMod && typeof activeMod._postal_trigger_next_level === "function") {
      activeMod._postal_trigger_next_level();
    } else {
      dispatchKey("keydown", "F1", "F1", 112);
      setTimeout(() => dispatchKey("keyup", "F1", "F1", 112), 50);
    }
    canvas.focus({ preventScroll: true });
  });
}

if (achOpenBtn && achModal) {
  achOpenBtn.addEventListener("click", () => {
    renderAchievementsUi();
    achModal.hidden = false;
  });
}
if (achCloseBtn && achModal) {
  achCloseBtn.addEventListener("click", () => { achModal.hidden = true; });
  achModal.addEventListener("click", (e) => {
    if (e.target === achModal) achModal.hidden = true;
  });
}

// ---------- Boot ----------
async function init() {
  syncSettingsUi();
  await loadAchievementIcons();
  renderAchievementsUi();
  setStatus("Checking engine and cached game files...");
  try {
    const [factory, meta, remote, saves] = await Promise.all([
      loadEngineScript(),
      readCacheMeta(),
      discoverRemoteSource(),
      countSavedFiles()
    ]);
    engineFactory = factory;
    cachedMeta = meta;
    remoteSource = remote;
    savedFilesCount = saves;
    engineReady = true;
    refreshMenuState();
  } catch (err) {
    console.error(err);
    setStatus("Init error: " + (err && err.message ? err.message : String(err)));
  }
}

init();
