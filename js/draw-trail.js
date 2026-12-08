// draw-trail.js - 負責繪製腳下／身後軌跡光帶圖層

(function () {
  window.drawSlimeTrail = function drawSlimeTrail(params = {}) {
    const style = params.style || "comet";
    const primary = params.primaryColor || "#38bdf8";
    const secondary = params.secondaryColor || "#c084fc";
    const accent = params.accentColor || "#fef08a";

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-trail-layer";
    wrap.style.cssText = `
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 0;
      pointer-events: none;
    `;

    let svgContent = "";
    if (style === "rainbow") {
      svgContent = `
        <ellipse cx="102" cy="30" rx="76" ry="14" fill="none" stroke="#f43f5e" stroke-width="3" opacity="0.65" />
        <ellipse cx="102" cy="30" rx="66" ry="11" fill="none" stroke="#facc15" stroke-width="3" opacity="0.72" />
        <ellipse cx="102" cy="30" rx="56" ry="8" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.8" />
      `;
    } else if (style === "bolt") {
      svgContent = `
        <polyline points="26,32 48,22 44,34 68,24" fill="none" stroke="${primary}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <polyline points="178,32 156,22 160,34 136,24" fill="none" stroke="${secondary}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <ellipse cx="102" cy="32" rx="58" ry="10" fill="${accent}33" />
      `;
    } else if (style === "music") {
      svgContent = `
        <ellipse cx="102" cy="32" rx="64" ry="10" fill="none" stroke="${primary}" stroke-width="2" stroke-dasharray="6 5" />
        <circle cx="38" cy="24" r="4" fill="${secondary}" /><line x1="42" y1="24" x2="42" y2="12" stroke="${secondary}" stroke-width="2.2" />
        <circle cx="164" cy="24" r="4" fill="${accent}" /><line x1="168" y1="24" x2="168" y2="12" stroke="${accent}" stroke-width="2.2" />
      `;
    } else if (style === "clover") {
      svgContent = `
        <ellipse cx="102" cy="32" rx="68" ry="11" fill="${primary}26" stroke="${primary}" stroke-width="1.8" />
        <circle cx="42" cy="26" r="4" fill="${secondary}" /><circle cx="48" cy="26" r="4" fill="${secondary}" />
        <circle cx="156" cy="26" r="4" fill="${secondary}" /><circle cx="162" cy="26" r="4" fill="${secondary}" />
      `;
    } else {
      // 預設 comet
      svgContent = `
        <ellipse cx="102" cy="32" rx="72" ry="12" fill="none" stroke="${primary}" stroke-width="2.6" opacity="0.75" />
        <ellipse cx="102" cy="32" rx="54" ry="8" fill="${secondary}33" />
        <circle cx="32" cy="30" r="3.5" fill="${accent}" />
        <circle cx="172" cy="30" r="3.5" fill="${accent}" />
      `;
    }

    wrap.innerHTML = `
      <svg viewBox="0 0 204 48" width="204" height="48" style="overflow: visible;">
        ${svgContent}
      </svg>
    `;

    return wrap;
  };
})();
