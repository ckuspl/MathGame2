// gift-redeem.js - 處理外部／課堂兌換碼輸入與獎品發放

(function () {
  window.redeemGiftCode = function redeemGiftCode(rawCode, saveData) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) {
      return { ok: false, message: "請先輸入兌換號碼。" };
    }

    const catalogCodes = window.GAME_CATALOG?.giftCodes || {};
    const matchedEntry = Object.entries(catalogCodes).find(
      ([k]) => k.toUpperCase() === code
    );

    if (!matchedEntry) {
      return { ok: false, message: `找不到「${rawCode.trim()}」這組兌換碼。` };
    }

    const [, reward] = matchedEntry;
    const canonicalCode = reward.code || matchedEntry[0];
    const isRepeatable = Boolean(reward.repeatable);

    saveData.redeemedCodes = Array.isArray(saveData.redeemedCodes) ? saveData.redeemedCodes : [];
    if (!isRepeatable && saveData.redeemedCodes.includes(canonicalCode)) {
      return { ok: false, message: `「${canonicalCode}」已經兌換過囉，不能重複領取。` };
    }

    const gainedCoins = Number(reward.coins || 0);
    saveData.coins = Number(saveData.coins || 0) + gainedCoins;

    saveData.ownedCosmetics = saveData.ownedCosmetics || {};
    const grantedCosmetics = [];
    if (Array.isArray(reward.cosmetics)) {
      reward.cosmetics.forEach((entry) => {
        if (!entry || !entry.slot || !entry.id) return;
        saveData.ownedCosmetics[entry.slot] = saveData.ownedCosmetics[entry.slot] || ["none"];
        if (!saveData.ownedCosmetics[entry.slot].includes(entry.id)) {
          saveData.ownedCosmetics[entry.slot].push(entry.id);
        }
        const itemObj = window.GAME_CATALOG?.cosmetics?.[entry.slot]?.[entry.id];
        grantedCosmetics.push(itemObj ? itemObj.name : entry.id);
      });
    }

    saveData.ownedTitles = Array.isArray(saveData.ownedTitles) ? saveData.ownedTitles : [];
    const grantedTitles = [];
    if (Array.isArray(reward.titles)) {
      reward.titles.forEach((titleId) => {
        if (!saveData.ownedTitles.includes(titleId)) {
          saveData.ownedTitles.push(titleId);
        }
        const titleObj = window.GAME_CATALOG?.titles?.[titleId];
        grantedTitles.push(titleObj ? `【${titleObj.name}】` : titleId);
      });
    }

    if (!isRepeatable && !saveData.redeemedCodes.includes(canonicalCode)) {
      saveData.redeemedCodes.push(canonicalCode);
    }

    const parts = [];
    if (gainedCoins > 0) parts.push(`+${gainedCoins} 🪙`);
    if (grantedCosmetics.length > 0) parts.push(`外觀：${grantedCosmetics.join("、")}`);
    if (grantedTitles.length > 0) parts.push(`稱號：${grantedTitles.join("、")}`);

    return {
      ok: true,
      code: canonicalCode,
      message: `兌換成功（${reward.label || canonicalCode}）：獲得 ${parts.join("、") || "獎勵"}！`
    };
  };
})();
