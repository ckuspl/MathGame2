// draw-wings.js - 以翅膀圖片為基礎，程式負責動態拍動、柔變光輝、星塵特效與上下分級

(function () {
  if (!document.getElementById("slime-wings-img-style")) {
    const style = document.createElement("style");
    style.id = "slime-wings-img-style";
    style.textContent = `
      /* 左右雙翼各自以靠近中心根部為軸心，做柔軟彈性拍動 */
      @keyframes wingImgFlapLeft {
        0%, 100% { transform: rotate(0deg) scaleX(1) scaleY(1); }
        38% { transform: rotate(calc(var(--flap-deg, 16deg) * -1)) scaleX(0.86) scaleY(1.04); }
        52% { transform: rotate(calc(var(--flap-deg, 16deg) * -1.07)) scaleX(0.83) scaleY(1.06); }
        78% { transform: rotate(2.5deg) scaleX(1.02) scaleY(0.98); }
      }
      @keyframes wingImgFlapRight {
        0%, 100% { transform: rotate(0deg) scaleX(1) scaleY(1); }
        38% { transform: rotate(var(--flap-deg, 16deg)) scaleX(0.86) scaleY(1.04); }
        52% { transform: rotate(calc(var(--flap-deg, 16deg) * 1.07)) scaleX(0.83) scaleY(1.06); }
        78% { transform: rotate(-2.5deg) scaleX(1.02) scaleY(0.98); }
      }

      /* 整體輕微浮動與呼吸光輝 */
      @keyframes wingImgFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-2.5px); }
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

  // 預設圖片路徑對應表（保留原本各款翅膀舊名稱，並指向你存放的圖片檔）
  const DEFAULT_WING_IMAGES = {
    feather: "./assets/wings/wing-angel.png",
    angel: "./assets/wings/wing-angel.png",
    wing_feather: "./assets/wings/wing-angel.png",
    bat: "./assets/wings/wing-bat.png",
    demon: "./assets/wings/wing-bat.png",
    wing_bat: "./assets/wings/wing-bat.png",
    crystal: "./assets/wings/wing-crystal.png",
    ice: "./assets/wings/wing-crystal.png",
    wing_crystal: "./assets/wings/wing-crystal.png",
    flame: "./assets/wings/wing-flame.png",
    phoenix: "./assets/wings/wing-flame.png",
    fire: "./assets/wings/wing-flame.png",
    wing_flame: "./assets/wings/wing-flame.png",
    cyber: "./assets/wings/wing-cyber.png",
    mech: "./assets/wings/wing-cyber.png",
    wing_cyber: "./assets/wings/wing-cyber.png"
  };

  function resolveWingKey(params) {
    const raw = params.style || params.wingType || params.type || params.id || params.name || "feather";
    const key = String(raw).toLowerCase();
    if (DEFAULT_WING_IMAGES[key]) return key;
    if (key.includes("bat") || key.includes("蝠") || key.includes("魔")) return "bat";
    if (key.includes("crystal") || key.includes("晶") || key.includes("冰")) return "crystal";
    if (key.includes("flame") || key.includes("fire") || key.includes("焰") || key.includes("火") || key.includes("鳳")) return "flame";
    if (key.includes("cyber") || key.includes("mech") || key.includes("機") || key.includes("電")) return "cyber";
    return "feather";
  }

  window.drawSlimeWings = function drawSlimeWings(params = {}) {
    // 保留原本參數名稱與相容別名
    const primaryColor = params.primaryColor || params.color1 || "#6366f1";
    const accentColor = params.accentColor || params.color2 || "#f472b6";
    const scale = params.scale ?? 1;
    const flapSpeedSec = params.flapSpeedSec || params.speed || 1.5;

    // 上方展示區傳 animated: true（會動），下方展示櫃傳 animated: false（靜止不耗效能）
    const isAnimated = params.animated !== undefined
      ? Boolean(params.animated)
      : (params.animate !== undefined ? Boolean(params.animate) : !params.isStatic);

    const wingKey = resolveWingKey(params);
    const imgSrc = params.imageSrc || params.imageUrl || params.img || params.src || DEFAULT_WING_IMAGES[wingKey];
    const glow = params.glow ?? 1;
    const sparkle = params.sparkle ?? true;
    const width = params.width || 220;
    const height = params.height || 110;
    const flapDeg = params.flapDeg || (wingKey === "bat" ? 19 : 16);

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-wings-layer";
    wrap.style.cssText = `
      position: absolute;
      top: 24px;
      left: 50%;
      transform: translateX(-50%) scale(${scale});
      z-index: 1;
      pointer-events: none;
      width: ${width}px;
      height: ${height}px;
      --flap-deg: ${flapDeg}deg;
    `;

    // 柔變光暈層（上方展示區開啟動畫，下方展示櫃維持靜態柔光）
    const auraStyle = glow > 0
      ? `
        position: absolute;
        inset: 6%;
        border-radius: 999px;
        background: radial-gradient(circle, ${accentColor}66 0%, ${primaryColor}33 55%, transparent 75%);
        filter: blur(${isAnimated ? Math.round(10 * glow) : Math.round(5 * glow)}px);
        ${isAnimated ? `animation: wingImgAuraPulse ${flapSpeedSec * 1.65}s ease-in-out infinite;` : "opacity: 0.55;"}
      `
      : "display: none;";

    // 將同一張左右成對翅膀圖裁成「左半邊（clip-path 右側裁掉）」與「右半邊（clip-path 左側裁掉）」
    // 這樣左右兩邊可以各自以靠近中心根部為軸心拍動，不會整張硬邦邦一起轉！
    const leftWingAnim = isAnimated
      ? `animation: wingImgFlapLeft ${flapSpeedSec}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;`
      : "";
    const rightWingAnim = isAnimated
      ? `animation: wingImgFlapRight ${flapSpeedSec}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;`
      : "";
    const floatAnim = isAnimated
      ? `animation: wingImgFloat ${flapSpeedSec * 1.3}s ease-in-out infinite;`
      : "";

    const shadowFilter = glow > 0
      ? `filter: drop-shadow(0 0 ${Math.round(5 * glow)}px ${accentColor}aa);`
      : "";

    // 星塵光點只在上方展示區（isAnimated === true）啟用，下方展示櫃不產生粒子
    const particlesHtml = (isAnimated && sparkle)
      ? `
        <span style="position:absolute; left:18%; top:24%; width:5px; height:5px; border-radius:50%; background:#ffffff; box-shadow:0 0 8px ${accentColor}; --sx:-6px; --sy:-12px; animation: wingImgSparkle ${flapSpeedSec * 1.25}s ease-in-out 0s infinite;"></span>
        <span style="position:absolute; right:18%; top:26%; width:5px; height:5px; border-radius:50%; background:#ffffff; box-shadow:0 0 8px ${accentColor}; --sx:6px; --sy:-12px; animation: wingImgSparkle ${flapSpeedSec * 1.25}s ease-in-out 0.35s infinite;"></span>
        <span style="position:absolute; left:24%; bottom:22%; width:4px; height:4px; border-radius:50%; background:${accentColor}; box-shadow:0 0 6px #fff; --sx:-4px; --sy:-9px; animation: wingImgSparkle ${flapSpeedSec * 1.4}s ease-in-out 0.75s infinite;"></span>
        <span style="position:absolute; right:24%; bottom:22%; width:4px; height:4px; border-radius:50%; background:${accentColor}; box-shadow:0 0 6px #fff; --sx:4px; --sy:-9px; animation: wingImgSparkle ${flapSpeedSec * 1.4}s ease-in-out 1.1s infinite;"></span>
      `
      : "";

    wrap.innerHTML = `
      <div style="position:relative; width:100%; height:100%; ${floatAnim}">
        <div style="${auraStyle}"></div>

        <!-- 左翅 -->
        <div style="
          position:absolute;
          inset:0;
          clip-path: inset(0 50% 0 0);
          transform-origin: 47% 55%;
          ${leftWingAnim}
          ${shadowFilter}
        ">
          <img
            src="${imgSrc}"
            alt=""
            style="width:100%; height:100%; object-fit:contain; display:block;"
          />
        </div>

        <!-- 右翅 -->
        <div style="
          position:absolute;
          inset:0;
          clip-path: inset(0 0 0 50%);
          transform-origin: 53% 55%;
          ${rightWingAnim}
          ${shadowFilter}
        ">
          <img
            src="${imgSrc}"
            alt=""
            style="width:100%; height:100%; object-fit:contain; display:block;"
          />
        </div>

        ${particlesHtml}
      </div>
    `;

    return wrap;
  };
})();
