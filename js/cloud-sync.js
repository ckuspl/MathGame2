// cloud-sync.js - 統一存檔（SLIME_GAME_SAVE_V1）與 Supabase（players / stage_records）同步模組
(function () {
  const SUPABASE_URL = "https://sgzfaajsmwiximctqrlp.supabase.co";
  const SUPABASE_KEY = "sb_publishable_alp7dDot1atAi8ApEt6c5w_nSFNN5hw";

  const UNIFIED_SAVE_KEY = "SLIME_GAME_SAVE_V1";
  const TRANSFER_CODE_KEY = "SLIME_TRANSFER_CODE";
  const HUB_KEY = "slime_math_hub_v2";

  const GENESIS_TITLE = {
    id: "genesis_pioneer",
    name: "創世先鋒",
    unlockType: "limited",
    deadlineIso: "2027-01-31T23:59:59+08:00",
    requirementText: "開服期間限定（2027/01/31 前建立角色自動獲得）"
  };

  const LEGACY_BODY_MAP = {
    aqua: "slime_classic",
    mint: "slime_mint",
    berry: "slime_nebula",
    slime_grape: "slime_nebula",
    purple: "slime_nebula"
  };

  function ensureGenesisTitleInCatalog() {
    window.GAME_CATALOG = window.GAME_CATALOG || {};
    window.GAME_CATALOG.titles = window.GAME_CATALOG.titles || {};
    if (!window.GAME_CATALOG.titles.genesis_pioneer) {
      window.GAME_CATALOG.titles.genesis_pioneer = { ...GENESIS_TITLE };
    }
    if (!window.GAME_CATALOG.titles.novice_bubble) {
      window.GAME_CATALOG.titles.novice_bubble = {
        id: "novice_bubble",
        name: "泡泡初心者",
        unlockType: "starter",
        requirementText: "初始稱號"
      };
    }
  }

  function isWithinGenesisPeriod(now = new Date()) {
    const deadline = new Date(GENESIS_TITLE.deadlineIso);
    return now.getTime() <= deadline.getTime();
  }

  function normalizeBodyId(raw) {
    ensureGenesisTitleInCatalog();
    if (!raw) return "slime_classic";
    const s = String(raw).trim();
    const mapped = LEGACY_BODY_MAP[s] || s;
    const bodyCatalog = window.GAME_CATALOG && window.GAME_CATALOG.cosmetics && window.GAME_CATALOG.cosmetics.body;
    if (bodyCatalog && !bodyCatalog[mapped]) {
      return "slime_classic";
    }
    return mapped;
  }

  function getHeaders() {
    return {
      "Content-Type": "application/json",
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Prefer": "return=representation"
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
    return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}`;
  }

  function compareMonthKey(a, b) {
    if (!a && !b) return 0;
    if (!a) return -1;
    if (!b) return 1;
    return String(a).localeCompare(String(b));
  }

  function getTransferCode() {
    try {
      const direct = localStorage.getItem(TRANSFER_CODE_KEY);
      if (direct && direct.trim()) return direct.trim().toUpperCase();

      const rawSave = localStorage.getItem(UNIFIED_SAVE_KEY);
      if (rawSave) {
        const parsed = JSON.parse(rawSave);
        if (parsed && parsed.transferCode) return String(parsed.transferCode).trim().toUpperCase();
      }
    } catch (e) {}
    return "";
  }

  function setTransferCode(code) {
    const clean = String(code || "").trim().toUpperCase();
    try {
      if (clean) {
        localStorage.setItem(TRANSFER_CODE_KEY, clean);
      } else {
        localStorage.removeItem(TRANSFER_CODE_KEY);
      }
      const rawSave = localStorage.getItem(UNIFIED_SAVE_KEY);
      if (rawSave) {
        const parsed = JSON.parse(rawSave);
        parsed.transferCode = clean;
        localStorage.setItem(UNIFIED_SAVE_KEY, JSON.stringify(parsed));
      }
    } catch (e) {}
    return clean;
  }

  function sanitizeBodyList(rawList, fallbackBodyId = "") {
    const bodyCatalog = window.GAME_CATALOG && window.GAME_CATALOG.cosmetics && window.GAME_CATALOG.cosmetics.body;
    const out = [];
    if (Array.isArray(rawList)) {
      rawList.forEach((item) => {
        if (!item || item === "none") return;
        const mapped = LEGACY_BODY_MAP[item] || String(item).trim();
        if ((!bodyCatalog || bodyCatalog[mapped]) && !out.includes(mapped)) {
          out.push(mapped);
        }
      });
    }
    if (out.length === 0 && fallbackBodyId) {
      out.push(normalizeBodyId(fallbackBodyId));
    }
    return out;
  }

  function sanitizeTitlesList(rawTitles) {
    const out = ["novice_bubble"];
    if (Array.isArray(rawTitles)) {
      rawTitles.forEach((t) => {
        if (typeof t === "string" && t.trim() && !out.includes(t.trim())) {
          out.push(t.trim());
        }
      });
    }
    return out;
  }

  function loadUnifiedSave() {
    ensureGenesisTitleInCatalog();
    const fallback = {
      transferCode: getTransferCode(),
      nickname: "",
      skinId: "slime_classic",
      lastRenameMonth: "",
      coins: 0,
      ownedCosmetics: { body: [] },
      equipped: { body: "slime_classic" },
      ownedTitles: ["novice_bubble"],
      equippedTitle: "novice_bubble",
      redeemedCodes: [],
      stageRecords: {},
      playerStats: {
        totalScore: 0,
        totalCorrect: 0,
        totalMistakes: 0,
        totalCoinsEarned: 0,
        recordBonusCoinsEarned: 0,
        weeklyScore: 0,
        weeklyCoinsEarned: 0,
        weeklyClears: 0,
        weekKey: getCurrentWeekKey(),
        streakDays: 0,
        lastActiveDate: null
      },
      quadraticBubble: { bestStage: 0, clearedStages: [] },
      pendingCloudSync: false,
      updatedAt: null
    };

    try {
      const raw = localStorage.getItem(UNIFIED_SAVE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const activeBody = normalizeBodyId(
        (parsed.equipped && parsed.equipped.body) || parsed.skinId || "slime_classic"
      );
      const cleanBodyList = sanitizeBodyList(
        parsed.ownedCosmetics && parsed.ownedCosmetics.body,
        activeBody
      );
      const cleanTitles = sanitizeTitlesList(parsed.ownedTitles);
      const equippedTitle = parsed.equippedTitle && cleanTitles.includes(parsed.equippedTitle)
        ? parsed.equippedTitle
        : (cleanTitles.includes("genesis_pioneer") ? "genesis_pioneer" : "novice_bubble");

      return {
        ...fallback,
        ...parsed,
        transferCode: parsed.transferCode || fallback.transferCode,
        skinId: activeBody,
        lastRenameMonth: parsed.lastRenameMonth || "",
        ownedCosmetics: {
          ...fallback.ownedCosmetics,
          ...(parsed.ownedCosmetics || {}),
          body: cleanBodyList
        },
        equipped: {
          ...fallback.equipped,
          ...(parsed.equipped || {}),
          body: activeBody
        },
        ownedTitles: cleanTitles,
        equippedTitle,
        stageRecords: { ...(parsed.stageRecords || {}) },
        playerStats: { ...fallback.playerStats, ...(parsed.playerStats || {}) },
        quadraticBubble: { ...fallback.quadraticBubble, ...(parsed.quadraticBubble || {}) }
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveUnifiedSave(saveData, markPendingCloud = true, replaceBodyList = false) {
    ensureGenesisTitleInCatalog();
    const prev = loadUnifiedSave();
    const mergedMonth = compareMonthKey(prev.lastRenameMonth, saveData && saveData.lastRenameMonth) >= 0
      ? (prev.lastRenameMonth || "")
      : ((saveData && saveData.lastRenameMonth) || "");

    const activeBody = normalizeBodyId(
      (saveData && saveData.equipped && saveData.equipped.body) ||
      (saveData && saveData.skinId) ||
      (prev.equipped && prev.equipped.body) ||
      "slime_classic"
    );

    const incomingBodyList = saveData && saveData.ownedCosmetics && Array.isArray(saveData.ownedCosmetics.body)
      ? saveData.ownedCosmetics.body
      : [];

    const mergedBodyList = replaceBodyList
      ? sanitizeBodyList(incomingBodyList, activeBody)
      : sanitizeBodyList(
          [
            ...((prev.ownedCosmetics && prev.ownedCosmetics.body) || []),
            ...incomingBodyList
          ],
          activeBody
        );

    const mergedTitles = sanitizeTitlesList([
      ...(prev.ownedTitles || []),
      ...((saveData && saveData.ownedTitles) || [])
    ]);

    const equippedTitle = (saveData && saveData.equippedTitle) || prev.equippedTitle || "novice_bubble";
    if (equippedTitle && !mergedTitles.includes(equippedTitle)) {
      mergedTitles.push(equippedTitle);
    }

    const normalized = {
      ...prev,
      ...saveData,
      skinId: activeBody,
      ownedCosmetics: {
        ...(prev.ownedCosmetics || {}),
        ...((saveData && saveData.ownedCosmetics) || {}),
        body: mergedBodyList
      },
      equipped: {
        ...(prev.equipped || {}),
        ...((saveData && saveData.equipped) || {}),
        body: activeBody
      },
      ownedTitles: mergedTitles,
      equippedTitle,
      lastRenameMonth: mergedMonth,
      transferCode: (saveData && saveData.transferCode) || prev.transferCode || getTransferCode(),
      pendingCloudSync: Boolean(markPendingCloud),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(UNIFIED_SAVE_KEY, JSON.stringify(normalized));
      if (normalized.transferCode) {
        localStorage.setItem(TRANSFER_CODE_KEY, normalized.transferCode);
      }
      const rawHub = localStorage.getItem(HUB_KEY);
      if (rawHub) {
        const hub = JSON.parse(rawHub);
        if (normalized.nickname) hub.nickname = normalized.nickname;
        if (typeof normalized.coins === "number") hub.coins = normalized.coins;
        hub.skinId = activeBody;
        hub.equippedSkin = activeBody;
        hub.unlockedSkins = [...mergedBodyList];
        hub.ownedTitles = [...mergedTitles];
        hub.equippedTitleId = equippedTitle;
        if (mergedMonth) hub.lastRenameMonth = mergedMonth;
        hub.updatedAt = normalized.updatedAt;
        localStorage.setItem(HUB_KEY, JSON.stringify(hub));
      }
    } catch (e) {}
    return normalized;
  }

  function getNickname(saveData) {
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

  function flattenUnlockedSkins(ownedCosmetics = {}, activeBody = "") {
    const list = sanitizeBodyList(ownedCosmetics && ownedCosmetics.body, activeBody);
    Object.entries(ownedCosmetics || {}).forEach(([slot, arr]) => {
      if (slot === "body" || !Array.isArray(arr)) return;
      arr.forEach((item) => {
        if (item && item !== "none" && !list.includes(item)) list.push(item);
      });
    });
    return list;
  }

  function buildPlayerRowPayload(saveData) {
    const code = (saveData.transferCode || getTransferCode() || "").trim().toUpperCase();
    const stats = saveData.playerStats || {};
    const equipped = saveData.equipped || {};
    const activeBody = normalizeBodyId(equipped.body || saveData.bodyId || saveData.skinId || "slime_classic");
    const unlockedSkins = flattenUnlockedSkins(saveData.ownedCosmetics, activeBody);
    const unlockedTitles = sanitizeTitlesList(saveData.ownedTitles);

    return {
      transfer_code: code,
      nickname: getNickname(saveData),
      equipped_skin: activeBody,
      unlocked_skins: unlockedSkins,
      equipped_title: saveData.equippedTitle || "novice_bubble",
      unlocked_titles: unlockedTitles,
      total_score: Number(stats.totalScore || 0),
      weekly_score: Number(stats.weeklyScore || 0),
      week_key: stats.weekKey || getCurrentWeekKey(),
      coins: Number(saveData.coins || 0),
      total_coins_earned: Number(stats.totalCoinsEarned || 0),
      best_stage: Number((saveData.quadraticBubble && saveData.quadraticBubble.bestStage) || 0),
      streak_days: Number(stats.streakDays || 0),
      last_rename_month: saveData.lastRenameMonth || null,
      updated_at: new Date().toISOString()
    };
  }

  function buildStageRecordRows(saveData, gameId = "game1") {
    const code = (saveData.transferCode || getTransferCode() || "").trim().toUpperCase();
    if (!code) return [];

    const rows = [];
    const records = saveData.stageRecords || {};
    Object.keys(records).forEach((key) => {
      const rec = records[key];
      if (!rec) return;

      const stageNum = typeof rec.stageNumber === "number"
        ? rec.stageNumber
        : Number(String(key).replace(/\D+/g, "")) || 1;

      const bestMistakes = typeof rec.bestMistakes === "number" ? rec.bestMistakes : null;
      const isPerfect = bestMistakes === 0;

      rows.push({
        transfer_code: code,
        game_id: rec.gameId || gameId,
        stage_id: stageNum,
        best_score: Number(rec.bestScore || 0),
        score_achieved_at: rec.lastPlayedAt || new Date().toISOString(),
        best_speed_sec: typeof rec.bestClearTimeSec === "number"
          ? rec.bestClearTimeSec
          : (typeof rec.anyClearTimeSec === "number" ? rec.anyClearTimeSec : null),
        best_combo: Number(rec.bestCombo || 0),
        is_perfect: isPerfect,
        cleared: Boolean(rec.cleared),
        clear_count: Number(rec.clearCount || 0),
        best_mistakes: bestMistakes,
        last_mistakes: Number(rec.lastMistakes ?? bestMistakes ?? 0),
        coins_earned: Number(rec.totalCoinsEarned || 0),
        updated_at: new Date().toISOString()
      });
    });

    return rows;
  }

  async function syncPlayerToSupabase(inputObj = {}) {
    ensureGenesisTitleInCatalog();
    const current = loadUnifiedSave();
    const mergedMonth = compareMonthKey(current.lastRenameMonth, inputObj.lastRenameMonth) >= 0
      ? (current.lastRenameMonth || "")
      : (inputObj.lastRenameMonth || "");

    const bodyId = normalizeBodyId(
      inputObj.bodyId || inputObj.skinId || (current.equipped && current.equipped.body) || current.skinId || "slime_classic"
    );
    const mergedBodyList = sanitizeBodyList(
      current.ownedCosmetics && current.ownedCosmetics.body,
      bodyId
    );
    const mergedTitles = sanitizeTitlesList([
      ...(current.ownedTitles || []),
      ...(inputObj.ownedTitles || [])
    ]);
    const equippedTitle = inputObj.equippedTitle || current.equippedTitle || "novice_bubble";

    const merged = {
      ...current,
      transferCode: (inputObj.transferCode || current.transferCode || getTransferCode() || "").trim().toUpperCase(),
      nickname: (inputObj.nickname || current.nickname || getNickname(current)).trim(),
      skinId: bodyId,
      ownedCosmetics: {
        ...(current.ownedCosmetics || {}),
        body: mergedBodyList
      },
      equipped: {
        ...(current.equipped || {}),
        body: bodyId
      },
      ownedTitles: mergedTitles,
      equippedTitle,
      coins: typeof inputObj.coins === "number" ? Number(inputObj.coins) : Number(current.coins || 0),
      lastRenameMonth: mergedMonth,
      playerStats: {
        ...(current.playerStats || {}),
        totalScore: Math.max(
          Number((current.playerStats && current.playerStats.totalScore) || 0),
          Number(inputObj.score || 0)
        )
      },
      quadraticBubble: {
        ...(current.quadraticBubble || {}),
        bestStage: Math.max(
          Number((current.quadraticBubble && current.quadraticBubble.bestStage) || 0),
          Number(inputObj.bestStage || 0)
        )
      }
    };

    if (!merged.transferCode) {
      return { ok: false, reason: "NO_TRANSFER_CODE", message: "尚未設定引繼碼" };
    }

    const playerPayload = buildPlayerRowPayload(merged);
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/players?on_conflict=transfer_code`,
      {
        method: "POST",
        headers: {
          ...getHeaders(),
          "Prefer": "resolution=merge-duplicates,return=representation"
        },
        body: JSON.stringify(playerPayload)
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "寫入 players 失敗");
    }

    saveUnifiedSave(merged, false, true);
    return { ok: true, transferCode: merged.transferCode };
  }

  async function syncToSupabase(saveDataInput, gameId = "game1") {
    const saveData = loadUnifiedSave();
    const merged = saveDataInput ? { ...saveData, ...saveDataInput } : saveData;
    const code = (merged.transferCode || getTransferCode() || "").trim().toUpperCase();

    if (!code) {
      return { ok: false, reason: "NO_TRANSFER_CODE", message: "尚未設定引繼碼，先存於本機" };
    }

    try {
      const playerPayload = buildPlayerRowPayload({ ...merged, transferCode: code });
      const pRes = await fetch(
        `${SUPABASE_URL}/rest/v1/players?on_conflict=transfer_code`,
        {
          method: "POST",
          headers: {
            ...getHeaders(),
            "Prefer": "resolution=merge-duplicates,return=representation"
          },
          body: JSON.stringify(playerPayload)
        }
      );

      if (!pRes.ok) {
        const errText = await pRes.text();
        return { ok: false, reason: "PLAYERS_SYNC_FAILED", message: errText };
      }

      const stageRows = buildStageRecordRows({ ...merged, transferCode: code }, gameId);
      if (stageRows.length > 0) {
        const sRes = await fetch(
          `${SUPABASE_URL}/rest/v1/stage_records?on_conflict=transfer_code,game_id,stage_id`,
          {
            method: "POST",
            headers: {
              ...getHeaders(),
              "Prefer": "resolution=merge-duplicates,return=representation"
            },
            body: JSON.stringify(stageRows)
          }
        );

        if (!sRes.ok) {
          const errText = await sRes.text();
          return { ok: false, reason: "STAGE_RECORDS_SYNC_FAILED", message: errText };
        }
      }

      saveUnifiedSave({ ...merged, transferCode: code }, false, false);
      return { ok: true, transferCode: code };
    } catch (e) {
      return { ok: false, reason: "NETWORK_ERROR", message: e.message || String(e) };
    }
  }

  async function fetchPlayerFromSupabase(transferCode) {
    ensureGenesisTitleInCatalog();
    const code = String(transferCode || getTransferCode() || "").trim().toUpperCase();
    if (!code) return null;

    try {
      const url = `${SUPABASE_URL}/rest/v1/players?transfer_code=eq.${encodeURIComponent(code)}&select=*`;
      const res = await fetch(url, { headers: getHeaders() });
      if (!res.ok) return null;
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length === 0) return null;
      const row = rows[0];

      const localSave = loadUnifiedSave();
      const mergedMonth = compareMonthKey(localSave.lastRenameMonth, row.last_rename_month) >= 0
        ? (localSave.lastRenameMonth || "")
        : (row.last_rename_month || "");

      const cloudBodyId = normalizeBodyId(row.equipped_skin || "slime_classic");
      const mergedBodyList = sanitizeBodyList(
        Array.isArray(row.unlocked_skins) && row.unlocked_skins.length > 0
          ? row.unlocked_skins
          : ((localSave.ownedCosmetics && localSave.ownedCosmetics.body) || []),
        cloudBodyId
      );
      const mergedTitles = sanitizeTitlesList([
        ...(localSave.ownedTitles || []),
        ...(Array.isArray(row.unlocked_titles) ? row.unlocked_titles : [])
      ]);
      const equippedTitle = row.equipped_title || localSave.equippedTitle || "novice_bubble";
      if (equippedTitle && !mergedTitles.includes(equippedTitle)) {
        mergedTitles.push(equippedTitle);
      }

      saveUnifiedSave({
        ...localSave,
        transferCode: code,
        nickname: row.nickname || localSave.nickname || "冒險者",
        skinId: cloudBodyId,
        coins: typeof row.coins === "number" ? Number(row.coins) : Number(localSave.coins || 0),
        ownedCosmetics: { ...(localSave.ownedCosmetics || {}), body: mergedBodyList },
        equipped: { ...(localSave.equipped || {}), body: cloudBodyId },
        ownedTitles: mergedTitles,
        equippedTitle,
        lastRenameMonth: mergedMonth
      }, false, true);

      return {
        ...row,
        equipped_skin: cloudBodyId,
        owned_titles: mergedTitles,
        equipped_title: equippedTitle,
        last_rename_month: mergedMonth || row.last_rename_month || ""
      };
    } catch (e) {
      return null;
    }
  }

  async function fetchLeaderboardFromSupabase() {
    try {
      const [pRes, sRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/players?select=*`, { headers: getHeaders() }),
        fetch(`${SUPABASE_URL}/rest/v1/stage_records?select=*`, { headers: getHeaders() })
      ]);

      const players = pRes.ok ? await pRes.json() : [];
      const stageRecords = sRes.ok ? await sRes.json() : [];

      return {
        players: Array.isArray(players) ? players : [],
        stageRecords: Array.isArray(stageRecords) ? stageRecords : []
      };
    } catch (e) {
      return { players: [], stageRecords: [] };
    }
  }

  window.SLIME_CLOUD_SYNC = {
    SUPABASE_URL,
    SUPABASE_KEY,
    UNIFIED_SAVE_KEY,
    TRANSFER_CODE_KEY,
    GENESIS_TITLE,
    ensureGenesisTitleInCatalog,
    isWithinGenesisPeriod,
    getCurrentWeekKey,
    getCurrentMonthKey,
    compareMonthKey,
    normalizeBodyId,
    getTransferCode,
    setTransferCode,
    loadUnifiedSave,
    saveUnifiedSave,
    buildPlayerRowPayload,
    buildStageRecordRows,
    syncPlayerToSupabase,
    syncToSupabase,
    fetchPlayerFromSupabase,
    fetchLeaderboardFromSupabase
  };
})();
