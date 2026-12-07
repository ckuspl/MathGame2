// draw-wings.js - 負責繪製背後翅膀（支援參數調整顏色、大小與拍動速度）

(function () {
  window.drawSlimeWings = function drawSlimeWings(params = {}) {
    const primary = params.primaryColor || "#1e293b";
    const accent = params.accentColor || "#e11d48";
    const scale = params.scale || 1;
    const flapSpeed = params.flapSpeedSec || 1.4;

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-wings-layer";
    wrap.style.cssText = `
      position: absolute;
      top: 34px;
      left: 50%;
      transform: translateX(-50%) scale(${scale});
      z-index: 1;
      pointer-events: none;
    `;

    wrap.innerHTML = `
      <svg viewBox="0 0 180 80" width="170" height="76" style="overflow: visible;">
        <g style="transform-origin: 62px 46px; animation: wingFlapLeft ${flapSpeed}s ease-in-out infinite;">
          <path
            d="M 62 46 C 44 22, 22 18, 8 28 C 18 36, 20 44, 10 50 C 24 52, 30 60, 22 68 C 38 66, 52 58, 62 46 Z"
            fill="${primary}"
            stroke="${accent}"
            stroke-width="2.2"
            stroke-linejoin="round"
          />
        </g>
        <g style="transform-origin: 118px 46px; animation: wingFlapRight ${flapSpeed}s ease-in-out infinite;">
          <path
            d="M 118 46 C 136 22, 158 18, 172 28 C 162 36, 160 44, 170 50 C 156 52, 150 60, 158 68 C 142 66, 128 58, 118 46 Z"
            fill="${primary}"
            stroke="${accent}"
            stroke-width="2.2"
            stroke-linejoin="round"
          />
        </g>
      </svg>
    `;

    return wrap;
  };
})();
