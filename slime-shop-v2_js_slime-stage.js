// slime-stage.js - 總組裝控制器，依序疊加各個圖層並注入基本動畫關鍵影格

(function () {
  const DEFAULT_EQUIPPED = {
    body: "slime_classic",
    wings: "none",
    halo: "none",
    headgear: "none",
    effect: "none",
    trail: "none",
    backdrop: "none",
    props: "none",
    festival: "none"
  };

  function ensureStageStyles() {
    if (document.getElementById("slime-stage-keyframes")) return;
    const style = document.createElement("style");
    style.id = "slime-stage-keyframes";
    style.textContent = `
      @keyframes slimeHop {
        0%, 100% { transform: translateY(0px) scaleX(1) scaleY(1); }
        20% { transform: translateY(3px) scaleX(1.06) scaleY(0.92); }
        50% { transform: translateY(-10px) scaleX(0.96) scaleY(1.05); }
        80% { transform: translateY(1px) scaleX(1.02) scaleY(0.98); }
      }
      @keyframes wingFlapLeft {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(-16deg); }
      }
      @keyframes wingFlapRight {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(16deg); }
      }
      @keyframes haloPulse {
        0%, 100% { transform: translateY(0px) scale(1); }
        50% { transform: translateY(-3px) scale(1.04); }
      }
    `;
    document.head.appendChild(style);
  }

  function getItem(slot, itemId) {
    const catalog = window.GAME_CATALOG;
    if (!catalog || !catalog.cosmetics || !catalog.cosmetics[slot]) return null;
    const slotMap = catalog.cosmetics[slot];
    if (itemId && slotMap[itemId]) return slotMap[itemId];
    return slotMap.none || null;
  }

  window.renderSlimeStage = function renderSlimeStage(container, equippedInput = {}) {
    ensureStageStyles();
    const el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el) return;

    const equipped = { ...DEFAULT_EQUIPPED, ...equippedInput };
    const bodyItem = getItem("body", equipped.body);
    const wingsItem = getItem("wings", equipped.wings);
    const haloItem = getItem("halo", equipped.halo);
    const effectItem = getItem("effect", equipped.effect);

    el.innerHTML = "";

    const stage = document.createElement("div");
    stage.className = "slime-stage-root";
    stage.style.cssText = `
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 190px;
      height: 170px;
      user-select: none;
    `;

    if (wingsItem && wingsItem.id !== "none" && typeof window.drawSlimeWings === "function") {
      const wingsLayer = window.drawSlimeWings(wingsItem.params, wingsItem);
      if (wingsLayer) stage.appendChild(wingsLayer);
    }

    if (bodyItem && typeof window.drawSlimeBody === "function") {
      const bodyLayer = window.drawSlimeBody(bodyItem.params, bodyItem);
      if (bodyLayer) stage.appendChild(bodyLayer);
    }

    if (haloItem && haloItem.id !== "none" && typeof window.drawSlimeHalo === "function") {
      const haloLayer = window.drawSlimeHalo(haloItem.params, haloItem);
      if (haloLayer) stage.appendChild(haloLayer);
    }

    if (effectItem && effectItem.id !== "none" && typeof window.drawSlimeEffect === "function") {
      const effectLayer = window.drawSlimeEffect(effectItem.params, effectItem);
      if (effectLayer) stage.appendChild(effectLayer);
    }

    el.appendChild(stage);
  };
})();
