// draw-wings.js - 保留舊命名與參數的升級版（支援多款樣式與舊別名相容）

(function () {
  if (!document.getElementById("slime-wings-upgraded-style")) {
    const style = document.createElement("style");
    style.id = "slime-wings-upgraded-style";
    style.textContent = `
      @keyframes wingFlapL {
        0%, 100% { transform: rotate(0deg) scaleX(1); }
        50% { transform: rotate(var(--flap-deg, -16deg)) scaleX(var(--flap-sq, 0.85)); }
      }
      @keyframes wingFlapR {
        0%, 100% { transform: rotate(0deg) scaleX(1); }
        50% { transform: rotate(calc(var(--flap-deg, -16deg) * -1)) scaleX(var(--flap-sq, 0.85)); }
      }
      @keyframes wingSubL {
        0%, 100% { transform: rotate(0deg) translateY(0px); }
        50% { transform: rotate(-6deg) translateY(2px); }
      }
      @keyframes wingSubR {
        0%, 100% { transform: rotate(0deg) translateY(0px); }
        50% { transform: rotate(6deg) translateY(2px); }
      }
      @keyframes wingPulse {
        0%, 100% { opacity: 0.72; }
        50% { opacity: 1; }
      }
      @keyframes wingSparkle {
        0%, 100% { transform: translate(0, 0) scale(0.4); opacity: 0; }
        50% { transform: translate(var(--px, 0px), var(--py, -10px)) scale(1.2); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
  }

  function shiftHex(hex, delta) {
    const clean = (hex || "#1e293b").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    if (isNaN(num)) return hex || "#1e293b";
    const clamp = (v) => Math.min(255, Math.max(0, v + delta));
    const r = clamp(num >> 16);
    const g = clamp((num >> 8) & 0xff);
    const b = clamp(num & 0xff);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // 單一核心樣板的不同款式設定（可依舊名稱/舊型號對應）
  const WING_TEMPLATES = {
    feather: {
      mainPath: "M 86 60 C 68 24, 38 10, 10 14 C 24 25, 28 32, 16 36 C 32 41, 36 48, 22 53 C 40 56, 45 62, 32 68 C 54 68, 72 65, 86 60 Z",
      subPath: "M 84 63 C 68 68, 52 84, 34 98 C 46 86, 48 80, 42 78 C 56 76, 62 72, 54 68 C 68 68, 78 66, 84 63 Z",
      ribPath: "M 85 59 C 68 38, 45 26, 24 25 C 44 33, 62 45, 82 60 Z",
      flapDeg: "-16deg",
      flapSq: "0.85",
      particleMove: [0, -10],
      coreShape: "gem"
    },
    bat: {
      mainPath: "M 86 58 C 72 30, 50 18, 28 24 C 36 34, 32 42, 14 38 C 24 50, 20 58, 6 58 C 22 68, 42 66, 56 58 C 66 64, 76 64, 86 58 Z",
      subPath: "M 84 61 C 72 72, 62 84, 52 92 C 56 80, 54 74, 46 76 C 58 68, 70 64, 84 61 Z",
      ribPath: "M 85 58 L 54 34 L 30 26 M 85 58 L 44 48 L 16 40 M 85 58 L 48 60 L 12 58",
      flapDeg: "-20deg",
      flapSq: "0.82",
      particleMove: [-4, 8],
      coreShape: "fang"
    },
    crystal: {
      mainPath: "M 86 60 L 66 22 L 42 28 L 24 12 L 28 34 L 8 36 L 26 50 L 14 62 L 42 64 L 62 68 Z",
      subPath: "M 84 63 L 64 84 L 46 80 L 34 98 L 48 74 L 66 70 Z",
      ribPath: "M 85 59 L 44 28 L 24 12 M 85 59 L 36 46 L 8 36",
      flapDeg: "-13deg",
      flapSq: "0.9",
      particleMove: [3, -9],
      coreShape: "diamond"
    },
    flame: {
      mainPath: "M 86 62 C 74 34, 62 14, 44 6 C 52 22, 42 28, 28 16 C 36 34, 24 42, 10 36 C 24 52, 22 62, 12 68 C 36 72, 64 68, 86 62 Z",
      subPath: "M 84 64 C 70 76, 54 88, 36 96 C 48 82, 44 76, 36 78 C 52 70, 68 66, 84 64 Z",
      ribPath: "M 85 60 C 66 42, 52 26, 44 10 C 54 28, 66 44, 83 60 Z",
      flapDeg: "-18deg",
      flapSq: "0.86",
      particleMove: [2, -14],
      coreShape: "flameOrb"
    },
    cyber: {
      mainPath: "M 86 58 L 64 26 L 34 18 L 42 32 L 16 32 L 26 45 L 12 52 L 38 58 L 62 64 Z",
      subPath: "M 84 62 L 62 76 L 38 78 L 48 86 L 28 90 L 56 86 L 76 70 Z",
      ribPath: "M 85 58 L 58 34 L 34 18 M 85 58 L 52 46 L 16 32 M 85 58 L 54 58 L 12 52",
      flapDeg: "-15deg",
      flapSq: "0.88",
      particleMove: [-3, -6],
      coreShape: "ring"
    }
  };

  // 舊名稱/別名對應表（讓其他頁面用舊名稱呼叫時也能對應到樣式）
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
    // 保留原本參數名稱，並相容常見舊別名
    const primaryColor = params.primaryColor || params.color1 || "#1e293b";
    const accentColor = params.accentColor || params.color2 || "#e11d48";
    const scale = params.scale ?? 1;
    const flapSpeedSec = params.flapSpeedSec || params.speed || 1.4;

    const styleKey = resolveStyle(params);
    const tpl = WING_TEMPLATES[styleKey];
    const spread = params.spread ?? 1;
    const glow = params.glow ?? 1;
    const sparkle = params.sparkle ?? true;

    const uid = ++uidCounter;
    const primaryLight = shiftHex(primaryColor, 65);
    const accentLight = shiftHex(accentColor, 80);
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
        return `<circle cx="82" cy="60" r="4.5" fill="#fef08a" /><circle cx="82" cy="60" r="7" fill="${accentColor}" opacity="0.5" />`;
      }
      return `<circle cx="81" cy="59" r="3.5" fill="#ffffff" stroke="${accentColor}" stroke-width="1.5" />`;
    };

    const renderParticles = () => {
      if (!sparkle) return "";
      const dots = [
        [28, 24, 1.6, "#ffffff", "0s"],
        [18, 48, 1.4, accentLight, "0.6s"],
        [44, 82, 1.5, primaryLight, "1.1s"]
      ];
      return dots
        .map(
          ([cx, cy, r, fill, delay]) =>
            `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" style="animation: wingSparkle ${flapSpeedSec * 1.2}s ease-in-out ${delay} infinite;" />`
        )
        .join("");
    };

    const wingSide = (side) => {
      const isRight = side === "right";
      const flapAnim = isRight ? "wingFlapR" : "wingFlapL";
      const subAnim = isRight ? "wingSubR" : "wingSubL";
      const sideTransform = isRight
        ? `transform="translate(240, 0) scale(${-spread}, 1)"`
        : `transform="scale(${spread}, 1)"`;

      const strokeAttr =
        styleKey === "bat" || styleKey === "cyber" || styleKey === "crystal"
          ? `stroke="${accentLight}" stroke-width="1.4" stroke-linejoin="round"`
          : `stroke="${accentLight}" stroke-width="1" stroke-linejoin="round"`;

      const ribAttr =
        styleKey === "bat" || styleKey === "cyber" || styleKey === "crystal"
          ? `fill="none" stroke="url(#wing-rib-${uid})" stroke-width="2" stroke-linecap="round"`
          : `fill="url(#wing-rib-${uid})"`;

      return `
        <g ${sideTransform}>
          <g style="transform-origin: 85px 62px; animation: ${flapAnim} ${flapSpeedSec}s ease-in-out infinite;">
            ${
              glow > 0
                ? `<path d="${tpl.mainPath}" fill="url(#wing-glow-${uid})" opacity="${Math.min(0.85, 0.45 * glow)}" filter="url(#wing-blur-${uid})" />`
                : ""
            }
            <path d="${tpl.mainPath}" fill="url(#wing-main-${uid})" ${strokeAttr} />
            <g style="transform-origin: 84px 64px; animation: ${subAnim} ${flapSpeedSec}s ease-in-out -0.2s infinite;">
              <path d="${tpl.subPath}" fill="url(#wing-sub-${uid})" stroke="${primaryLight}" stroke-width="1" />
            </g>
            <path d="${tpl.ribPath}" ${ribAttr} style="animation: wingPulse ${flapSpeedSec * 1.2}s ease-in-out infinite;" />
            ${renderCore()}
            ${renderParticles()}
          </g>
        </g>
      `;
    };

    wrap.innerHTML = `
      <svg viewBox="0 0 240 115" width="230" height="110" style="overflow: visible;">
        <defs>
          <linearGradient id="wing-main-${uid}" x1="100%" y1="50%" x2="0%" y2="10%">
            <stop offset="0%" stop-color="${primaryColor}" />
            <stop offset="55%" stop-color="${accentColor}" />
            <stop offset="100%" stop-color="${accentLight}" stop-opacity="0.92" />
          </linearGradient>
          <linearGradient id="wing-sub-${uid}" x1="90%" y1="0%" x2="10%" y2="100%">
            <stop offset="0%" stop-color="${primaryColor}" />
            <stop offset="65%" stop-color="${primaryLight}" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.85" />
          </linearGradient>
          <linearGradient id="wing-rib-${uid}" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#fef08a" />
            <stop offset="50%" stop-color="#ffffff" />
            <stop offset="100%" stop-color="${accentLight}" />
          </linearGradient>
          <linearGradient id="wing-glow-${uid}" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stop-color="${accentColor}" />
            <stop offset="100%" stop-color="${primaryLight}" />
          </linearGradient>
          <filter id="wing-blur-${uid}" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="${3.5 * glow}" />
          </filter>
        </defs>
        ${wingSide("left")}
        ${wingSide("right")}
      </svg>
    `;

    return wrap;
  };
})();
