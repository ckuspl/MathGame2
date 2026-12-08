// js/leaderboard.js - 榜單資料彙整、排序（含同分/同秒先到先贏）與 Supabase 雲端串接模組
(function () {
  const UNIFIED_SAVE_KEY = "SLIME_GAME_SAVE_V1";
  const TRANSFER_CODE_KEY = "SLIME_TRANSFER_CODE";
  const HUB_KEY = "slime_math_hub_v2";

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
    if (!val) return Number.MAX_SAFE_INTEGER;
    const t = Date.parse(val);
    return Number.isNaN(t) ? Number.MAX_SAFE_INTEGER : t;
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
      transferCode: "",
      coins: 0,
      ownedCosmetics: { body: ["slime_classic"] },
      equipped: { body: "slime_classic" },
      ownedTitles: ["novice_bubble"],
      equippedTitle: "novice_bubble",
      stageRecords: {},
      playerStats: {}
    };
  }

  function getLocalNickname(saveData) {
    if (saveData && saveData.nickname) return saveData.nickname;
    try {
      const rawHub = localStorage.getItem(HUB_KEY);
      if (rawHub) {
        const parsed = JSON.parse(rawHub);
        if (parsed && parsed.nickname) return parsed.nickname;
      }
    } catch (e) {}
    return "冒險者";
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
        if (!latestRecordAt || toTimestamp(entryRec.achievedAt) < toTimestamp(latestRecordAt)) {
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

    return {
      playerId: meta.playerId || (saveData && saveData.transferCode) || "local_player",
      transferCode: (saveData && saveData.transferCode) || meta.transferCode || "",
      displayName: meta.displayName || getLocalNickname(saveData),
      seatNo: meta.seatNo || "",
      equippedTitle: (saveData && saveData.equippedTitle) || "novice_bubble",
      ownedTitles: unlockedTitles,
      ownedTitlesCount: unlockedTitles.length,
      ownedCosmeticsCount: countUnlockedCosmetics(saveData && saveData.ownedCosmetics),
      coins: Number((saveData && saveData.coins) || 0),
      totalCoinsEarned: Number(stats.totalCoinsEarned || (saveData && saveData.coins) || 0),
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
      achievedAt: meta.achievedAt || latestRecordAt || (saveData && saveData.updatedAt) || null,
      stageRecords: stageRecordsMap
    };
  }

  function mergeCloudRowsToEntries(playersRows = [], stageRecordsRows = []) {
    const byCode = new Map();

    (playersRows || []).forEach((p) => {
      if (!p || !p.transfer_code) return;
      const code = String(p.transfer_code).trim().toUpperCase();
      const titles = Array.isArray(p.unlocked_titles) && p.unlocked_titles.length
        ? p.unlocked_titles
        : [p.equipped_title || "novice_bubble"];
      const skins = Array.isArray(p.unlocked_skins) ? p.unlocked_skins : [];
      const curWeekKey = getCurrentWeekKey();
      const weeklyScore = p.week_key === curWeekKey ? Number(p.weekly_score || 0) : 0;

      byCode.set(code, {
        playerId: code,
        transferCode: code,
        displayName: p.nickname || code,
        seatNo: "",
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
        achievedAt: p.updated_at || p.created_at || null,
        stageRecords: {}
      });
    });

    const curMonthKey = getCurrentMonthKey();

    (stageRecordsRows || []).forEach((r) => {
      if (!r || !r.transfer_code) return;
      const code = String(r.transfer_code).trim().toUpperCase();
      let entry = byCode.get(code);
      if (!entry) {
        entry = {
          playerId: code,
          transferCode: code,
          displayName: code,
          seatNo: "",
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
          achievedAt: r.updated_at || r.score_achieved_at || null,
          stageRecords: {}
        };
        byCode.set(code, entry);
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

    return Array.from(byCode.values());
  }

  async function loadCloudLeaderboardEntries() {
    if (!window.SLIME_CLOUD_SYNC || typeof window.SLIME_CLOUD_SYNC.fetchLeaderboardFromSupabase !== "function") {
      return [];
    }
    const data = await window.SLIME_CLOUD_SYNC.fetchLeaderboardFromSupabase();
    return mergeCloudRowsToEntries(data.players || [], data.stageRecords || []);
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

      const timeA = toTimestamp(infoA.achievedAt);
      const timeB = toTimestamp(infoB.achievedAt);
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
    loadLocalSave,
    buildPlayerSummary,
    mergeCloudRowsToEntries,
    loadCloudLeaderboardEntries,
    sortLeaderboardEntries
  };
})();
