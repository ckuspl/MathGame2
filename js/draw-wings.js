// draw-wings.js - 翅膀底圖去黑邊 + 偽3D立體扇動 + 多款式獨立檔名自動對應

(function () {
  if (!document.getElementById("slime-wings-img-style")) {
    const style = document.createElement("style");
    style.id = "slime-wings-img-style";
    style.textContent = `
      /* 左翅：結合 perspective + rotateY（前後轉折）+ rotateZ（上下拍動）的偽 3D 彈性扇動 */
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

      /* 右翅：鏡像對稱的偽 3D 彈性扇動 */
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

  // 預設各款式獨立圖片路徑表（所有檔案統一放在 ./assets/wings/）
  const DEFAULT_WING_IMAGES = {
    angel: "./assets/wings/wing-angel.png",
    flame: "./assets/wings/wing-flame.png",
    bat: "./assets/wings/wing-bat.png",
    crystal: "./assets/wings/wing-crystal.png",
    cyber: "./assets/wings/wing-cyber.png",
    fairy: "./assets/wings/wing-fairy.png",
    star: "./assets/wings/wing-star.png",
    dragon: "./assets/wings/wing-dragon.png"
  };

  // 若 catalog 傳入編號（如 wing_1 ~ wing_8）時的自動輪替順序
  const ORDERED_KEYS = ["angel", "flame", "bat", "crystal", "cyber", "fairy", "star", "dragon"];

  function resolveWingKey(params) {
    const raw = [
      params.style,
      params.wingType,
      params.type,
      params.id,
      params.name
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (raw.includes("flame") || raw.includes("fire") || raw.includes("phoenix") || raw.includes("焰") || raw.includes("火") || raw.includes("鳳")) return "flame";
    if (raw.includes("bat") || raw.includes("demon") || raw.includes("devil") || raw.includes("蝠") || raw.includes("魔") || raw.includes("闇") || raw.includes("暗")) return "bat";
    if (raw.includes("crystal") || raw.includes("ice") || raw.includes("diamond") || raw.includes("晶") || raw.includes("冰") || raw.includes("鑽")) return "crystal";
    if (raw.includes("cyber") || raw.includes("mech") || raw.includes("tech") || raw.includes("機") || raw.includes("電") || raw.includes("賽博")) return "cyber";
    if (raw.includes("fairy") || raw.includes("butterfly") || raw.includes("elf") || raw.includes("蝶") || raw.includes("精靈") || raw.includes("花")) return "fairy";
    if (raw.includes("star") || raw.includes("galaxy") || raw.includes("cosmic") || raw.includes("星") || raw.includes("月") || raw.includes("銀河")) return "star";
    if (raw.includes("dragon") || raw.includes("holy") || raw.includes("light") || raw.includes("龍") || raw.includes("神") || raw.includes("聖")) return "dragon";
    if (raw.includes("angel") || raw.includes("feather") || raw.includes("天使") || raw.includes("羽")) return "angel";

    // 若 ID 帶有數字編號（例如 wing_2、wings_03），依序對應不同檔名，避免全部撞成同一張
    const numMatch = raw.match(/(?:wing|wings)[_-]?0?([1-8])/);
    if (numMatch) {
      const idx = parseInt(numMatch[1], 10) - 1;
      if (ORDERED_KEYS[idx]) return ORDERED_KEYS[idx];
    }

    return "angel";
  }

  window.drawSlimeWings = function drawSlimeWings(params = {}) {
    const primaryColor = params.primaryColor || params.color1 || "#6366f1";
    const accentColor = params.accentColor || params.color2 || "#f472b6";
    const scale = params.scale ?? 1;
    const flapSpeedSec = params.flapSpeedSec || params.speed || 1.45;

    const isAnimated = params.animated !== undefined
      ? Boolean(params.animated)
      : (params.animate !== undefined ? Boolean(params.animate) : !params.isStatic);

    const wingKey = resolveWingKey(params);
    const imgSrc = params.imageSrc || params.imageUrl || params.img || params.src || DEFAULT_WING_IMAGES[wingKey];
    const glow = params.glow ?? 1;
    const sparkle = params.sparkle ?? true;
    const width = params.width || 226;
    const height = params.height || 114;

    // 依款式微調偽 3D 折角與上下拍動幅度
    const flapDeg = params.flapDeg || (wingKey === "bat" ? 18 : wingKey === "cyber" ? 12 : 15);
    const flapY = params.flapY || (wingKey === "bat" ? 38 : wingKey === "cyber" ? 26 : 34);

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

    // 柔變光暈層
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

    // 利用 screen 混色去掉深色底圖的黑邊，並用放射遮罩柔化圖片四週邊緣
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

    wrap.innerHTML = `
      <div style="position:relative; width:100%; height:100%; transform-style:preserve-3d; ${floatAnim}">
        <div style="${auraStyle}"></div>

        <!-- 左翅（偽 3D 轉折拍動） -->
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
            src="${imgSrc}"
            alt="${wingKey}"
            style="${cleanImgCss}"
            onerror="this.style.display='none';"
          />
        </div>

        <!-- 右翅（偽 3D 轉折拍動） -->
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
            src="${imgSrc}"
            alt="${wingKey}"
            style="${cleanImgCss}"
            onerror="this.style.display='none';"
          />
        </div>

        ${particlesHtml}
      </div>
    `;

    return wrap;
  };
})();