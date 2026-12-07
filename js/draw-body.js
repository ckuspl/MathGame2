// draw-body.js - 參考角色中心果凍史萊姆的透亮光澤與高彈性跳動手感

(function () {
  window.drawSlimeBody = function drawSlimeBody(params = {}) {
    const primary = params.primaryColor || "#38bdf8";
    const secondary = params.secondaryColor || "#0284c7";
    const highlight = params.highlightColor || "#e0f2fe";
    const gradId = "slimeGrad_" + String(primary).replace(/[^a-zA-Z0-9]/g, "");

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-body-layer";
    wrap.style.cssText = `
      position: relative;
      width: 118px;
      height: 106px;
      z-index: 2;
      animation: slimeHop 1.65s ease-in-out infinite;
    `;

    wrap.innerHTML = `
      <svg viewBox="0 0 120 110" width="118" height="106" style="overflow: visible;">
        <defs>
          <radialGradient id="${gradId}" cx="36%" cy="26%" r="72%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92" />
            <stop offset="26%" stop-color="${highlight}" stop-opacity="0.62" />
            <stop offset="68%" stop-color="${primary}" stop-opacity="0.50" />
            <stop offset="100%" stop-color="${secondary}" stop-opacity="0.66" />
          </radialGradient>
        </defs>
        <path
          d="M 16 74 C 14 36, 36 16, 60 16 C 84 16, 106 36, 104 74 C 103 90, 84 96, 60 96 C 36 96, 17 90, 16 74 Z"
          fill="url(#${gradId})"
          stroke="${highlight}"
          stroke-width="1.8"
          stroke-opacity="0.72"
        />
        <ellipse cx="38" cy="34" rx="12.5" ry="6.8" transform="rotate(-20 38 34)" fill="#ffffff" opacity="0.86" />
        <circle cx="55" cy="29" r="3.2" fill="#ffffff" opacity="0.82" />
        <circle cx="43" cy="60" r="4.5" fill="#0f172a" />
        <circle cx="77" cy="60" r="4.5" fill="#0f172a" />
        <circle cx="41.5" cy="58.2" r="1.7" fill="#ffffff" />
        <circle cx="75.5" cy="58.2" r="1.7" fill="#ffffff" />
        <ellipse cx="34" cy="67" rx="5.2" ry="2.7" fill="#fda4af" opacity="0.68" />
        <ellipse cx="86" cy="67" rx="5.2" ry="2.7" fill="#fda4af" opacity="0.68" />
        <path d="M 55 66 Q 60 71 65 66" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" />
      </svg>
    `;

    return wrap;
  };
})();
