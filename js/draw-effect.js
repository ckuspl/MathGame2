// draw-effect.js - 負責繪製周身環繞特效圖層

(function () {
  window.drawSlimeEffect = function drawSlimeEffect(params = {}) {
    const style = params.style || "sparkle";
    const primary = params.primaryColor || "#fde047";
    const secondary = params.secondaryColor || "#38bdf8";
    const speed = params.speedSec || 2.8;

    const wrap = document.createElement("div");
    wrap.className = "slime-layer slime-effect-layer";
    wrap.style.cssText = `
      position: absolute;
      inset: 0;
      z-index: 5;
      pointer-events: none;
    `;

    let particles = "";
    if (style === "bubble") {
      particles = `
        <circle cx="34" cy="112" r="7" fill="${secondary}33" stroke="${primary}" stroke-width="1.6" style="animation: fxFloat ${speed}s ease-in-out infinite;" />
        <circle cx="170" cy="104" r="9" fill="${secondary}33" stroke="${primary}" stroke-width="1.6" style="animation: fxFloat ${speed * 1.15}s ease-in-out infinite 0.4s;" />
        <circle cx="48" cy="56" r="5" fill="${primary}44" stroke="#ffffff" stroke-width="1.2" style="animation: fxFloat ${speed * 0.9}s ease-in-out infinite 0.8s;" />
        <circle cx="158" cy="54" r="6" fill="${primary}44" stroke="#ffffff" stroke-width="1.2" style="animation: fxFloat ${speed * 1.05}s ease-in-out infinite 0.2s;" />
      `;
    } else if (style === "flame") {
      particles = `
        <path d="M 34 128 C 26 114, 36 102, 34 90 C 44 100, 48 114, 38 128 Z" fill="${primary}" opacity="0.88" style="animation: fxPulse ${speed * 0.7}s ease-in-out infinite;" />
        <path d="M 170 128 C 162 114, 172 102, 170 90 C 180 100, 184 114, 174 128 Z" fill="${primary}" opacity="0.88" style="animation: fxPulse ${speed * 0.7}s ease-in-out infinite 0.35s;" />
        <circle cx="52" cy="72" r="3.5" fill="${secondary}" style="animation: fxFloat ${speed * 0.8}s ease-in-out infinite;" />
        <circle cx="152" cy="70" r="3.5" fill="${secondary}" style="animation: fxFloat ${speed * 0.8}s ease-in-out infinite 0.5s;" />
      `;
    } else if (style === "snow") {
      particles = `
        <g stroke="${primary}" stroke-width="2" stroke-linecap="round" style="animation: fxFloat ${speed}s ease-in-out infinite;">
          <line x1="36" y1="54" x2="36" y2="68" /><line x1="29" y1="61" x2="43" y2="61" />
          <line x1="168" y1="66" x2="168" y2="80" /><line x1="161" y1="73" x2="175" y2="73" />
        </g>
        <circle cx="46" cy="116" r="3.5" fill="${secondary}" opacity="0.9" style="animation: fxPulse ${speed}s ease-in-out infinite 0.3s;" />
        <circle cx="160" cy="112" r="4" fill="${secondary}" opacity="0.9" style="animation: fxPulse ${speed}s ease-in-out infinite 0.7s;" />
      `;
    } else if (style === "sakura") {
      particles = `
        <path d="M 36 62 C 42 54, 50 58, 44 66 C 40 70, 34 66, 36 62 Z" fill="${primary}" style="animation: fxFloat ${speed}s ease-in-out infinite;" />
        <path d="M 164 60 C 170 52, 178 56, 172 64 C 168 68, 162 64, 164 60 Z" fill="${primary}" style="animation: fxFloat ${speed * 1.1}s ease-in-out infinite 0.4s;" />
        <path d="M 44 118 C 50 110, 58 114, 52 122 C 48 126, 42 122, 44 118 Z" fill="${secondary}" style="animation: fxFloat ${speed * 0.95}s ease-in-out infinite 0.7s;" />
        <path d="M 156 116 C 162 108, 170 112, 164 120 C 160 124, 154 120, 156 116 Z" fill="${secondary}" style="animation: fxFloat ${speed * 1.05}s ease-in-out infinite 0.2s;" />
      `;
    } else {
      // 預設 sparkle
      particles = `
        <path d="M 38 56 L 41 64 L 49 67 L 41 70 L 38 78 L 35 70 L 27 67 L 35 64 Z" fill="${primary}" style="animation: fxPulse ${speed * 0.8}s ease-in-out infinite;" />
        <path d="M 166 64 L 169 72 L 177 75 L 169 78 L 166 86 L 163 78 L 155 75 L 163 72 Z" fill="${secondary}" style="animation: fxPulse ${speed * 0.8}s ease-in-out infinite 0.4s;" />
        <circle cx="48" cy="118" r="3.5" fill="${primary}" style="animation: fxPulse ${speed}s ease-in-out infinite 0.2s;" />
        <circle cx="156" cy="114" r="3.5" fill="${secondary}" style="animation: fxPulse ${speed}s ease-in-out infinite 0.6s;" />
      `;
    }

    wrap.innerHTML = `
      <svg viewBox="0 0 204 178" width="204" height="178" style="overflow: visible;">
        ${particles}
      </svg>
    `;

    return wrap;
  };
})();
