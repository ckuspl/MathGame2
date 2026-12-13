// draw-wings.js - 完整保留原始 5 款翅膀 ID + 對應新主題圖片 + 去黑邊 + 偽3D立體扇動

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

  // 五款翅膀對應的候選圖片（找不到對應圖檔時隱藏圖片，不會退回抓成天使翼）
  const WING_ID_CANDIDATES = {
    // 1. 聖光天使翼
    angel_wings_sky: [
      "./assets/wings/wing-angel.png",
      "./assets/wings/wing-angel-sky.png",
      "./assets/wings/wing-angle.png"
    ],
    // 2. 烈焰鳳凰翼
    solar_wings_gold: [
      "./assets/wings/wing-flame.png",
      "./assets/wings/wing-flame.jpg"
    ],
    // 3. 深淵魔翼
    demon_wings_black: [
      "./assets/wings/wing-demon.png",
      "./assets/wings/wing-demon-black.png",
      "./assets/wings/wing-bat.png"
    ],
    // 4. 霜晶冰翼
    fairy_wings_emerald: [
      "./assets/wings/wing-ice.png",
      "./assets/wings/wing-frost.png"
    ],
    // 5. 賽博機械翼
    demon_wings_crimson: [
      "./assets/wings/wing-cyber.png",
      "./assets/wings/wing-mech.png"
    ]
  };

  function resolveWingKey(params = {}) {
    const id = String(params.id || "").toLowerCase();
    if (WING_ID_CANDIDATES[id]) return id;

    const combined = [params.style, params.wingType, params.type, params.id, params.name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (combined.includes("crimson") || combined.includes("cyber") || combined.includes("賽博") || combined.includes("機械")) {
      return "demon_wings_crimson";
    }
    if (combined.includes("fairy") || combined.includes("emerald") || combined.includes("ice") || combined.includes("霜晶") || combined.includes("冰")) {
      return "fairy_wings_emerald";
    }
    if (combined.includes("demon") || combined.includes("black") || combined.includes("深淵") || combined.includes("魔")) {
      return "demon_wings_black";
    }
    if (combined.includes("solar") || combined.includes("flame") || combined.includes("fire") || combined.includes("烈焰") || combined.includes("鳳凰")) {
      return "solar_wings_gold";
    }
    return "angel_wings_sky";
  }

  function getCandidates(params) {
    const direct = params.imageSrc || params.imageUrl || params.img || params.src;
    if (direct) return [direct];
    const key = resolveWingKey(params);
    return WING_ID_CANDIDATES[key] || [];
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

    const wingKey = resolveWingKey(params);
    const flapDeg = params.flapDeg || (wingKey === "demon_wings_black" ? 18 : wingKey === "demon_wings_crimson" ? 14 : wingKey === "fairy_wings_emerald" ? 16 : 15);
    const flapY = params.flapY || (wingKey === "demon_wings_black" ? 38 : wingKey === "demon_wings_crimson" ? 30 : wingKey === "fairy_wings_emerald" ? 34 : 34);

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
            alt="${wingKey}"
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
            alt="${wingKey}"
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
