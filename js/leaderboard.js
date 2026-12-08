// js/leaderboard.js - 榜單資料彙整、排序與公開檢視表串接（不暴露引繼碼、同引繼碼唯一合併）
(function () {
  const SUPABASE_URL = "https://sgzfaajsmwiximctqrlp.supabase.co";
  const SUPABASE_KEY = "sb_publishable_alp7dDot1atAi8ApEt6c5w_nSFNN5hw";

  const UNIFIED_SAVE_KEY = "SLIME_GAME_SAVE_V1";
  const TRANSFER_CODE_KEY = "SLIME_TRANSFER_CODE";
  const HUB_KEY = "slime_math_hub_v2";

  function getHeaders() {
    return {
      "Content-Type": "application/json",
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`
    };
  }

  function getCurrentWeekKey(dateObj = new Date()) {
    const d = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }

  function getCurrentMonthKey(dateObj = new Date()) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  }

  function toTimestamp(val) {
    if (!val) return 0;
    const t = Date.parse(val);
    return Number.isNaN(t) ? 0 : t;
  }

  function computePublicId(code) {
    const clean = String(code || "").trim().toUpperCase();
    if (!clean) return "LOCAL_PLAYER";
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + i * 13;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return `P_${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
  }

  function loadLocalSave() {
    try {
      const raw = localStorage.getItem(UNIFIED_SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {}
    return {
      coins: 0,
      ownedCosmetics: { body: ["slime_classic"] },
      equipped: { body: "slime_classic" },
      ownedTitles: ["novice_bubble"],
      equippedTitle: "novice_bubble",
      stageRecords: {},
      playerStats: {}
    };
  }

  function getMyTransferCode() {
    try {
      const direct = localStorage.getItem(TRANSFER_CODE_KEY);
      if (direct && direct.trim()) return direct.trim().toUpperCase();
      const rawSave = localStorage.getItem(UNIFIED_SAVE_KEY);
      if (rawSave) {
        const parsed = JSON.parse(rawSave);
        if (parsed && parsed.transferCode) return String(parsed.transferCode).trim().toUpperCase();
      }
      const rawHub = localStorage.getItem(HUB_KEY);
      if (rawHub) {
        const hub = JSON.parse(rawHub);
        if (hub && (hub.transferCode || hub.playerId)) {
          return String(hub.transferCode || hub.playerId).trim().toUpperCase();
        }
      }
    } catch (e) {}
    return "";
  }

  function getLocalNickname(saveData) {
    if (saveData && typeof saveData.nickname === "string" && saveData.nickname.trim()) {
      return saveData.nickname.trim();
    }
    try {
      const rawHub = localStorage.getItem(HUB_KEY);
      if (rawHub) {
        const parsed = JSON.parse(rawHub);
        if (parsed && typeof parsed.nickname === "string" && parsed.nickname.trim()) {
          return parsed.nickname.trim();
        }
      }
    } catch (e) {}
    return "冒險者";
  }

  function getLocalCoins(saveData) {
    if (saveData && typeof saveData.coins === "number") return Number(saveData.coins);
    try {
      const rawHub = localStorage.getItem(HUB_KEY);
      if (rawHub) {
        const parsed = JSON.parse(rawHub);
        if (parsed && typeof parsed.coins === "number") return Number(parsed.coins);
      }
    } catch (e) {}
    return 0;
  }

  function countUnlockedCosmetics(ownedCosmetics) {
    if (!ownedCosmetics || typeof ownedCosmetics !== "object") return 1;
    const set = new Set();
    Object.values(ownedCosmetics).forEach((arr) => {
      if (Array.isArray(arr)) {
        arr.forEach((item) => {
          if (item && item !== "none") set.add(item);
        });
      }
    });
    return Math.max(1, set.size);
  }

  function buildPlayerSummary(saveData, meta = {}) {
    const stats = (saveData && saveData.playerStats) || {};
    const recordsObj = (saveData && saveData.stageRecords) || {};
    const stageRecordsMap = {};
    let maxScore = 0;
    let maxCombo = 0;
    let bestSteadyClearTimeSec = null;
    let perfectClearCount = 0;
    let bestPerfectClearTimeSec = null;
    let clearedStagesCount = 0;
    let latestRecordAt = null;
    let monthlyBestScore = 0;
    const curMonthKey = getCurrentMonthKey();

    Object.keys(recordsObj).forEach((k) => {
      const r = recordsObj[k];
      if (!r) return;
      const stageNum = typeof r.stageNumber === "number"
        ? r.stageNumber
        : (Number(String(k).replace(/\D+/g, "")) || 1);
      const normKey = `stage_${stageNum}`;

      const bestMistakes = typeof r.bestMistakes === "number" ? r.bestMistakes : null;
      const isPerfect = Boolean(r.isPerfect) || (bestMistakes === 0 && Boolean(r.cleared));
      const steadyEligible = Boolean(r.cleared) && (bestMistakes === null ? true : bestMistakes <= 1);
      const speedVal = typeof r.bestClearTimeSec === "number"
        ? r.bestClearTimeSec
        : (typeof r.anyClearTimeSec === "number" ? r.anyClearTimeSec : null);

      const entryRec = {
        stageNumber: stageNum,
        bestScore: Number(r.bestScore || 0),
        bestCombo: Number(r.bestCombo || 0),
        bestClearTimeSec: steadyEligible ? speedVal : null,
        anyClearTimeSec: speedVal,
        bestMistakes: bestMistakes,
        cleared: Boolean(r.cleared),
        clearCount: Number(r.clearCount || 0),
        isPerfect: isPerfect,
        achievedAt: r.lastPlayedAt || r.scoreAchievedAt || null
      };

      stageRecordsMap[normKey] = entryRec;

      if (entryRec.bestScore > maxScore) maxScore = entryRec.bestScore;
      if (entryRec.bestCombo > maxCombo) maxCombo = entryRec.bestCombo;
      if (entryRec.cleared) clearedStagesCount += 1;

      if (steadyEligible && typeof speedVal === "number") {
        if (bestSteadyClearTimeSec === null || speedVal < bestSteadyClearTimeSec) {
          bestSteadyClearTimeSec = speedVal;
        }
      }

      if (isPerfect) {
        perfectClearCount += Math.max(1, Number(r.clearCount || 1));
        if (typeof speedVal === "number") {
          if (bestPerfectClearTimeSec === null || speedVal < bestPerfectClearTimeSec) {
            bestPerfectClearTimeSec = speedVal;
          }
        }
      }

      if (entryRec.achievedAt) {
        if (!latestRecordAt || toTimestamp(entryRec.achievedAt) > toTimestamp(latestRecordAt)) {
          latestRecordAt = entryRec.achievedAt;
        }
        const mKey = String(entryRec.achievedAt).slice(0, 7);
        if (mKey === curMonthKey && entryRec.bestScore > monthlyBestScore) {
          monthlyBestScore = entryRec.bestScore;
        }
      }
    });

    const curWeekKey = getCurrentWeekKey();
    const weeklyScore = stats.weekKey === curWeekKey ? Number(stats.weeklyScore || 0) : 0;
    const weeklyClears = stats.weekKey === curWeekKey ? Number(stats.weeklyClears || 0) : 0;
    const totalScore = Number(stats.totalScore || maxScore || 0);
    const effectiveMonthlyScore = Math.max(monthlyBestScore, weeklyScore);
    const unlockedTitles = Array.isArray(saveData && saveData.ownedTitles) && saveData.ownedTitles.length
      ? saveData.ownedTitles
      : ["novice_bubble"];

    const code = meta.transferCode || getMyTransferCode() || "";
    const pubId = meta.publicId || computePublicId(code);

    return {
      playerId: pubId,
      publicId: pubId,
      displayName: meta.displayName || getLocalNickname(saveData),
      equippedTitle: (saveData && saveData.equippedTitle) || "novice_bubble",
      ownedTitles: unlockedTitles,
      ownedTitlesCount: unlockedTitles.length,
      ownedCosmeticsCount: countUnlockedCosmetics(saveData && saveData.ownedCosmetics),
      coins: getLocalCoins(saveData),
      totalCoinsEarned: Number(stats.totalCoinsEarned || getLocalCoins(saveData) || 0),
      totalScore: totalScore,
      weeklyScore: weeklyScore,
      monthlyScore: effectiveMonthlyScore,
      maxScore: maxScore,
      maxCombo: maxCombo,
      bestSteadyClearTimeSec: bestSteadyClearTimeSec,
      perfectClearCount: perfectClearCount,
      bestPerfectClearTimeSec: bestPerfectClearTimeSec,
      clearedStagesCount: clearedStagesCount,
      weeklyClears: weeklyClears,
      streakDays: Number(stats.streakDays || 0),
      totalCorrect: Number(stats.totalCorrect || 0),
      updatedAt: (saveData && saveData.updatedAt) || latestRecordAt || null,
      achievedAt: meta.achievedAt || latestRecordAt || (saveData && saveData.updatedAt) || null,
      stageRecords: stageRecordsMap
    };
  }

  function mergePublicViewRows(playerViewRows = [], stageViewRows = []) {
    const byPubId = new Map();

    (playerViewRows || []).forEach((p) => {
      if (!p || !p.public_id) return;
      const pid = String(p.public_id).trim();
      const titles = Array.isArray(p.unlocked_titles) && p.unlocked_titles.length
        ? p.unlocked_titles
        : [p.equipped_title || "novice_bubble"];
      const skins = Array.isArray(p.unlocked_skins) ? p.unlocked_skins : [];
      const curWeekKey = getCurrentWeekKey();
      const weeklyScore = p.week_key === curWeekKey ? Number(p.weekly_score || 0) : 0;

      const incoming = {
        playerId: pid,
        publicId: pid,
        displayName: (p.nickname && String(p.nickname).trim()) || "冒險者",
        equippedTitle: p.equipped_title || "novice_bubble",
        ownedTitles: titles,
        ownedTitlesCount: titles.length,
        ownedCosmeticsCount: Math.max(1, skins.length),
        coins: Number(p.coins || 0),
        totalCoinsEarned: Number(p.total_coins_earned || p.coins || 0),
        totalScore: Number(p.total_score || 0),
        weeklyScore: weeklyScore,
        monthlyScore: weeklyScore,
        maxScore: 0,
        maxCombo: 0,
        bestSteadyClearTimeSec: null,
        perfectClearCount: 0,
        bestPerfectClearTimeSec: null,
        clearedStagesCount: 0,
        weeklyClears: 0,
        streakDays: Number(p.streak_days || 0),
        totalCorrect: 0,
        updatedAt: p.updated_at || null,
        achievedAt: p.updated_at || null,
        stageRecords: {}
      };

      const prev = byPubId.get(pid);
      if (!prev) {
        byPubId.set(pid, incoming);
      } else {
        const prevIsNewer = toTimestamp(prev.updatedAt) > toTimestamp(incoming.updatedAt);
        const newest = prevIsNewer ? prev : incoming;
        const oldest = prevIsNewer ? incoming : prev;
        byPubId.set(pid, {
          ...oldest,
          ...newest,
          displayName: newest.displayName || oldest.displayName,
          coins: newest.coins,
          totalScore: Math.max(Number(prev.totalScore || 0), Number(incoming.totalScore || 0)),
          weeklyScore: Math.max(Number(prev.weeklyScore || 0), Number(incoming.weeklyScore || 0)),
          monthlyScore: Math.max(Number(prev.monthlyScore || 0), Number(incoming.monthlyScore || 0)),
          totalCoinsEarned: Math.max(Number(prev.totalCoinsEarned || 0), Number(incoming.totalCoinsEarned || 0))
        });
      }
    });

    const curMonthKey = getCurrentMonthKey();

    (stageViewRows || []).forEach((r) => {
      if (!r || !r.public_id) return;
      const pid = String(r.public_id).trim();
      let entry = byPubId.get(pid);
      if (!entry) {
        entry = {
          playerId: pid,
          publicId: pid,
          displayName: "冒險者",
          equippedTitle: "novice_bubble",
          ownedTitles: ["novice_bubble"],
          ownedTitlesCount: 1,
          ownedCosmeticsCount: 1,
          coins: 0,
          totalCoinsEarned: 0,
          totalScore: 0,
          weeklyScore: 0,
          monthlyScore: 0,
          maxScore: 0,
          maxCombo: 0,
          bestSteadyClearTimeSec: null,
          perfectClearCount: 0,
          bestPerfectClearTimeSec: null,
          clearedStagesCount: 0,
          weeklyClears: 0,
          streakDays: 0,
          totalCorrect: 0,
          updatedAt: r.updated_at || r.score_achieved_at || null,
          achievedAt: r.updated_at || r.score_achieved_at || null,
          stageRecords: {}
        };
        byPubId.set(pid, entry);
      }

      const stageNum = Number(r.stage_id || 1);
      const normKey = `stage_${stageNum}`;
      const bestMistakes = typeof r.best_mistakes === "number" ? r.best_mistakes : null;
      const isCleared = Boolean(r.cleared);
      const isPerfect = Boolean(r.is_perfect) || (bestMistakes === 0 && isCleared);
      const steadyEligible = isCleared && (bestMistakes === null ? true : bestMistakes <= 1);
      const speedVal = typeof r.best_speed_sec === "number" ? Number(r.best_speed_sec) : null;
      const bestScore = Number(r.best_score || 0);
      const bestCombo = Number(r.best_combo || 0);
      const recTime = r.score_achieved_at || r.updated_at || null;

      entry.stageRecords[normKey] = {
        stageNumber: stageNum,
        bestScore: bestScore,
        bestCombo: bestCombo,
        bestClearTimeSec: steadyEligible ? speedVal : null,
        anyClearTimeSec: speedVal,
        bestMistakes: bestMistakes,
        cleared: isCleared,
        clearCount: Number(r.clear_count || 0),
        isPerfect: isPerfect,
        achievedAt: recTime
      };

      if (bestScore > entry.maxScore) entry.maxScore = bestScore;
      if (bestCombo > entry.maxCombo) entry.maxCombo = bestCombo;
      if (isCleared) entry.clearedStagesCount += 1;

      if (steadyEligible && typeof speedVal === "number") {
        if (entry.bestSteadyClearTimeSec === null || speedVal < entry.bestSteadyClearTimeSec) {
          entry.bestSteadyClearTimeSec = speedVal;
        }
      }

      if (isPerfect) {
        entry.perfectClearCount += Math.max(1, Number(r.clear_count || 1));
        if (typeof speedVal === "number") {
          if (entry.bestPerfectClearTimeSec === null || speedVal < entry.bestPerfectClearTimeSec) {
            entry.bestPerfectClearTimeSec = speedVal;
          }
        }
      }

      if (recTime) {
        const mKey = String(recTime).slice(0, 7);
        if (mKey === curMonthKey && bestScore > entry.monthlyScore) {
          entry.monthlyScore = bestScore;
        }
      }
    });

    return Array.from(byPubId.values());
  }

  function mergeLocalAndCloudEntries(localSave, cloudEntries = [], myCode = "") {
    const myPublicId = computePublicId(myCode);
    const meSummary = buildPlayerSummary(localSave, {
      publicId: myPublicId,
      transferCode: myCode
    });

    const map = new Map();

    (cloudEntries || []).forEach((item) => {
      const pid = String(item.publicId || item.playerId || "").trim();
      if (!pid) return;
      const cleanItem = { ...item };
      delete cleanItem.transferCode;
      map.set(pid, {
        ...cleanItem,
        publicId: pid,
        playerId: pid,
        isMe: Boolean(myPublicId && pid === myPublicId)
      });
    });

    const existingCloudMe = map.get(myPublicId);
    const localUpdatedTs = toTimestamp(meSummary.updatedAt);
    const cloudUpdatedTs = existingCloudMe ? toTimestamp(existingCloudMe.updatedAt) : 0;
    const localIsNewer = localUpdatedTs >= cloudUpdatedTs;

    if (existingCloudMe) {
      const mergedStages = { ...(existingCloudMe.stageRecords || {}) };
      Object.keys(meSummary.stageRecords || {}).forEach((k) => {
        const lStg = meSummary.stageRecords[k];
        const cStg = mergedStages[k];
        if (!cStg) {
          mergedStages[k] = lStg;
        } else {
          mergedStages[k] = {
            ...cStg,
            ...lStg,
            bestScore: Math.max(Number(cStg.bestScore || 0), Number(lStg.bestScore || 0)),
            bestCombo: Math.max(Number(cStg.bestCombo || 0), Number(lStg.bestCombo || 0)),
            clearCount: Math.max(Number(cStg.clearCount || 0), Number(lStg.clearCount || 0)),
            cleared: Boolean(cStg.cleared || lStg.cleared),
            isPerfect: Boolean(cStg.isPerfect || lStg.isPerfect)
          };
        }
      });

      const resolvedName = localIsNewer
        ? (meSummary.displayName || existingCloudMe.displayName)
        : (existingCloudMe.displayName || meSummary.displayName);

      const resolvedCoins = localIsNewer
        ? Number(meSummary.coins || 0)
        : Number(existingCloudMe.coins || meSummary.coins || 0);

      map.set(myPublicId, {
        ...existingCloudMe,
        ...meSummary,
        publicId: myPublicId,
        playerId: myPublicId,
        displayName: resolvedName,
        coins: resolvedCoins,
        totalScore: Math.max(Number(existingCloudMe.totalScore || 0), Number(meSummary.totalScore || 0)),
        weeklyScore: Math.max(Number(existingCloudMe.weeklyScore || 0), Number(meSummary.weeklyScore || 0)),
        monthlyScore: Math.max(Number(existingCloudMe.monthlyScore || 0), Number(meSummary.monthlyScore || 0)),
        maxScore: Math.max(Number(existingCloudMe.maxScore || 0), Number(meSummary.maxScore || 0)),
        maxCombo: Math.max(Number(existingCloudMe.maxCombo || 0), Number(meSummary.maxCombo || 0)),
        totalCoinsEarned: Math.max(Number(existingCloudMe.totalCoinsEarned || 0), Number(meSummary.totalCoinsEarned || 0)),
        stageRecords: mergedStages,
        isMe: true
      });
    } else {
      map.set(myPublicId, {
        ...meSummary,
        publicId: myPublicId,
        playerId: myPublicId,
        isMe: true
      });
    }

    return {
      entries: Array.from(map.values()),
      me: map.get(myPublicId)
    };
  }

  async function loadPublicLeaderboardEntries() {
    try {
      const [pRes, sRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/public_leaderboard_view?select=*`, { headers: getHeaders() }),
        fetch(`${SUPABASE_URL}/rest/v1/public_stage_records_view?select=*`, { headers: getHeaders() })
      ]);

      if (!pRes.ok && !sRes.ok) {
        if (window.SLIME_CLOUD_SYNC && typeof window.SLIME_CLOUD_SYNC.fetchLeaderboardFromSupabase === "function") {
          const fallbackData = await window.SLIME_CLOUD_SYNC.fetchLeaderboardFromSupabase();
          return mergePublicViewRows(
            (fallbackData.players || []).map((p) => ({ ...p, public_id: computePublicId(p.transfer_code) })),
            (fallbackData.stageRecords || []).map((r) => ({ ...r, public_id: computePublicId(r.transfer_code) }))
          );
        }
        return [];
      }

      const players = pRes.ok ? await pRes.json() : [];
      const stages = sRes.ok ? await sRes.json() : [];
      return mergePublicViewRows(
        Array.isArray(players) ? players : [],
        Array.isArray(stages) ? stages : []
      );
    } catch (e) {
      return [];
    }
  }

  function getEntryValueAndTime(entry, boardKey, stageKey = null) {
    const stg = stageKey && entry.stageRecords && entry.stageRecords[stageKey]
      ? entry.stageRecords[stageKey]
      : null;
    const recTime = (stg && stg.achievedAt) || entry.achievedAt || null;

    if (boardKey === "total_score") {
      return { valid: true, value: Number(entry.totalScore || 0), achievedAt: recTime };
    }
    if (boardKey === "weekly_score") {
      return { valid: true, value: Number(entry.weeklyScore || 0), achievedAt: recTime };
    }
    if (boardKey === "monthly_score") {
      const val = Math.max(Number(entry.monthlyScore || 0), stg ? Number(stg.bestScore || 0) : 0);
      return { valid: true, value: val, achievedAt: recTime };
    }
    if (boardKey === "combo") {
      const val = stg ? Number(stg.bestCombo || 0) : Number(entry.maxCombo || 0);
      return { valid: true, value: val, achievedAt: recTime };
    }
    if (boardKey === "score") {
      const val = stg ? Number(stg.bestScore || 0) : Number(entry.maxScore || 0);
      return { valid: true, value: val, achievedAt: recTime };
    }
    if (boardKey === "speed") {
      const sec = stg ? stg.bestClearTimeSec : entry.bestSteadyClearTimeSec;
      return { valid: typeof sec === "number" && !Number.isNaN(sec), value: sec, achievedAt: recTime };
    }
    if (boardKey === "perfect") {
      const count = stg
        ? (stg.isPerfect ? Math.max(1, Number(stg.clearCount || 1)) : 0)
        : Number(entry.perfectClearCount || 0);
      return { valid: true, value: count, achievedAt: recTime };
    }
    if (boardKey === "perfect_speed") {
      const sec = stg
        ? (stg.isPerfect ? stg.anyClearTimeSec : null)
        : entry.bestPerfectClearTimeSec;
      return { valid: typeof sec === "number" && !Number.isNaN(sec), value: sec, achievedAt: recTime };
    }
    if (boardKey === "coins_earned") {
      return { valid: true, value: Number(entry.totalCoinsEarned || 0), achievedAt: recTime };
    }
    if (boardKey === "weekly_play") {
      const val = Math.max(Number(entry.weeklyClears || 0), Number(entry.streakDays || 0));
      return { valid: true, value: val, achievedAt: recTime };
    }
    if (boardKey === "correct_count") {
      return { valid: true, value: Number(entry.totalCorrect || 0), achievedAt: recTime };
    }
    if (boardKey === "titles") {
      return { valid: true, value: Number(entry.ownedTitlesCount || 1), achievedAt: recTime };
    }
    if (boardKey === "collection") {
      const total = Number(entry.ownedCosmeticsCount || 0) + Number(entry.ownedTitlesCount || 0);
      return { valid: true, value: total, achievedAt: recTime };
    }

    return { valid: true, value: 0, achievedAt: recTime };
  }

  function sortLeaderboardEntries(entries = [], boardKey = "total_score", stageKey = null) {
    const isSpeedBoard = boardKey === "speed" || boardKey === "perfect_speed";
    const filtered = entries.filter((e) => {
      const info = getEntryValueAndTime(e, boardKey, stageKey);
      return isSpeedBoard ? info.valid : true;
    });

    filtered.sort((a, b) => {
      const infoA = getEntryValueAndTime(a, boardKey, stageKey);
      const infoB = getEntryValueAndTime(b, boardKey, stageKey);

      if (isSpeedBoard) {
        if (infoA.value !== infoB.value) return infoA.value - infoB.value;
      } else {
        if (infoB.value !== infoA.value) return infoB.value - infoA.value;
      }

      const timeA = toTimestamp(infoA.achievedAt) || Number.MAX_SAFE_INTEGER;
      const timeB = toTimestamp(infoB.achievedAt) || Number.MAX_SAFE_INTEGER;
      if (timeA !== timeB) return timeA - timeB;

      return String(a.displayName || "").localeCompare(String(b.displayName || ""), "zh-Hant");
    });

    return filtered.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  }

  window.SLIME_LEADERBOARD = {
    UNIFIED_SAVE_KEY,
    TRANSFER_CODE_KEY,
    getCurrentWeekKey,
    getCurrentMonthKey,
    computePublicId,
    getMyTransferCode,
    loadLocalSave,
    buildPlayerSummary,
    mergePublicViewRows,
    mergeLocalAndCloudEntries,
    loadPublicLeaderboardEntries,
    sortLeaderboardEntries
  };
})();
