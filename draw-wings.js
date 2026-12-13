// draw-wings.js - 柔軟彈性動態 + 柔變光輝 + 預留圖片模式與動靜分級（完全相容舊命名）

(function () {
  if (!document.getElementById("slime-wings-v3-style")) {
    const style = document.createElement("style");
    style.id = "slime-wings-v3-style";
    style.textContent = `
      /* 1. 主翼彈性拍動（帶輕微過衝回彈與自然滯後） */
      @keyframes wingElasticFlapL {
        0%, 100% { transform: rotate(0deg) scaleX(1) scaleY(1); }
        38% { transform: rotate(var(--flap-deg, -18deg)) scaleX(var(--flap-sq, 0.84)) scaleY(1.04); }
        52% { transform: rotate(calc(var(--flap-deg, -18deg) * 1.08)) scaleX(calc(var(--flap-sq, 0.84) * 0.97)) scaleY(1.06); }
        78% { transform: rotate(2.5deg) scaleX(1.02) scaleY(0.98); }
      }
      @keyframes wingElasticFlapR {
        0%, 100% { transform: rotate(0deg) scaleX(1) scaleY(1); }
        38% { transform: rotate(calc(var(--flap-deg, -18deg) * -1)) scaleX(var(--flap-sq, 0.84)) scaleY(1.04); }
        52% { transform: rotate(calc(var(--flap-deg, -18deg) * -1.08)) scaleX(calc(var(--flap-sq, 0.84) * 0.97)) scaleY(1.06); }
        78% { transform: rotate(-2.5deg) scaleX(1.02) scaleY(0.98); }
      }

      /* 2. 中層與尾羽柔軟波浪擺動（錯開節奏營造布料/羽毛軟度） */
      @keyframes wingSoftWaveL {
        0%, 100% { transform: rotate(0deg) skewY(0deg) translateY(0px); }
        45% { transform: rotate(-9deg) skewY(4deg) translateY(2.5px); }
        75% { transform: rotate(3deg) skewY(-1.5deg) translateY(-1px); }
      }
      @keyframes wingSoftWaveR {
        0%, 100% { transform: rotate(0deg) skewY(0deg) translateY(0px); }
        45% { transform: rotate(9deg) skewY(-4deg) translateY(2.5px); }
        75% { transform: rotate(-3deg) skewY(1.5deg) translateY(-1px); }
      }

      /* 3. 柔變光輝呼吸（與拍動不同週期，避免死板循環） */
      @keyframes wingSoftRadiance {
        0%, 100% { opacity: 0.45; transform: scale(0.98); }
        50% { opacity: 0.95; transform: scale(1.04); }
      }
      @keyframes wingShimmerFlow {
        0%, 100% { opacity: 0.65; filter: brightness(1); }
        50% { opacity: 1; filter: brightness(1.35); }
      }

      /* 4. 星塵粒子飄散 */
      @keyframes wingDustDrift {
        0%, 100% { transform: translate(0, 0) scale(0.3); opacity: 0; }
        45% { opacity: 0.95; }
        80% { transform: translate(var(--px, -4px), var(--py, -12px)) scale(1.15); opacity: 0.6; }
      }
    `;
    document.head.appendChild(style);
  }

  function shiftHex(hex, delta) {
    const clean = (hex || "#6366f1").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    if (isNaN(num)) return hex || "#6366f1";
    const clamp = (v) => Math.min(255, Math.max(0, v + delta));
    const r = clamp(num >> 16);
    const g = clamp((num >> 8) & 0xff);
    const b = clamp(num & 0xff);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // 多層次羽翼造型樣板（包含外柔光層、主羽、中層覆羽、柔軟尾羽、羽骨流光）
  const WING_TEMPLATES = {
    feather: {
      auraPath: "M 86 60 C 66 18, 32 4, 4 12 C 18 26, 20 36, 8 44 C 24 50, 26 60, 14 70 C 36 74, 62 70, 86 60 Z",
      mainPath: "M 86 60 C 68 22, 36 8, 8 13 C 22 24, 26 31, 14 36 C 30 41, 34 48, 20 54 C 38 57, 44 63, 30 70 C 52 70, 72 66, 86 60 Z",
      midPath: "M 85 60 C 70 34, 48 24, 28 28 C 38 35, 40 41, 28 45 C 44 48, 48 54, 38 59 C 56 61, 72 62, 85 60 Z",
      subPath: "M 84 63 C 68 68, 50 86, 32 100 C 44 87, 46 81, 40 79 C 54 77, 60 73, 52 69 C 66 69, 78 66, 84 63 Z",
      ribPath: "M 85 59 C 68 38, 45 26, 22 24 C 44 33, 62 45, 82 60 Z",
      flapDeg: "-17deg",
      flapSq: "0.85",
      particleMove: [-3, -11],
      coreShape: "gem"
    },
    bat: {
      auraPath: "M 86 58 C 70 24, 46 12, 24 20 C 34 32, 30 42, 10 38 C 22 52, 18 62, 4 62 C 22 72, 44 70, 58 60 C 68 66, 76 66, 86 58 Z",
      mainPath: "M 86 58 C 72 30, 50 18, 28 24 C 36 34, 32 42, 14 38 C 24 50, 20 58, 6 58 C 22 68, 42 66, 56 58 C 66 64, 76 64, 86 58 Z",
      midPath: "M 85 58 C 72 38, 54 28, 36 32 C 42 40, 38 46, 24 46 C 36 54, 52 56, 66 54 C 74 58, 80 58, 85 58 Z",
      subPath: "M 84 61 C 72 72, 62 84, 52 92 C 56 80, 54 74, 46 76 C 58 68, 70 64, 84 61 Z",
      ribPath: "M 85 58 L 54 34 L 30 26 M 85 58 L 44 48 L 16 40 M 85 58 L 48 60 L 12 58",
      flapDeg: "-20deg",
      flapSq: "0.82",
      particleMove: [-5, 9],
      coreShape: "fang"
    },
    crystal: {
      auraPath: "M 86 60 L 64 18 L 40 24 L 20 8 L 24 32 L 4 36 L 24 52 L 10 66 L 42 68 L 62 72 Z",
      mainPath: "M 86 60 L 66 22 L 42 28 L 24 12 L 28 34 L 8 36 L 26 50 L 14 62 L 42 64 L 62 68 Z",
      midPath: "M 85 60 L 68 32 L 48 36 L 34 24 L 38 42 L 22 44 L 38 54 L 58 62 Z",
      subPath: "M 84 63 L 64 84 L 46 80 L 34 98 L 48 74 L 66 70 Z",
      ribPath: "M 85 59 L 44 28 L 24 12 M 85 59 L 36 46 L 8 36",
      flapDeg: "-14deg",
      flapSq: "0.89",
      particleMove: [4, -10],
      coreShape: "diamond"
    },
    flame: {
      auraPath: "M 86 62 C 72 28, 58 8, 40 2 C 50 20, 38 26, 24 12 C 34 32, 20 42, 6 36 C 22 54, 20 66, 8 72 C 36 76, 64 72, 86 62 Z",
      mainPath: "M 86 62 C 74 34, 62 14, 44 6 C 52 22, 42 28, 28 16 C 36 34, 24 42, 10 36 C 24 52, 22 62, 12 68 C 36 72, 64 68, 86 62 Z",
      midPath: "M 85 61 C 74 42, 62 28, 48 22 C 54 34, 44 40, 32 32 C 40 46, 32 54, 22 58 C 44 64, 66 64, 85 61 Z",
      subPath: "M 84 64 C 70 76, 54 88, 36 96 C 48 82, 44 76, 36 78 C 52 70, 68 66, 84 64 Z",
      ribPath: "M 85 60 C 66 42, 52 26, 44 10 C 54 28, 66 44, 83 60 Z",
      flapDeg: "-18deg",
      flapSq: "0.86",
      particleMove: [2, -14],
      coreShape: "flameOrb"
    },
    cyber: {
      auraPath: "M 86 58 L 62 22 L 30 14 L 38 30 L 12 30 L 22 45 L 8 54 L 38 62 L 62 68 Z",
      mainPath: "M 86 58 L 64 26 L 34 18 L 42 32 L 16 32 L 26 45 L 12 52 L 38 58 L 62 64 Z",
      midPath: "M 85 58 L 66 34 L 44 28 L 50 38 L 30 40 L 42 49 L 62 58 Z",
      subPath: "M 84 62 L 62 76 L 38 78 L 48 86 L 28 90 L 56 86 L 76 70 Z",
      ribPath: "M 85 58 L 58 34 L 34 18 M 85 58 L 52 46 L 16 32 M 85 58 L 54 58 L 12 52",
      flapDeg: "-15deg",
      flapSq: "0.88",
      particleMove: [-3, -7],
      coreShape: "ring"
    }
  };

  // 舊名稱與別名相容對應表
  const LEGACY_STYLE_MAP = {
    feather: "feather",
    angel: "feather",
    wing_feather: "feather",
    bat: "bat",
    demon: "bat",
    wing_bat: "bat",
    crystal: "crystal",
    ice: "crystal",
    wing_crystal: "crystal",
    flame: "flame",
    phoenix: "flame",
    fire: "flame",
    wing_flame: "flame",
    cyber: "cyber",
    mech: "cyber",
    wing_cyber: "cyber"
  };

  function resolveStyle(params) {
    const raw = params.style || params.wingType || params.type || params.id || params.name || "feather";
    const key = String(raw).toLowerCase();
    if (WING_TEMPLATES[key]) return key;
    if (LEGACY_STYLE_MAP[key]) return LEGACY_STYLE_MAP[key];
    if (key.includes("bat") || key.includes("蝠") || key.includes("魔")) return "bat";
    if (key.includes("crystal") || key.includes("晶") || key.includes("冰")) return "crystal";
    if (key.includes("flame") || key.includes("fire") || key.includes("焰") || key.includes("火") || key.includes("鳳")) return "flame";
    if (key.includes("cyber") || key.includes("mech") || key.includes("機") || key.includes("電")) return "cyber";
    return "feather";
  }

  let uidCounter = 0;

  window.drawSlimeWings = function drawSlimeWings(params = {}) {
    // 1. 保留原本所有參數名稱與預設值
    const primaryColor = params.primaryColor || params.color1 || "#1e293b";
    const accentColor = params.accentColor || params.color2 || "#e11d48";
    const scale = params.scale ?? 1;
    const flapSpeedSec = params.flapSpeedSec || params.speed || 1.45;

    // 2. 動靜分級開關（上方展示區傳 animated: true，下方展示櫃傳 animated: false；未傳時預設 true 以相容舊頁面）
    const isAnimated = params.animated !== undefined
      ? Boolean(params.animated)
      : (params.animate !== undefined ? Boolean(params.animate) : !params.isStatic);

    // 3. 預留未來圖片模式參數（支援 imageSrc / imageUrl / img / src）
    const imageSrc = params.imageSrc || params.imageUrl || params.img || params.src || "";

    const styleKey = resolveStyle(params);
    const tpl = WING_TEMPLATES[styleKey];
    const spread = params.spread ?? 1;
    const glow = params.glow ?? 1;
    const sparkle = params.sparkle ?? true;

    const uid = ++uidCounter;
    const primaryLight = shiftHex(primaryColor, 65);
    const accentLight = shiftHex(accentColor, 85);
    const [px, py] = tpl.particleMove;

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-wings-layer";
    wrap.style.cssText = `
      position: absolute;
      top: 22px;
      left: 50%;
      transform: translateX(-50%) scale(${scale});
      z-index: 1;
      pointer-events: none;
      --flap-deg: ${tpl.flapDeg};
      --flap-sq: ${tpl.flapSq};
      --px: ${px}px;
      --py: ${py}px;
    `;

    // 【預留模式 A】未來當傳入抓取的翅膀圖片時，自動切換為「圖片 + 程式柔光與彈性動態」
    if (imageSrc) {
      const imgWidth = params.width || 230;
      const imgHeight = params.height || 110;
      const glowCss = glow > 0
        ? `filter: drop-shadow(0 0 ${Math.round(8 * glow)}px ${accentColor}) drop-shadow(0 0 ${Math.round(14 * glow)}px ${primaryLight});`
        : "";
      const animCss = isAnimated
        ? `animation: wingShimmerFlow ${flapSpeedSec * 1.4}s ease-in-out infinite;`
        : "";

      wrap.innerHTML = `
        <div style="width:${imgWidth}px; height:${imgHeight}px; display:flex; align-items:center; justify-content:center; ${glowCss} ${animCss}">
          <img
            src="${imageSrc}"
            alt=""
            style="
              max-width: 100%;
              max-height: 100%;
              object-fit: contain;
              transform-origin: center 55%;
              ${isAnimated ? `animation: wingSoftWaveL ${flapSpeedSec}s ease-in-out infinite;` : ""}
            "
          />
        </div>
      `;
      return wrap;
    }

    // 【模式 B】純程式多層次柔變光輝與彈性繪製（展示櫃靜止時零動畫負載）
    const renderCore = () => {
      if (tpl.coreShape === "diamond") {
        return `<polygon points="82,55 87,60 82,65 77,60" fill="#ffffff" stroke="${accentLight}" stroke-width="1.4" />`;
      }
      if (tpl.coreShape === "ring") {
        return `<circle cx="82" cy="60" r="5" fill="none" stroke="${accentLight}" stroke-width="2" /><circle cx="82" cy="60" r="2" fill="#ffffff" />`;
      }
      if (tpl.coreShape === "fang") {
        return `<polygon points="80,56 86,60 78,64" fill="${accentLight}" />`;
      }
      if (tpl.coreShape === "flameOrb") {
        return `<circle cx="82" cy="60" r="4.5" fill="#fef08a" /><circle cx="82" cy="60" r="7.5" fill="${accentColor}" opacity="0.45" />`;
      }
      return `<circle cx="81" cy="59" r="3.5" fill="#ffffff" stroke="${accentColor}" stroke-width="1.5" />`;
    };

    const renderParticles = () => {
      // 展示櫃靜止模式（isAnimated === false）不渲染動態粒子，大幅節省效能
      if (!isAnimated || !sparkle) return "";
      const dots = [
        [26, 22, 1.7, "#ffffff", "0s"],
        [16, 46, 1.4, accentLight, "0.55s"],
        [42, 84, 1.5, primaryLight, "1.05s"],
        [34, 34, 1.1, "#fef08a", "1.5s"]
      ];
      return dots
        .map(
          ([cx, cy, r, fill, delay]) =>
            `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" style="animation: wingDustDrift ${flapSpeedSec * 1.3}s ease-in-out ${delay} infinite;" />`
        )
        .join("");
    };

    const wingSide = (side) => {
      const isRight = side === "right";
      const flapAnim = isRight ? "wingElasticFlapR" : "wingElasticFlapL";
      const waveAnim = isRight ? "wingSoftWaveR" : "wingSoftWaveL";
      const sideTransform = isRight
        ? `transform="translate(240, 0) scale(${-spread}, 1)"`
        : `transform="scale(${spread}, 1)"`;

      const strokeAttr =
        styleKey === "bat" || styleKey === "cyber" || styleKey === "crystal"
          ? `stroke="${accentLight}" stroke-width="1.3" stroke-linejoin="round"`
          : `stroke="${accentLight}" stroke-width="0.9" stroke-linejoin="round"`;

      const ribAttr =
        styleKey === "bat" || styleKey === "cyber" || styleKey === "crystal"
          ? `fill="none" stroke="url(#wing-rib-${uid})" stroke-width="1.9" stroke-linecap="round"`
          : `fill="url(#wing-rib-${uid})"`;

      const mainGroupStyle = isAnimated
        ? `transform-origin: 85px 62px; animation: ${flapAnim} ${flapSpeedSec}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;`
        : `transform-origin: 85px 62px;`;

      const midGroupStyle = isAnimated
        ? `transform-origin: 85px 60px; animation: ${waveAnim} ${flapSpeedSec}s ease-in-out -0.14s infinite;`
        : `transform-origin: 85px 60px;`;

      const subGroupStyle = isAnimated
        ? `transform-origin: 84px 64px; animation: ${waveAnim} ${flapSpeedSec}s ease-in-out -0.28s infinite;`
        : `transform-origin: 84px 64px;`;

      const auraStyle = isAnimated
        ? `transform-origin: 85px 62px; animation: wingSoftRadiance ${flapSpeedSec * 1.65}s ease-in-out infinite;`
        : `opacity: 0.55;`;

      const ribStyle = isAnimated
        ? `animation: wingShimmerFlow ${flapSpeedSec * 1.25}s ease-in-out infinite;`
        : ``;

      // 靜止展示櫃模式不套用耗效能的 feGaussianBlur，改用半透明漸層柔光層模擬光暈
      const auraFilter = isAnimated && glow > 0 ? `filter="url(#wing-blur-${uid})"` : "";

      return `
        <g ${sideTransform}>
          <g style="${mainGroupStyle}">
            ${
              glow > 0
                ? `<path d="${tpl.auraPath}" fill="url(#wing-glow-${uid})" opacity="${Math.min(0.8, 0.42 * glow)}" ${auraFilter} style="${auraStyle}" />`
                : ""
            }
            <!-- 主羽層 -->
            <path d="${tpl.mainPath}" fill="url(#wing-main-${uid})" ${strokeAttr} />
            <!-- 中層覆羽（帶微小時間差與柔變漸層，營造立體厚度與軟度） -->
            <g style="${midGroupStyle}">
              <path d="${tpl.midPath}" fill="url(#wing-mid-${uid})" opacity="0.88" />
            </g>
            <!-- 下層柔軟尾羽（更長的滯後時間差） -->
            <g style="${subGroupStyle}">
              <path d="${tpl.subPath}" fill="url(#wing-sub-${uid})" stroke="${primaryLight}" stroke-width="0.9" />
            </g>
            <!-- 流光羽骨 -->
            <path d="${tpl.ribPath}" ${ribAttr} style="${ribStyle}" />
            ${renderCore()}
            ${renderParticles()}
          </g>
        </g>
      `;
    };

    wrap.innerHTML = `
      <svg viewBox="0 0 240 115" width="230" height="110" style="overflow: visible;">
        <defs>
          <!-- 主羽多段柔變漸層 -->
          <linearGradient id="wing-main-${uid}" x1="100%" y1="55%" x2="0%" y2="8%">
            <stop offset="0%" stop-color="${primaryColor}" />
            <stop offset="45%" stop-color="${accentColor}" />
            <stop offset="82%" stop-color="${accentLight}" stop-opacity="0.94" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.78" />
          </linearGradient>
          <!-- 中層覆羽柔光漸層 -->
          <linearGradient id="wing-mid-${uid}" x1="100%" y1="50%" x2="5%" y2="25%">
            <stop offset="0%" stop-color="${primaryLight}" stop-opacity="0.9" />
            <stop offset="60%" stop-color="${accentLight}" stop-opacity="0.75" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.4" />
          </linearGradient>
          <!-- 尾羽漸層 -->
          <linearGradient id="wing-sub-${uid}" x1="90%" y1="0%" x2="10%" y2="100%">
            <stop offset="0%" stop-color="${primaryColor}" />
            <stop offset="60%" stop-color="${primaryLight}" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.82" />
          </linearGradient>
          <!-- 羽骨流光漸層 -->
          <linearGradient id="wing-rib-${uid}" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#fef08a" />
            <stop offset="50%" stop-color="#ffffff" />
            <stop offset="100%" stop-color="${accentLight}" />
          </linearGradient>
          <!-- 外擴柔變光輝 -->
          <radialGradient id="wing-glow-${uid}" cx="75%" cy="52%" r="75%">
            <stop offset="0%" stop-color="${accentLight}" stop-opacity="0.95" />
            <stop offset="55%" stop-color="${accentColor}" stop-opacity="0.55" />
            <stop offset="100%" stop-color="${primaryLight}" stop-opacity="0" />
          </radialGradient>
          <filter id="wing-blur-${uid}" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="${3.2 * glow}" />
          </filter>
        </defs>
        ${wingSide("left")}
        ${wingSide("right")}
      </svg>
    `;

    return wrap;
  };
})();
