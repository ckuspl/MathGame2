/**
 * bgm-manager.js
 * 史萊姆冒險基地｜全站共用背景音樂管理器
 *
 * 功能特色：
 * 1. 全站共用歌單：包含「大廳預設三首」＋「各專屬頁面（商店、關卡等）曲目」，在任何頁面點開下拉清單都能自由切換想聽的歌。
 * 2. 進頁預設曲目：
 *    - 大廳（lobby）：記憶玩家上次在大廳選的歌（預設為第一首 bgm-slime.mp3）。
 *    - 特定頁面（如 shop.html、game1.html）：每次進入該頁面時，預設先播放該頁指定的專屬音樂（但玩家仍可隨時打開清單改選其他歌）。
 * 3. 跨頁狀態同步：開關狀態（bgmOn）與音量大小（bgmVolume）存在 localStorage（slime_math_hub_v2），全站一致。
 * 4. 自動建構 UI：只要頁面內有 #bgmToggle（🎵 按鈕），會自動注入樣式與音樂控制浮動面板（含開關、完整曲目清單、音量滑桿）。
 */
(function (window, document) {
  "use strict";

  const STORAGE_KEY = "slime_math_hub_v2";

  // =========================================================================
  // 1. 全站共用曲目總表（之後新增關卡音樂，只要在這裡加一筆即可，全站清單自動同步）
  // =========================================================================
  const ALL_TRACKS = [
    // --- 大廳預設三首 ---
    {
      id: "slime_bubble",
      title: "🫧 彈彈泡泡浴",
      tag: "大廳",
      src: "./assets/audio/bgm-slime.mp3"
    },
    {
      id: "slime_starlight",
      title: "🌙 星光軟糖夜",
      tag: "大廳",
      src: "./assets/audio/bgm-slime-starlight.mp3"
    },
    {
      id: "slime_breeze",
      title: "🍃 微風果凍島",
      tag: "大廳",
      src: "./assets/audio/bgm-slime-breeze.mp3"
    },
    // --- 各頁面專屬曲目（進對應頁面時預設播放，其他頁面也可在清單中選聽） ---
    {
      id: "shop_theme",
      title: "🛍️ 軟糖雜貨鋪",
      tag: "商店",
      src: "./assets/audio/bgm-shop.mp3"
    },
    {
      id: "game1_theme",
      title: "📐 泡泡方程式",
      tag: "關卡一",
      src: "./assets/audio/bgm-game1.mp3"
    },
    {
      id: "game2_theme",
      title: "⚡ 高塔節拍衝刺",
      tag: "關卡二",
      src: "./assets/audio/bgm-game2.mp3"
    }
  ];

  const LOBBY_DEFAULT_IDS = ["slime_bubble", "slime_starlight", "slime_breeze"];

  // =========================================================================
  // 2. 狀態讀寫（與 index.html 的 slime_math_hub_v2 共用同一份設定）
  // =========================================================================
  function readHubState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeHubState(patch) {
    try {
      const current = readHubState();
      const next = Object.assign({}, current, patch);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    } catch (_) {
      return patch;
    }
  }

  // =========================================================================
  // 3. 自動注入樣式（確保其他頁面不用額外貼 CSS 也能擁有同款精緻面板）
  // =========================================================================
  function injectStyles() {
    if (document.getElementById("slime-bgm-manager-style")) return;
    const style = document.createElement("style");
    style.id = "slime-bgm-manager-style";
    style.textContent = `
      .mini-icon-btn.bgm-panel-open {
        border-color: #38bdf8 !important;
        box-shadow: 0 0 10px rgba(56, 189, 248, 0.45) !important;
      }
      .bgm-popover {
        position: fixed;
        top: 52px;
        right: 12px;
        width: 260px;
        max-height: 75vh;
        overflow-y: auto;
        background: rgba(14, 21, 52, 0.96);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1.5px solid rgba(56, 189, 248, 0.52);
        border-radius: 18px;
        padding: 12px;
        box-shadow: 0 16px 36px rgba(2, 6, 23, 0.85);
        z-index: 9990;
        display: none;
        flex-direction: column;
        gap: 10px;
        font-family: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif;
        color: #f8fafc;
      }
      @media (min-width: 500px) {
        .bgm-popover {
          right: calc(50% - 228px);
        }
      }
      .bgm-popover.open {
        display: flex;
      }
      .bgm-pop-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .bgm-pop-title {
        font-size: 12.5px;
        font-weight: 900;
        color: #e0f2fe;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .bgm-switch-btn {
        border: 1px solid rgba(52, 211, 153, 0.6);
        background: rgba(16, 185, 129, 0.24);
        color: #6ee7b7;
        border-radius: 999px;
        padding: 3px 10px;
        font-size: 11px;
        font-weight: 900;
        cursor: pointer;
      }
      .bgm-switch-btn.off {
        border-color: rgba(148, 163, 184, 0.45);
        background: rgba(51, 65, 85, 0.45);
        color: #cbd5e1;
      }
      .bgm-track-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .bgm-track-btn {
        width: 100%;
        border: 1px solid rgba(125, 211, 252, 0.26);
        background: rgba(25, 36, 78, 0.72);
        color: #cbd5e1;
        border-radius: 11px;
        padding: 7px 10px;
        font-size: 12px;
        font-weight: 800;
        text-align: left;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .bgm-track-btn:hover {
        border-color: rgba(125, 211, 252, 0.55);
      }
      .bgm-track-btn.active {
        border-color: #38bdf8;
        background: linear-gradient(90deg, rgba(56, 189, 248, 0.28), rgba(168, 85, 247, 0.24));
        color: #ffffff;
      }
      .bgm-track-left {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .bgm-track-name {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .bgm-track-tag {
        font-size: 10px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.18);
        color: #7dd3fc;
        border: 1px solid rgba(56, 189, 248, 0.32);
        flex-shrink: 0;
      }
      .bgm-vol-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding-top: 6px;
        border-top: 1px solid rgba(125, 211, 252, 0.2);
      }
      .bgm-vol-icon {
        font-size: 13px;
        flex-shrink: 0;
      }
      .bgm-vol-slider {
        flex: 1;
        accent-color: #38bdf8;
        height: 5px;
        cursor: pointer;
      }
      .bgm-vol-pct {
        font-size: 11px;
        font-weight: 900;
        color: #7dd3fc;
        width: 34px;
        text-align: right;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 4. BGM 管理器核心
  // =========================================================================
  const SlimeBgmManager = {
    tracks: ALL_TRACKS,
    audioEl: null,
    toggleBtn: null,
    popoverEl: null,
    unlocked: false,
    initialized: false,
    isLobby: true,
    defaultTrackId: "slime_bubble",
    currentTrackId: "slime_bubble",
    bgmOn: true,
    bgmVolume: 0.35,
    onToast: null,

    /**
     * 初始化背景音樂管理器
     * @param {Object} options
     * @param {string} [options.defaultTrackId] - 該頁面預設播放的曲目 ID（大廳請留空或設為 "lobby"，會自動讀取玩家在大廳選的歌；其他頁可傳入如 "shop_theme"、"game1_theme"）
     * @param {string} [options.toggleSelector="#bgmToggle"] - 右上角音樂按鈕選擇器
     * @param {string} [options.audioSelector="#bgm"] - 現有 <audio> 元素選擇器（若無會自動建立）
     * @param {Function} [options.onToast] - 顯示提示訊息的回呼函數
     */
    init(options = {}) {
      if (this.initialized) return this;
      this.initialized = true;

      injectStyles();

      const saved = readHubState();
      this.bgmOn = typeof saved.bgmOn === "boolean" ? saved.bgmOn : true;
      this.bgmVolume = (typeof saved.bgmVolume === "number" && saved.bgmVolume >= 0 && saved.bgmVolume <= 1)
        ? saved.bgmVolume
        : 0.35;
      this.onToast = typeof options.onToast === "function" ? options.onToast : null;

      // 判斷是大廳還是特定關卡/頁面
      if (!options.defaultTrackId || options.defaultTrackId === "lobby") {
        this.isLobby = true;
        const savedLobbyTrack = ALL_TRACKS.find(t => t.id === saved.bgmTrackId);
        this.defaultTrackId = savedLobbyTrack ? savedLobbyTrack.id : "slime_bubble";
        this.currentTrackId = this.defaultTrackId;
      } else {
        this.isLobby = false;
        const pageTrack = ALL_TRACKS.find(t => t.id === options.defaultTrackId);
        this.defaultTrackId = pageTrack ? pageTrack.id : "slime_bubble";
        // 每次進入特定頁面時，預設先播放該頁面指定的音樂
        this.currentTrackId = this.defaultTrackId;
      }

      // 取得或建立 <audio>
      const audioSel = options.audioSelector || "#bgm";
      this.audioEl = document.querySelector(audioSel);
      if (!this.audioEl) {
        this.audioEl = document.createElement("audio");
        this.audioEl.id = "bgm";
        this.audioEl.loop = true;
        this.audioEl.preload = "auto";
        document.body.appendChild(this.audioEl);
      } else {
        this.audioEl.loop = true;
      }

      // 取得右上角按鈕（若頁面沒有放置，也會自動在右上角建立一顆浮動音樂鈕）
      const toggleSel = options.toggleSelector || "#bgmToggle";
      this.toggleBtn = document.querySelector(toggleSel);
      if (!this.toggleBtn) {
        this.toggleBtn = document.createElement("button");
        this.toggleBtn.id = "bgmToggle";
        this.toggleBtn.type = "button";
        this.toggleBtn.textContent = "🎵";
        this.toggleBtn.style.cssText =
          "position:fixed;top:10px;right:12px;z-index:9980;width:34px;height:34px;border-radius:10px;" +
          "border:1.5px solid rgba(125,211,252,0.45);background:rgba(25,35,78,0.92);color:#fff;font-size:15px;cursor:pointer;";
        document.body.appendChild(this.toggleBtn);
      }

      this.buildPopover();
      this.bindEvents();
      this.syncToggleButtonUI();
      this.renderPopoverUI();
      this.syncAudio();

      return this;
    },

    getCurrentTrack() {
      return ALL_TRACKS.find(t => t.id === this.currentTrackId) || ALL_TRACKS[0];
    },

    buildPopover() {
      let pop = document.getElementById("bgmPopover");
      if (!pop) {
        pop = document.createElement("div");
        pop.id = "bgmPopover";
        pop.className = "bgm-popover";
        pop.setAttribute("role", "dialog");
        pop.setAttribute("aria-label", "背景音樂設定");
        document.body.appendChild(pop);
      }
      pop.innerHTML = `
        <div class="bgm-pop-head">
          <span class="bgm-pop-title">🎶 背景音樂選單</span>
          <button class="bgm-switch-btn" id="bgmPowerBtn" type="button">開啟中</button>
        </div>
        <div class="bgm-track-list" id="bgmTrackList"></div>
        <div class="bgm-vol-row">
          <span class="bgm-vol-icon" id="bgmVolIcon">🔉</span>
          <input class="bgm-vol-slider" id="bgmVolSlider" type="range" min="0" max="100" step="1" value="35" aria-label="背景音樂音量" />
          <span class="bgm-vol-pct" id="bgmVolPct">35%</span>
        </div>
      `;
      this.popoverEl = pop;
    },

    setPopoverOpen(open) {
      if (!this.popoverEl || !this.toggleBtn) return;
      this.popoverEl.classList.toggle("open", open);
      this.toggleBtn.classList.toggle("bgm-panel-open", open);
      this.toggleBtn.classList.toggle("panel-open", open);
    },

    selectTrack(trackId, notify = true) {
      const found = ALL_TRACKS.find(t => t.id === trackId);
      if (!found) return;
      this.unlocked = true;
      this.currentTrackId = found.id;
      this.bgmOn = true;

      // 若是大廳頁面（或選擇了大廳三首歌），記住玩家偏好的大廳曲目
      const patch = { bgmOn: true };
      if (this.isLobby || LOBBY_DEFAULT_IDS.includes(found.id)) {
        patch.bgmTrackId = found.id;
      }
      writeHubState(patch);

      this.syncToggleButtonUI();
      this.renderPopoverUI();
      this.syncAudio();

      if (notify && this.onToast) {
        this.onToast(`切換音樂：${found.title}`);
      }
    },

    togglePower(notify = true) {
      this.unlocked = true;
      this.bgmOn = !this.bgmOn;
      writeHubState({ bgmOn: this.bgmOn });

      this.syncToggleButtonUI();
      this.renderPopoverUI();
      this.syncAudio();

      if (notify && this.onToast) {
        this.onToast(this.bgmOn ? `🎵 已開啟：${this.getCurrentTrack().title}` : "🎵 背景音樂已關閉");
      }
    },

    setVolume(pct) {
      this.unlocked = true;
      const clampedPct = Math.max(0, Math.min(100, Number(pct) || 0));
      this.bgmVolume = clampedPct / 100;
      if (clampedPct > 0 && !this.bgmOn) {
        this.bgmOn = true;
      }
      writeHubState({
        bgmOn: this.bgmOn,
        bgmVolume: this.bgmVolume
      });

      this.syncToggleButtonUI();
      this.renderPopoverUI();
      this.syncAudio();
    },

    syncToggleButtonUI() {
      if (!this.toggleBtn) return;
      const active = this.bgmOn && this.bgmVolume > 0;
      this.toggleBtn.textContent = "🎵";
      this.toggleBtn.classList.toggle("muted", !active);
      this.toggleBtn.title = active
        ? `背景音樂：${this.getCurrentTrack().title}`
        : "背景音樂：已關閉";
    },

    renderPopoverUI() {
      if (!this.popoverEl) return;
      const powerBtn = this.popoverEl.querySelector("#bgmPowerBtn");
      const trackListEl = this.popoverEl.querySelector("#bgmTrackList");
      const volSlider = this.popoverEl.querySelector("#bgmVolSlider");
      const volPct = this.popoverEl.querySelector("#bgmVolPct");
      const volIcon = this.popoverEl.querySelector("#bgmVolIcon");

      const pct = Math.round(this.bgmVolume * 100);

      if (powerBtn) {
        powerBtn.textContent = this.bgmOn ? "開啟中" : "已關閉";
        powerBtn.classList.toggle("off", !this.bgmOn);
      }
      if (volSlider) volSlider.value = String(pct);
      if (volPct) volPct.textContent = `${pct}%`;
      if (volIcon) {
        volIcon.textContent = (!this.bgmOn || pct === 0) ? "🔇" : (pct < 45 ? "🔉" : "🔊");
      }

      if (trackListEl) {
        trackListEl.innerHTML = "";
        ALL_TRACKS.forEach(track => {
          const isSel = track.id === this.currentTrackId;
          const isPageDefault = !this.isLobby && track.id === this.defaultTrackId;
          const badgeText = isPageDefault ? "本關預設" : track.tag;

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "bgm-track-btn" + (isSel ? " active" : "");
          btn.innerHTML = `
            <span class="bgm-track-left">
              <span class="bgm-track-name">${track.title}</span>
              <span class="bgm-track-tag">${badgeText}</span>
            </span>
            <span>${isSel ? (this.bgmOn ? "🎶" : "⏸️") : ""}</span>
          `;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.selectTrack(track.id, true);
          });
          trackListEl.appendChild(btn);
        });
      }
    },

    syncAudio() {
      if (!this.audioEl) return;
      const track = this.getCurrentTrack();
      if (this.audioEl.getAttribute("src") !== track.src) {
        this.audioEl.setAttribute("src", track.src);
        this.audioEl.load();
      }
      this.audioEl.volume = Math.max(0, Math.min(1, this.bgmVolume));

      if (!this.bgmOn || this.bgmVolume === 0 || document.hidden) {
        this.audioEl.pause();
        return;
      }
      if (this.unlocked) {
        this.audioEl.play().catch(() => {});
      }
    },

    bindEvents() {
      // 點擊右上角音符開啟／收合面板
      this.toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.unlocked = true;
        const nextOpen = !this.popoverEl.classList.contains("open");
        if (nextOpen) this.renderPopoverUI();
        this.setPopoverOpen(nextOpen);
        this.syncAudio();
      });

      // 開關按鈕
      const powerBtn = this.popoverEl.querySelector("#bgmPowerBtn");
      if (powerBtn) {
        powerBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.togglePower(true);
        });
      }

      // 音量滑桿
      const volSlider = this.popoverEl.querySelector("#bgmVolSlider");
      if (volSlider) {
        volSlider.addEventListener("input", (e) => {
          e.stopPropagation();
          this.setVolume(e.target.value);
        });
      }

      // 點擊面板內部不關閉
      this.popoverEl.addEventListener("click", (e) => {
        e.stopPropagation();
      });

      // 點擊畫面其他處自動收合面板
      document.addEventListener("click", () => {
        this.setPopoverOpen(false);
      });

      // 第一次點擊或按鍵即解鎖瀏覽器自動播放限制
      const unlockHandler = () => {
        if (this.unlocked) return;
        this.unlocked = true;
        this.syncAudio();
      };
      document.addEventListener("pointerdown", unlockHandler, { passive: true });
      document.addEventListener("keydown", unlockHandler);

      // 切分頁自動暫停／回來繼續
      document.addEventListener("visibilitychange", () => {
        this.syncAudio();
      });

      // 跨分頁 storage 變更時同步開關與音量
      window.addEventListener("storage", (e) => {
        if (e.key !== STORAGE_KEY) return;
        const latest = readHubState();
        if (typeof latest.bgmOn === "boolean") this.bgmOn = latest.bgmOn;
        if (typeof latest.bgmVolume === "number") this.bgmVolume = latest.bgmVolume;
        this.syncToggleButtonUI();
        this.renderPopoverUI();
        this.syncAudio();
      });
    }
  };

  window.SlimeBgmManager = SlimeBgmManager;
})(window, document);
