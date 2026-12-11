/* =========================================================
   CONFIGURACIÓN DE LA PÁGINA DE DESCARGA GATO PLAY
   ========================================================= */
const CONFIG = {
  // Enlace directo de respaldo (GitHub Releases o tu Worker /descargar)
  apkUrl: "https://github.com/alfajossems-prog/GatoPlay/releases/latest/download/GatoPlay.apk",

  // Si subes esta página junto a version.json en GitHub Pages,
  // leerá la versión y el enlace de descarga automáticamente.
    versionJsonUrl: "https://alfajossems-prog.github.io/GatoPlay/version.json",

  fallbackVersion: "v1.0.15",


  // Pósters de fondo para el muro diagonal (TMDB w342: ligeros y rápidos)
  // Puedes reemplazarlos con cualquier póster de tu catálogo
  posters: [
    "https://image.tmdb.org/t/p/w342/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    "https://image.tmdb.org/t/p/w342/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    "https://image.tmdb.org/t/p/w342/d5NXSklXo0qyIYkgV94XAgMIckC.jpg",
    "https://image.tmdb.org/t/p/w342/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    "https://image.tmdb.org/t/p/w342/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
    "https://image.tmdb.org/t/p/w342/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    "https://image.tmdb.org/t/p/w342/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg",
    "https://image.tmdb.org/t/p/w342/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    "https://image.tmdb.org/t/p/w342/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
    "https://image.tmdb.org/t/p/w342/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
    "https://image.tmdb.org/t/p/w342/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg",
    "https://image.tmdb.org/t/p/w342/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    "https://image.tmdb.org/t/p/w342/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
    "https://image.tmdb.org/t/p/w342/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg",
    "https://image.tmdb.org/t/p/w342/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    "https://image.tmdb.org/t/p/w342/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg",
    "https://image.tmdb.org/t/p/w342/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg",
    "https://image.tmdb.org/t/p/w342/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
    "https://image.tmdb.org/t/p/w342/u3bZgnGQ9T01sWNhyveQz0wH0Hl.jpg",
    "https://image.tmdb.org/t/p/w342/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
    "https://image.tmdb.org/t/p/w342/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg"
  ]
};

let activeDownloadUrl = CONFIG.apkUrl;
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 3400);
}

function buildPosterWall() {
  const wall = document.getElementById("posterWall");
  if (!wall) return;

  const list = CONFIG.posters;
  const totalTiles = 28;
  const frag = document.createDocumentFragment();

  for (let i = 0; i < totalTiles; i++) {
    const tile = document.createElement("div");
    tile.className = "poster-tile";

    const url = list[i % list.length];
    if (url) {
      const img = document.createElement("img");
      img.src = url;
      img.alt = "";
      img.loading = i < 9 ? "eager" : "lazy";
      img.decoding = "async";
      img.onerror = () => img.remove();
      tile.appendChild(img);
    }

    frag.appendChild(tile);
  }

  wall.appendChild(frag);
}

function applyReleaseMeta(versionText, apkUrl) {
  if (apkUrl) activeDownloadUrl = apkUrl;

  const btn = document.getElementById("btnDownloadApk");
  const pill = document.getElementById("versionPill");
  const meta = document.getElementById("metaVersion");

  if (btn) btn.href = activeDownloadUrl;

  const cleanVersion = versionText
    ? (String(versionText).startsWith("v") ? versionText : "v" + versionText)
    : CONFIG.fallbackVersion;

  if (pill) pill.textContent = `${cleanVersion} · APK`;
  if (meta) meta.textContent = `Versión ${cleanVersion}`;
}

async function loadLatestVersion() {
  applyReleaseMeta(CONFIG.fallbackVersion, CONFIG.apkUrl);
  if (!CONFIG.versionJsonUrl) return;

  try {
    const res = await fetch(`${CONFIG.versionJsonUrl}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const version = data.versionName || data.version || data.latestVersion || CONFIG.fallbackVersion;
    const url = data.apkUrl || data.downloadUrl || data.url || CONFIG.apkUrl;
    applyReleaseMeta(version, url);
  } catch (_) {
    // En vista previa local de TrebEdit conserva los valores por defecto sin error
  }
}

function triggerDownload(e) {
  if (!activeDownloadUrl || activeDownloadUrl === "#") {
    if (e) e.preventDefault();
    showToast("Configura el enlace del APK en app.js");
    return;
  }

  const label = document.getElementById("btnDownloadText");
  if (label) {
    const original = label.textContent;
    label.textContent = "Iniciando descarga...";
    setTimeout(() => {
      label.textContent = original;
    }, 2600);
  }
  showToast("Descargando Gato Play APK...");
}

function setupModal() {
  const modal = document.getElementById("installModal");
  const btnOpen = document.getElementById("btnOpenGuide");
  const btnClose = document.getElementById("btnCloseGuide");
  const btnGuideDownload = document.getElementById("btnGuideDownload");
  const btnMainDownload = document.getElementById("btnDownloadApk");

  const open = () => modal && modal.classList.remove("hidden");
  const close = () => modal && modal.classList.add("hidden");

  if (btnOpen) btnOpen.addEventListener("click", open);
  if (btnClose) btnClose.addEventListener("click", close);

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  if (btnMainDownload) {
    btnMainDownload.addEventListener("click", triggerDownload);
  }

  if (btnGuideDownload) {
    btnGuideDownload.addEventListener("click", () => {
      close();
      triggerDownload();
      window.location.href = activeDownloadUrl;
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  buildPosterWall();
  loadLatestVersion();
  setupModal();
});
