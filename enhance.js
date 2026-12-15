/*
 * MimiAnime player enhancements
 * Adds keyboard shortcuts, double-click fullscreen and a shortcuts/ad-free help panel.
 * Runs alongside the React app; does not modify playback logic.
 */
(() => {
  if (window.__mimiEnhanced) return;
  window.__mimiEnhanced = true;

  const style = document.createElement("style");
  style.textContent = `
    #mimi-toast {
      position: fixed; left: 50%; bottom: 32px; transform: translateX(-50%) translateY(8px);
      background: #1b0f1f; color: #f8eef5; border: 1px solid rgba(244,63,157,.45);
      border-radius: 10px; padding: 9px 14px; font: 600 13px/1.35 Outfit, Inter, sans-serif;
      box-shadow: 0 10px 30px rgba(0,0,0,.5); z-index: 2147483000;
      opacity: 0; pointer-events: none; transition: opacity .18s ease, transform .18s ease;
      max-width: min(90vw, 420px); text-align: center;
    }
    #mimi-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    #mimi-help-btn {
      position: fixed; left: max(16px, env(safe-area-inset-left)); bottom: max(16px, env(safe-area-inset-bottom));
      width: 40px; height: 40px; border-radius: 999px; border: 1px solid rgba(244,63,157,.5);
      background: rgba(27,15,31,.92); color: #ff8fc2; font: 800 17px/1 Outfit, Inter, sans-serif;
      display: none; align-items: center; justify-content: center; cursor: pointer;
      z-index: 2147482000; box-shadow: 0 6px 20px rgba(0,0,0,.45); backdrop-filter: blur(6px);
    }
    #mimi-help-btn.show { display: flex; }
    #mimi-help-btn:hover { background: #f43f9d; color: #1b0f1f; }
    #mimi-help-backdrop {
      position: fixed; inset: 0; background: rgba(8,4,10,.72); backdrop-filter: blur(4px);
      display: none; align-items: center; justify-content: center; padding: 16px;
      z-index: 2147483100;
    }
    #mimi-help-backdrop.show { display: flex; }
    #mimi-help-card {
      width: min(100%, 430px); max-height: min(86vh, 640px); overflow: auto;
      background: #160c1a; border: 1px solid rgba(244,63,157,.35); border-radius: 16px;
      padding: 20px; color: #f3e9f1; font: 400 13px/1.55 Outfit, Inter, sans-serif;
      box-shadow: 0 24px 70px rgba(0,0,0,.6);
    }
    #mimi-help-card h2 { margin: 0 0 4px; font-size: 18px; color: #fff; }
    #mimi-help-card p.sub { margin: 0 0 14px; color: #c7a9bd; font-size: 12px; }
    #mimi-help-card .row { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,.07); }
    #mimi-help-card .row span:last-child { color: #c7a9bd; text-align: right; }
    #mimi-help-card kbd { background: #2a1630; border: 1px solid #47243f; border-bottom-width: 2px; border-radius: 5px; padding: 1px 6px; font: 600 11px/1.6 ui-monospace, monospace; color: #ffb3d4; }
    #mimi-help-card .note { margin-top: 14px; padding: 10px 12px; border-radius: 10px; background: rgba(244,63,157,.08); border: 1px solid rgba(244,63,157,.22); color: #e8c8da; font-size: 12px; }
    #mimi-help-card .close { float: right; cursor: pointer; border: 0; background: none; color: #c7a9bd; font-size: 22px; line-height: 1; padding: 0 2px; }
    #mimi-help-card .close:hover { color: #fff; }
    video:focus-visible { outline: 2px solid #f43f9d; outline-offset: 2px; }
    body.mimi-apk-bar-open { padding-top: 44px; }
    body.mimi-apk-bar-open header.fixed.top-0 { top: 44px !important; }
    #mimi-apk-banner {
      position: fixed; top: 0; left: 0; right: 0; height: 44px; z-index: 60;
      display: none; align-items: center; justify-content: space-between; gap: 10px;
      padding: 0 12px;
      background: linear-gradient(90deg, #160c1a 0%, #24102b 50%, #160c1a 100%);
      border-bottom: 1px solid rgba(244,63,157,.45);
      box-shadow: 0 4px 18px rgba(0,0,0,.45);
      font: 500 12.5px/1.2 Outfit, Inter, sans-serif; color: #f8eef5;
    }
    #mimi-apk-banner.show { display: flex; }
    #mimi-apk-banner .mimi-apk-left {
      display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1;
    }
    #mimi-apk-banner .mimi-apk-left img {
      width: 26px; height: 26px; border-radius: 7px; flex-shrink: 0; object-fit: cover;
      border: 1px solid rgba(244,63,157,.5);
    }
    #mimi-apk-banner .mimi-apk-text {
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    #mimi-apk-banner .mimi-apk-sub { color: #cfa8c2; margin-left: 6px; font-weight: 400; }
    #mimi-apk-banner .mimi-apk-actions {
      display: flex; align-items: center; gap: 8px; flex-shrink: 0;
    }
    #mimi-apk-banner .mimi-apk-btn {
      display: inline-flex; align-items: center; gap: 5px;
      background: linear-gradient(135deg, #f43f9d, #c026d3);
      color: #fff; text-decoration: none; font-weight: 700; font-size: 12px;
      padding: 6px 12px; border-radius: 999px;
      box-shadow: 0 2px 10px rgba(244,63,157,.4);
      transition: transform .15s ease, filter .15s ease;
    }
    #mimi-apk-banner .mimi-apk-btn:hover { transform: translateY(-1px); filter: brightness(1.08); }
    #mimi-apk-banner .mimi-apk-close {
      border: 0; background: transparent; color: #c7a9bd; cursor: pointer;
      font-size: 18px; line-height: 1; padding: 2px 4px;
    }
    #mimi-apk-banner .mimi-apk-close:hover { color: #fff; }
    @media (max-width: 640px) {
      #mimi-apk-banner .mimi-apk-sub { display: none; }
      #mimi-apk-banner { padding: 0 8px; gap: 6px; }
      #mimi-apk-banner .mimi-apk-btn { padding: 5px 10px; font-size: 11.5px; }
    }
  `;
  document.head.appendChild(style);

  let toastEl = null;
  let toastTimer = 0;
  function toast(message, ms = 1700) {
    if (!document.body) return;
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "mimi-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
  }

  function fmt(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
  }

  function currentVideo() {
    return document.querySelector("video");
  }

  function toggleFullscreen(video) {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      return;
    }
    if (video.requestFullscreen) {
      video.requestFullscreen().catch(() => toast("Fullscreen was blocked"));
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    } else {
      toast("Fullscreen is not available here");
    }
  }

  function cycleCaptions(video) {
    const tracks = video.textTracks;
    if (!tracks || tracks.length === 0) {
      toast("No caption track on this source");
      return;
    }
    let showing = -1;
    for (let i = 0; i < tracks.length; i++) {
      if (tracks[i].mode === "showing") showing = i;
    }
    const next = (showing + 1) % (tracks.length + 1);
    for (let i = 0; i < tracks.length; i++) tracks[i].mode = "disabled";
    if (next === tracks.length) {
      toast("Captions off");
    } else {
      tracks[next].mode = "showing";
      toast(`Captions: ${tracks[next].label || tracks[next].language || "on"}`);
    }
  }

  function changeVolume(video, delta) {
    const next = Math.max(0, Math.min(1, Math.round((video.volume + delta) * 10) / 10));
    video.volume = next;
    video.muted = next === 0;
    toast(`Volume ${Math.round(next * 100)}%`);
  }

  function changeSpeed(video, delta) {
    const next = Math.max(0.25, Math.min(2, Math.round((video.playbackRate + delta) * 100) / 100));
    video.playbackRate = next;
    toast(`Speed ${next}x`);
  }

  function seek(video, delta) {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    video.currentTime = Math.max(0, Math.min(duration || video.currentTime + delta, video.currentTime + delta));
    toast(`${delta > 0 ? "+" : ""}${delta}s · ${fmt(video.currentTime)}`);
  }

  document.addEventListener("keydown", (event) => {
    const video = currentVideo();
    if (!video || event.ctrlKey || event.metaKey || event.altKey) return;
    const tag = (event.target && event.target.tagName || "").toLowerCase();
    if (["input", "textarea", "select", "button", "a"].includes(tag) || (event.target && event.target.isContentEditable)) return;

    const key = event.key;
    let handled = true;
    switch (key) {
      case " ":
      case "k":
        if (video.paused) video.play().catch(() => toast("Playback was blocked"));
        else video.pause();
        toast(video.paused ? "Paused" : "Playing");
        break;
      case "ArrowRight":
      case "l":
        seek(video, 5);
        break;
      case "ArrowLeft":
      case "j":
        seek(video, -5);
        break;
      case "ArrowUp":
        changeVolume(video, 0.1);
        break;
      case "ArrowDown":
        changeVolume(video, -0.1);
        break;
      case "m":
        video.muted = !video.muted;
        toast(video.muted ? "Muted" : "Unmuted");
        break;
      case "f":
        toggleFullscreen(video);
        break;
      case "p":
        if (document.pictureInPictureElement) document.exitPictureInPicture?.();
        else if (video.requestPictureInPicture) video.requestPictureInPicture().catch(() => toast("Picture-in-picture is not available"));
        break;
      case "c":
        cycleCaptions(video);
        break;
      case ",":
        changeSpeed(video, -0.25);
        break;
      case ".":
        changeSpeed(video, 0.25);
        break;
      case "?":
        toggleHelp(true);
        break;
      default:
        handled = false;
    }
    if (handled) event.preventDefault();
  });

  // Double-click the video for fullscreen.
  const seenVideos = new WeakSet();
  function bindVideo(video) {
    if (!video || seenVideos.has(video)) return;
    seenVideos.add(video);
    video.addEventListener("dblclick", (event) => {
      event.preventDefault();
      toggleFullscreen(video);
    });
  }

  // Help panel
  let helpVisible = false;
  function ensureHelp() {
    if (document.getElementById("mimi-help-backdrop")) return;
    const btn = document.createElement("button");
    btn.id = "mimi-help-btn";
    btn.type = "button";
    btn.title = "Player shortcuts";
    btn.setAttribute("aria-label", "Player shortcuts and source help");
    btn.textContent = "?";
    btn.addEventListener("click", () => toggleHelp(true));
    document.body.appendChild(btn);

    const backdrop = document.createElement("div");
    backdrop.id = "mimi-help-backdrop";
    backdrop.innerHTML = `
      <div id="mimi-help-card" role="dialog" aria-modal="true" aria-label="Player shortcuts">
        <button class="close" type="button" aria-label="Close">×</button>
        <h2>Watch shortcuts</h2>
        <p class="sub">These control the built-in backup player. The recommended Server&nbsp;2 has its own controls.</p>
        <div class="row"><span><kbd>Space</kbd> / <kbd>K</kbd></span><span>Play / pause</span></div>
        <div class="row"><span><kbd>←</kbd> <kbd>→</kbd> or <kbd>J</kbd> <kbd>L</kbd></span><span>Seek 5 seconds</span></div>
        <div class="row"><span><kbd>↑</kbd> <kbd>↓</kbd></span><span>Volume</span></div>
        <div class="row"><span><kbd>M</kbd></span><span>Mute</span></div>
        <div class="row"><span><kbd>F</kbd> / double-click</span><span>Fullscreen</span></div>
        <div class="row"><span><kbd>P</kbd></span><span>Picture-in-picture</span></div>
        <div class="row"><span><kbd>C</kbd></span><span>Captions on / off</span></div>
        <div class="row"><span><kbd>,</kbd> <kbd>.</kbd></span><span>Playback speed</span></div>
        <div class="row"><span><kbd>?</kbd></span><span>This panel</span></div>
        <div class="note"><strong>About ads:</strong> MimiAnime itself has no ad code. Server&nbsp;2 is the recommended third-party player; if a backup source ever opens a popup, close it and switch back to Server&nbsp;2.</div>
      </div>`;
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) toggleHelp(false);
    });
    backdrop.querySelector(".close").addEventListener("click", () => toggleHelp(false));
  }

  function toggleHelp(show) {
    ensureHelp();
    helpVisible = show === undefined ? !helpVisible : show;
    const backdrop = document.getElementById("mimi-help-backdrop");
    if (backdrop) backdrop.classList.toggle("show", helpVisible);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && helpVisible) toggleHelp(false);
  });

  function isWatchPage() {
    return location.pathname.startsWith("/watch/");
  }

  let tipShown = false;
  function routeUpdate() {
    ensureHelp();
    const onWatch = isWatchPage();
    const video = currentVideo();
    const btn = document.getElementById("mimi-help-btn");
    const videoReady = !!video && !video.hidden;
    if (btn) btn.classList.toggle("show", onWatch && videoReady);
    if (video) bindVideo(video);
    if (onWatch && video && !tipShown) {
      tipShown = true;
      try {
        if (!sessionStorage.getItem("mimi-watch-tip")) {
          sessionStorage.setItem("mimi-watch-tip", "1");
          setTimeout(() => toast("Tip: Server 2 is the recommended player · press ? for shortcuts", 4200), 1800);
        }
      } catch {}
    }
    if (!onWatch && helpVisible) toggleHelp(false);
  }

  // React Router updates history without a full page load.
  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function () {
      const result = original.apply(this, arguments);
      setTimeout(routeUpdate, 60);
      return result;
    };
  }
  window.addEventListener("popstate", routeUpdate);
  window.addEventListener("hashchange", routeUpdate);

  // Watch for lazily-mounted videos (episode/source changes) and header navigation drawer.
  const observer = new MutationObserver(() => {
    ensureNavReleaseLink();
    const video = currentVideo();
    if (video) bindVideo(video);
    const btn = document.getElementById("mimi-help-btn");
    if (btn) btn.classList.toggle("show", isWatchPage() && !!video && !video.hidden);
  });

  const RELEASES_PAGE_URL = "https://github.com/kibaofficialltd/mimianime-app/releases/latest";
  const APK_DOWNLOAD_URL = "https://github.com/kibaofficialltd/mimianime-app/releases/latest/download/MimiAnime-v1.0.0.apk";

  function ensureNavReleaseLink() {
    const desktopNav = document.querySelector("header nav");
    if (desktopNav && !desktopNav.querySelector(".mimi-nav-release")) {
      const a = document.createElement("a");
      a.href = RELEASES_PAGE_URL;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.className = "mimi-nav-release px-3 py-1.5 rounded text-sm font-medium transition-colors text-accent hover:text-foreground hover:bg-muted/60";
      a.textContent = "App Release";
      desktopNav.appendChild(a);
    }
    const mobileNav = document.querySelector("header div.border-t nav");
    if (mobileNav && !mobileNav.querySelector(".mimi-nav-release-mobile")) {
      const a = document.createElement("a");
      a.href = RELEASES_PAGE_URL;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.className = "mimi-nav-release-mobile px-3 py-2 rounded text-sm font-medium transition-colors text-accent hover:text-foreground hover:bg-muted/60";
      a.textContent = "App Release (APK)";
      mobileNav.appendChild(a);
    }
  }

  function ensureApkBanner() {
    if (document.getElementById("mimi-apk-banner")) return;
    let dismissed = false;
    try { dismissed = sessionStorage.getItem("mimi-apk-dismissed") === "1"; } catch {}
    const bar = document.createElement("div");
    bar.id = "mimi-apk-banner";
    bar.innerHTML = `
      <div class="mimi-apk-left">
        <img src="/android-chrome-192x192.png" alt="MimiAnime App" />
        <div class="mimi-apk-text">
          <strong>MimiAnime Android App</strong>
          <span class="mimi-apk-sub">· Anime, Donghua, Manga, Novels &amp; Offline Downloads (6 MB)</span>
        </div>
      </div>
      <div class="mimi-apk-actions">
        <a class="mimi-apk-btn" href="${APK_DOWNLOAD_URL}" target="_blank" rel="noopener noreferrer">Download Now</a>
        <button class="mimi-apk-close" type="button" aria-label="Dismiss app banner">×</button>
      </div>`;
    document.body.prepend(bar);

    const setOpen = (open) => {
      bar.classList.toggle("show", open);
      document.body.classList.toggle("mimi-apk-bar-open", open);
    };
    setOpen(!dismissed);

    bar.querySelector(".mimi-apk-close").addEventListener("click", () => {
      setOpen(false);
      try { sessionStorage.setItem("mimi-apk-dismissed", "1"); } catch {}
    });
  }

  function init() {
    ensureApkBanner();
    ensureNavReleaseLink();
    ensureHelp();
    observer.observe(document.body, { childList: true, subtree: true });
    routeUpdate();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
