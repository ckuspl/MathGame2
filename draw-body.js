// draw-body.js - 負責繪製史萊姆本體、高光與表情，並支援跳動動畫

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
      width: 110px;
      height: 100px;
      z-index: 2;
      animation: slimeHop 1.5s ease-in-out infinite;
    `;

    wrap.innerHTML = `
      <svg viewBox="0 0 120 110" width="110" height="100" style="overflow: visible;">
        <defs>
          <radialGradient id="${gradId}" cx="38%" cy="30%" r="68%">
            <stop offset="0%" stop-color="${highlight}" stop-opacity="0.95" />
            <stop offset="35%" stop-color="${primary}" />
            <stop offset="100%" stop-color="${secondary}" />
          </radialGradient>
        </defs>
        <path
          d="M 16 74 C 14 36, 36 16, 60 16 C 84 16, 106 36, 104 74 C 103 90, 84 96, 60 96 C 36 96, 17 90, 16 74 Z"
          fill="url(#${gradId})"
          stroke="${secondary}"
          stroke-width="2.5"
        />
        <ellipse cx="40" cy="36" rx="11" ry="6.5" transform="rotate(-24 40 36)" fill="#ffffff" opacity="0.75" />
        <circle cx="54" cy="30" r="3" fill="#ffffff" opacity="0.75" />
        <circle cx="43" cy="60" r="4.5" fill="#0f172a" />
        <circle cx="77" cy="60" r="4.5" fill="#0f172a" />
        <circle cx="41.5" cy="58.2" r="1.6" fill="#ffffff" />
        <circle cx="75.5" cy="58.2" r="1.6" fill="#ffffff" />
        <ellipse cx="34" cy="67" rx="5" ry="2.6" fill="#fda4af" opacity="0.65" />
        <ellipse cx="86" cy="67" rx="5" ry="2.6" fill="#fda4af" opacity="0.65" />
        <path d="M 55 66 Q 60 71 65 66" fill="none" stroke="#0f172a" stroke-width="2.3" stroke-linecap="round" />
      </svg>
    `;

    return wrap;
  };
})();
