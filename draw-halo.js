// draw-halo.js - 負責繪製頭頂光環（支援參數調整顏色、光暈與脈動節奏）

(function () {
  window.drawSlimeHalo = function drawSlimeHalo(params = {}) {
    const color = params.color || "#facc15";
    const glowColor = params.glowColor || "#fef08a";
    const spinSpeed = params.spinSpeedSec || 6;

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-halo-layer";
    wrap.style.cssText = `
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 3;
      pointer-events: none;
    `;

    wrap.innerHTML = `
      <svg viewBox="0 0 120 44" width="110" height="40" style="overflow: visible;">
        <g style="transform-origin: 60px 22px; animation: haloPulse ${Math.max(2, spinSpeed / 2)}s ease-in-out infinite;">
          <ellipse
            cx="60"
            cy="22"
            rx="28"
            ry="9"
            fill="none"
            stroke="${glowColor}"
            stroke-width="6"
            opacity="0.45"
          />
          <ellipse
            cx="60"
            cy="22"
            rx="28"
            ry="9"
            fill="none"
            stroke="${color}"
            stroke-width="3.2"
          />
          <circle cx="60" cy="13" r="3" fill="${glowColor}" />
        </g>
      </svg>
    `;

    return wrap;
  };
})();
