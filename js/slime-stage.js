// slime-stage.js - 總組裝控制器，依序疊加各個圖層並注入高彈性動畫關鍵影格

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
        0%, 100% { transform: translateY(5px) scaleX(1.16) scaleY(0.82); }
        45% { transform: translateY(-22px) scaleX(0.87) scaleY(1.19); }
        75% { transform: translateY(3px) scaleX(1.10) scaleY(0.89); }
      }
      @keyframes wingFlapLeft {
        0%, 100% { transform: rotate(3deg) translateY(0px); }
        50% { transform: rotate(-10deg) translateY(-3px); }
      }
      @keyframes wingFlapRight {
        0%, 100% { transform: rotate(-3deg) translateY(0px); }
        50% { transform: rotate(10deg) translateY(-3px); }
      }
      @keyframes haloPulse {
        0%, 100% { transform: translateY(0px) scale(1); }
        50% { transform: translateY(-4px) scale(1.05); }
      }
      @keyframes fxFloat {
        0%, 100% { transform: translateY(0px); opacity: 0.7; }
        50% { transform: translateY(-7px); opacity: 1; }
      }
      @keyframes fxPulse {
        0%, 100% { transform: scale(0.88); opacity: 0.55; }
        50% { transform: scale(1.14); opacity: 1; }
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
    const trailItem = getItem("trail", equipped.trail);
    const wingsItem = getItem("wings", equipped.wings);
    const bodyItem = getItem("body", equipped.body);
    const haloItem = getItem("halo", equipped.halo);
    const headgearItem = getItem("headgear", equipped.headgear);
    const effectItem = getItem("effect", equipped.effect);

    el.innerHTML = "";

    const stage = document.createElement("div");
    stage.className = "slime-stage-root";
    stage.style.cssText = `
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 204px;
      height: 178px;
      user-select: none;
    `;

    if (trailItem && trailItem.id !== "none" && typeof window.drawSlimeTrail === "function") {
      const trailLayer = window.drawSlimeTrail(trailItem.params, trailItem);
      if (trailLayer) stage.appendChild(trailLayer);
    }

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
      if (haloLayer) {
        haloLayer.style.zIndex = "3";
        haloLayer.style.opacity = "0.78";
        haloLayer.style.transform = (haloLayer.style.transform || "") + " scale(1.16)";
        haloLayer.style.transformOrigin = "center center";
        stage.appendChild(haloLayer);
      }
    }

    if (headgearItem && headgearItem.id !== "none" && typeof window.drawSlimeHeadgear === "function") {
      const headgearLayer = window.drawSlimeHeadgear(headgearItem.params, headgearItem);
      if (headgearLayer) stage.appendChild(headgearLayer);
    }

    if (effectItem && effectItem.id !== "none" && typeof window.drawSlimeEffect === "function") {
      const effectLayer = window.drawSlimeEffect(effectItem.params, effectItem);
      if (effectLayer) stage.appendChild(effectLayer);
    }

    el.appendChild(stage);
  };
})();
