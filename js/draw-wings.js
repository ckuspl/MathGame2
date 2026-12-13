// draw-wings.js - 精準對應 catalog.js 翅膀 ID + 去黑邊 + 偽3D立體扇動

(function () {
  if (!document.getElementById("slime-wings-img-style")) {
    const style = document.createElement("style");
    style.id = "slime-wings-img-style";
    style.textContent = `
      /* 左翅：perspective + rotateY（前後轉折）+ rotateZ（上下拍動）偽 3D 彈性扇動 */
      @keyframes wingImgFlapLeft3D {
        0%, 100% {
          transform: perspective(420px) rotateY(0deg) rotateZ(0deg) scaleX(1) scaleY(1);
        }
        35% {
          transform: perspective(420px) rotateY(var(--flap-y, 34deg)) rotateZ(calc(var(--flap-deg, 15deg) * -1)) scaleX(0.92) scaleY(1.04);
        }
        50% {
          transform: perspective(420px) rotateY(calc(var(--flap-y, 34deg) * 1.12)) rotateZ(calc(var(--flap-deg, 15deg) * -1.08)) scaleX(0.89) scaleY(1.06);
        }
        78% {
          transform: perspective(420px) rotateY(-8deg) rotateZ(3deg) scaleX(1.02) scaleY(0.98);
        }
      }

      /* 右翅：鏡像對稱偽 3D 彈性扇動 */
      @keyframes wingImgFlapRight3D {
        0%, 100% {
          transform: perspective(420px) rotateY(0deg) rotateZ(0deg) scaleX(1) scaleY(1);
        }
        35% {
          transform: perspective(420px) rotateY(calc(var(--flap-y, 34deg) * -1)) rotateZ(var(--flap-deg, 15deg)) scaleX(0.92) scaleY(1.04);
        }
        50% {
          transform: perspective(420px) rotateY(calc(var(--flap-y, 34deg) * -1.12)) rotateZ(calc(var(--flap-deg, 15deg) * 1.08)) scaleX(0.89) scaleY(1.06);
        }
        78% {
          transform: perspective(420px) rotateY(8deg) rotateZ(-3deg) scaleX(1.02) scaleY(0.98);
        }
      }

      /* 整體輕微懸浮與光輝呼吸 */
      @keyframes wingImgFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-3px); }
      }
      @keyframes wingImgAuraPulse {
        0%, 100% { opacity: 0.45; transform: scale(0.96); }
        50% { opacity: 0.92; transform: scale(1.05); }
      }
      @keyframes wingImgSparkle {
        0%, 100% { transform: translate(0, 0) scale(0.3); opacity: 0; }
        45% { opacity: 0.95; }
        85% { transform: translate(var(--sx, 0px), var(--sy, -12px)) scale(1.2); opacity: 0.4; }
      }
    `;
    document.head.appendChild(style);
  }

  // 五款固定檔名對照表（放入 ./assets/wings/ 後自動依序嘗試載入）
  const WING_ID_CANDIDATES = {
    angel_wings: [
      "./assets/wings/wing-angel.png",
      "./assets/wings/wing-angel-sky.png",
      "./assets/wings/wing-angle.png"
    ],
    flame_wings: [
      "./assets/wings/wing-flame.png",
      "./assets/wings/wing-flame.jpg"
    ],
    demon_wings: [
      "./assets/wings/wing-demon.png",
      "./assets/wings/wing-demon-black.png",
      "./assets/wings/wing-demon-crimson.png",
      "./assets/wings/wing-bat.png"
    ],
    ice_wings: [
      "./assets/wings/wing-ice.png",
      "./assets/wings/wing-frost.png"
    ],
    cyber_wings: [
      "./assets/wings/wing-cyber.png",
      "./assets/wings/wing-mech.png"
    ],
    // 相容舊版 ID
    angel_wings_sky: [
      "./assets/wings/wing-angel.png",
      "./assets/wings/wing-angel-sky.png",
      "./assets/wings/wing-angle.png"
    ],
    solar_wings_gold: [
      "./assets/wings/wing-flame.png",
      "./assets/wings/wing-flame.jpg"
    ],
    demon_wings_black: [
      "./assets/wings/wing-demon.png",
      "./assets/wings/wing-demon-black.png",
      "./assets/wings/wing-bat.png"
    ],
    demon_wings_crimson: [
      "./assets/wings/wing-demon.png",
      "./assets/wings/wing-demon-crimson.png",
      "./assets/wings/wing-bat.png"
    ]
  };

  function getCandidates(params) {
    const direct = params.imageSrc || params.imageUrl || params.img || params.src;
    if (direct) return [direct];

    const id = String(params.id || "").toLowerCase();
    if (WING_ID_CANDIDATES[id]) {
      return WING_ID_CANDIDATES[id];
    }

    const combined = [params.style, params.wingType, params.type, params.id, params.name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (combined.includes("cyber") || combined.includes("mech") || combined.includes("機械") || combined.includes("賽博")) {
      return WING_ID_CANDIDATES.cyber_wings;
    }
    if (combined.includes("ice") || combined.includes("frost") || combined.includes("snow") || combined.includes("冰") || combined.includes("霜")) {
      return WING_ID_CANDIDATES.ice_wings;
    }
    if (combined.includes("demon") || combined.includes("bat") || combined.includes("惡魔") || combined.includes("魔")) {
      return WING_ID_CANDIDATES.demon_wings;
    }
    if (combined.includes("flame") || combined.includes("fire") || combined.includes("solar") || combined.includes("焰") || combined.includes("火") || combined.includes("鳳凰")) {
      return WING_ID_CANDIDATES.flame_wings;
    }
    return WING_ID_CANDIDATES.angel_wings;
  }

  window.drawSlimeWings = function drawSlimeWings(params = {}) {
    const primaryColor = params.primaryColor || params.color1 || params.glowColor || "#6366f1";
    const accentColor = params.accentColor || params.color2 || params.glowColor || "#f472b6";
    const scale = params.scale ?? 1;
    const flapSpeedSec = params.flapSpeedSec || params.speed || 1.45;

    const isAnimated = params.animated !== undefined
      ? Boolean(params.animated)
      : (params.animate !== undefined ? Boolean(params.animate) : !params.isStatic);

    const candidates = getCandidates(params);
    const glow = params.glow ?? 1;
    const sparkle = params.sparkle ?? true;
    const width = params.width || 226;
    const height = params.height || 114;

    const idStr = String(params.id || "").toLowerCase();
    const flapDeg = params.flapDeg || (idStr.includes("demon") ? 18 : idStr.includes("cyber") ? 14 : idStr.includes("ice") ? 16 : 15);
    const flapY = params.flapY || (idStr.includes("demon") ? 38 : idStr.includes("cyber") ? 30 : idStr.includes("ice") ? 34 : 34);

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-wings-layer";
    wrap.style.cssText = `
      position: absolute;
      top: 22px;
      left: 50%;
      transform: translateX(-50%) scale(${scale});
      z-index: 1;
      pointer-events: none;
      width: ${width}px;
      height: ${height}px;
      --flap-deg: ${flapDeg}deg;
      --flap-y: ${flapY}deg;
    `;

    const auraStyle = glow > 0
      ? `
        position: absolute;
        inset: 8%;
        border-radius: 999px;
        background: radial-gradient(circle, ${accentColor}66 0%, ${primaryColor}33 55%, transparent 75%);
        filter: blur(${isAnimated ? Math.round(10 * glow) : Math.round(5 * glow)}px);
        ${isAnimated ? `animation: wingImgAuraPulse ${flapSpeedSec * 1.65}s ease-in-out infinite;` : "opacity: 0.55;"}
      `
      : "display: none;";

    const leftWingAnim = isAnimated
      ? `animation: wingImgFlapLeft3D ${flapSpeedSec}s cubic-bezier(0.42, 0.05, 0.52, 0.96) infinite;`
      : "";
    const rightWingAnim = isAnimated
      ? `animation: wingImgFlapRight3D ${flapSpeedSec}s cubic-bezier(0.42, 0.05, 0.52, 0.96) infinite;`
      : "";
    const floatAnim = isAnimated
      ? `animation: wingImgFloat ${flapSpeedSec * 1.3}s ease-in-out infinite;`
      : "";

    const shadowFilter = glow > 0
      ? `filter: drop-shadow(0 0 ${Math.round(5 * glow)}px ${accentColor}aa);`
      : "";

    const cleanImgCss = `
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
      mix-blend-mode: screen;
      -webkit-mask-image: radial-gradient(ellipse 92% 88% at 50% 50%, #000 68%, transparent 100%);
      mask-image: radial-gradient(ellipse 92% 88% at 50% 50%, #000 68%, transparent 100%);
    `;

    const particlesHtml = (isAnimated && sparkle)
      ? `
        <span style="position:absolute; left:18%; top:24%; width:5px; height:5px; border-radius:50%; background:#ffffff; box-shadow:0 0 8px ${accentColor}; --sx:-6px; --sy:-12px; animation: wingImgSparkle ${flapSpeedSec * 1.25}s ease-in-out 0s infinite;"></span>
        <span style="position:absolute; right:18%; top:26%; width:5px; height:5px; border-radius:50%; background:#ffffff; box-shadow:0 0 8px ${accentColor}; --sx:6px; --sy:-12px; animation: wingImgSparkle ${flapSpeedSec * 1.25}s ease-in-out 0.35s infinite;"></span>
        <span style="position:absolute; left:24%; bottom:22%; width:4px; height:4px; border-radius:50%; background:${accentColor}; box-shadow:0 0 6px #fff; --sx:-4px; --sy:-9px; animation: wingImgSparkle ${flapSpeedSec * 1.4}s ease-in-out 0.75s infinite;"></span>
        <span style="position:absolute; right:24%; bottom:22%; width:4px; height:4px; border-radius:50%; background:${accentColor}; box-shadow:0 0 6px #fff; --sx:4px; --sy:-9px; animation: wingImgSparkle ${flapSpeedSec * 1.4}s ease-in-out 1.1s infinite;"></span>
      `
      : "";

    const initialSrc = candidates[0] || "";
    const fallbackAttr = `data-candidates='${JSON.stringify(candidates)}' data-idx="0"`;

    wrap.innerHTML = `
      <div style="position:relative; width:100%; height:100%; transform-style:preserve-3d; ${floatAnim}">
        <div style="${auraStyle}"></div>

        <div class="wing-half-left" style="
          position:absolute;
          inset:0;
          clip-path: inset(0 50% 0 0);
          transform-origin: 47% 55%;
          backface-visibility: visible;
          ${leftWingAnim}
          ${shadowFilter}
        ">
          <img
            class="wing-img-el"
            src="${initialSrc}"
            alt="${idStr || "wing"}"
            ${fallbackAttr}
            style="${cleanImgCss}"
          />
        </div>

        <div class="wing-half-right" style="
          position:absolute;
          inset:0;
          clip-path: inset(0 0 0 50%);
          transform-origin: 53% 55%;
          backface-visibility: visible;
          ${rightWingAnim}
          ${shadowFilter}
        ">
          <img
            class="wing-img-el"
            src="${initialSrc}"
            alt="${idStr || "wing"}"
            ${fallbackAttr}
            style="${cleanImgCss}"
          />
        </div>

        ${particlesHtml}
      </div>
    `;

    // 依序嘗試候選圖片路徑；若全部找不到則隱藏破圖，保留光暈與特效
    wrap.querySelectorAll(".wing-img-el").forEach((imgEl) => {
      imgEl.addEventListener("error", () => {
        const list = JSON.parse(imgEl.dataset.candidates || "[]");
        const nextIdx = Number(imgEl.dataset.idx || "0") + 1;
        if (nextIdx < list.length) {
          imgEl.dataset.idx = String(nextIdx);
          imgEl.src = list[nextIdx];
        } else {
          imgEl.style.display = "none";
        }
      });
    });

    return wrap;
  };
})();
