// draw-headgear.js - 負責繪製頭飾圖層（支援獨立 SVG 造型與參數化配色）

(function () {
  window.drawSlimeHeadgear = function drawSlimeHeadgear(params = {}) {
    const style = params.style || "crown";
    const primary = params.primaryColor || "#fbbf24";
    const secondary = params.secondaryColor || "#d97706";
    const accent = params.accentColor || "#fef08a";
    const jewel = params.jewelColor || "#38bdf8";

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-headgear-layer";
    wrap.style.cssText = `
      position: absolute;
      top: 22px;
      left: 50%;
      transform: translateX(-50%) scale(0.86);
      transform-origin: center bottom;
      z-index: 4;
      pointer-events: none;
      animation: slimeHop 1.65s ease-in-out infinite;
    `;

    let svgBody = "";
    if (style === "wizard_hat") {
      svgBody = `
        <ellipse cx="60" cy="40" rx="34" ry="8" fill="${secondary}" stroke="${accent}" stroke-width="1.5" />
        <path d="M 36 39 C 42 22, 54 10, 74 8 C 68 20, 74 30, 84 39 Z" fill="${primary}" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M 41 34 Q 60 39 79 34" fill="none" stroke="${jewel}" stroke-width="3.5" stroke-linecap="round" />
        <polygon points="58,20 60,24 64,24 61,27 62,31 58,28 54,31 55,27 52,24 56,24" fill="${accent}" />
      `;
    } else if (style === "ribbon") {
      svgBody = `
        <path d="M 60 34 C 46 22, 34 26, 36 36 C 38 44, 50 42, 60 36 Z" fill="${primary}" stroke="${accent}" stroke-width="1.5" />
        <path d="M 60 34 C 74 22, 86 26, 84 36 C 82 44, 70 42, 60 36 Z" fill="${primary}" stroke="${accent}" stroke-width="1.5" />
        <path d="M 54 38 L 46 50 L 53 48 L 58 39 Z" fill="${secondary}" />
        <path d="M 66 38 L 74 50 L 67 48 L 62 39 Z" fill="${secondary}" />
        <circle cx="60" cy="35" r="5.5" fill="${secondary}" stroke="${accent}" stroke-width="1.5" />
      `;
    } else if (style === "sprout") {
      svgBody = `
        <path d="M 60 42 C 60 32, 60 25, 62 20" fill="none" stroke="${secondary}" stroke-width="3.2" stroke-linecap="round" />
        <path d="M 61 25 C 48 16, 38 22, 43 30 C 48 35, 57 31, 61 25 Z" fill="${primary}" stroke="${accent}" stroke-width="1.4" />
        <path d="M 62 22 C 74 12, 84 18, 79 27 C 74 32, 65 28, 62 22 Z" fill="${primary}" stroke="${accent}" stroke-width="1.4" />
      `;
    } else if (style === "grad_cap") {
      svgBody = `
        <polygon points="60,16 92,28 60,38 28,28" fill="${primary}" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M 42 33 L 42 42 C 42 46, 78 46, 78 42 L 78 33" fill="${secondary}" stroke="${accent}" stroke-width="1.4" />
        <path d="M 60 28 L 86 35 L 86 46" fill="none" stroke="${jewel}" stroke-width="2.2" stroke-linecap="round" />
        <circle cx="86" cy="47" r="2.8" fill="${jewel}" />
      `;
    } else {
      // 預設 crown
      svgBody = `
        <path d="M 38 40 L 34 22 L 48 31 L 60 18 L 72 31 L 86 22 L 82 40 Z" fill="${primary}" stroke="${accent}" stroke-width="1.8" stroke-linejoin="round" />
        <rect x="38" y="37" width="44" height="5" rx="2.5" fill="${secondary}" />
        <circle cx="60" cy="31" r="3" fill="${jewel}" />
        <circle cx="46" cy="34" r="2.2" fill="${accent}" />
        <circle cx="74" cy="34" r="2.2" fill="${accent}" />
      `;
    }

    wrap.innerHTML = `
      <svg viewBox="0 0 120 56" width="112" height="52" style="overflow: visible;">
        ${svgBody}
      </svg>
    `;

    return wrap;
  };
})();
