// catalog.js - 造型、飾品、稱號、預留欄位與課堂兌換碼總目錄（保留原始 5 款 ID，避免雲端／已購裝備消失）

window.GAME_CATALOG = {
  cosmetics: {
    body: {
      slime_classic: {
        id: "slime_classic",
        name: "經典史萊姆",
        slot: "body",
        source: "starter",
        price: 0,
        params: {
          shape: "round",
          primaryColor: "#38bdf8",
          secondaryColor: "#0284c7",
          highlightColor: "#e0f2fe"
        }
      },
      slime_berry: {
        id: "slime_berry",
        name: "莓果史萊姆",
        slot: "body",
        source: "shop",
        price: 50,
        params: {
          shape: "round",
          primaryColor: "#fb7185",
          secondaryColor: "#e11d48",
          highlightColor: "#ffe4e6"
        }
      },
      slime_mint: {
        id: "slime_mint",
        name: "薄荷史萊姆",
        slot: "body",
        source: "shop",
        price: 50,
        params: {
          shape: "round",
          primaryColor: "#34d399",
          secondaryColor: "#059669",
          highlightColor: "#d1fae5"
        }
      },
      slime_lemon: {
        id: "slime_lemon",
        name: "檸檬蜜糖",
        slot: "body",
        source: "shop",
        price: 60,
        params: {
          shape: "round",
          primaryColor: "#facc15",
          secondaryColor: "#ca8a04",
          highlightColor: "#fef9c3"
        }
      },
      slime_nebula: {
        id: "slime_nebula",
        name: "星雲紫晶",
        slot: "body",
        source: "shop",
        price: 80,
        params: {
          shape: "round",
          primaryColor: "#c084fc",
          secondaryColor: "#7e22ce",
          highlightColor: "#f3e8ff"
        }
      },
      slime_caramel: {
        id: "slime_caramel",
        name: "焦糖布丁",
        slot: "body",
        source: "shop",
        price: 70,
        params: {
          shape: "round",
          primaryColor: "#fb923c",
          secondaryColor: "#c2410c",
          highlightColor: "#ffedd5"
        }
      }
    },

    wings: {
      none: {
        id: "none",
        name: "空白（無翅膀）",
        slot: "wings",
        source: "starter",
        price: 0,
        params: null
      },
      angel_wings_sky: {
        id: "angel_wings_sky",
        name: "聖光天使翼",
        slot: "wings",
        source: "shop",
        price: 160,
        params: {
          style: "arcane_wing",
          primaryColor: "#0284c7",
          secondaryColor: "#1e3a8a",
          accentColor: "#bae6fd",
          glowColor: "#38bdf8",
          scale: 1.05,
          flapSpeedSec: 2.4
        }
      },
      solar_wings_gold: {
        id: "solar_wings_gold",
        name: "烈焰鳳凰翼",
        slot: "wings",
        source: "shop",
        price: 200,
        params: {
          style: "arcane_wing",
          primaryColor: "#b45309",
          secondaryColor: "#78350f",
          accentColor: "#fde047",
          glowColor: "#fbbf24",
          scale: 1.08,
          flapSpeedSec: 2.0
        }
      },
      demon_wings_black: {
        id: "demon_wings_black",
        name: "深淵魔翼",
        slot: "wings",
        source: "shop",
        price: 120,
        params: {
          style: "arcane_wing",
          primaryColor: "#312e81",
          secondaryColor: "#1e1b4b",
          accentColor: "#c084fc",
          glowColor: "#818cf8",
          scale: 1,
          flapSpeedSec: 2.2
        }
      },
      fairy_wings_emerald: {
        id: "fairy_wings_emerald",
        name: "霜晶冰翼",
        slot: "wings",
        source: "shop",
        price: 140,
        params: {
          style: "arcane_wing",
          primaryColor: "#0284c7",
          secondaryColor: "#0c4a6e",
          accentColor: "#bae6fd",
          glowColor: "#22d3ee",
          scale: 1.02,
          flapSpeedSec: 2.1
        }
      },
      demon_wings_crimson: {
        id: "demon_wings_crimson",
        name: "賽博機械翼",
        slot: "wings",
        source: "shop",
        price: 150,
        params: {
          style: "arcane_wing",
          primaryColor: "#475569",
          secondaryColor: "#1e293b",
          accentColor: "#38bdf8",
          glowColor: "#22d3ee",
          scale: 1.04,
          flapSpeedSec: 1.8
        }
      }
    },

    halo: {
      none: {
        id: "none",
        name: "空白（無光環）",
        slot: "halo",
        source: "starter",
        price: 0,
        params: null
      },
      star_halo_gold: {
        id: "star_halo_gold",
        name: "星光小光環",
        slot: "halo",
        source: "shop",
        price: 90,
        params: {
          style: "ring",
          color: "#facc15",
          glowColor: "#fef08a",
          spinSpeedSec: 6
        }
      },
      moon_halo_cyan: {
        id: "moon_halo_cyan",
        name: "微光冰晶環",
        slot: "halo",
        source: "shop",
        price: 130,
        params: {
          style: "ring",
          color: "#22d3ee",
          glowColor: "#cffafe",
          spinSpeedSec: 4.5
        }
      },
      rose_halo_pink: {
        id: "rose_halo_pink",
        name: "薔薇星冕環",
        slot: "halo",
        source: "shop",
        price: 110,
        params: {
          style: "ring",
          color: "#f472b6",
          glowColor: "#fbcfe8",
          spinSpeedSec: 5.2
        }
      },
      leaf_halo_mint: {
        id: "leaf_halo_mint",
        name: "翠影葉冠環",
        slot: "halo",
        source: "shop",
        price: 115,
        params: {
          style: "ring",
          color: "#34d399",
          glowColor: "#a7f3d0",
          spinSpeedSec: 5.5
        }
      },
      amethyst_halo_violet: {
        id: "amethyst_halo_violet",
        name: "紫晶幻月環",
        slot: "halo",
        source: "shop",
        price: 145,
        params: {
          style: "ring",
          color: "#c084fc",
          glowColor: "#e9d5ff",
          spinSpeedSec: 4.0
        }
      }
    },

    headgear: {
      none: {
        id: "none",
        name: "空白（無頭飾）",
        slot: "headgear",
        source: "starter",
        price: 0,
        params: null
      },
      crown_mini: {
        id: "crown_mini",
        name: "迷你金皇冠",
        slot: "headgear",
        source: "shop",
        price: 80,
        params: {
          style: "crown",
          primaryColor: "#fbbf24",
          secondaryColor: "#d97706",
          accentColor: "#fef08a",
          jewelColor: "#38bdf8"
        }
      },
      wizard_hat: {
        id: "wizard_hat",
        name: "星夜巫師帽",
        slot: "headgear",
        source: "shop",
        price: 100,
        params: {
          style: "wizard_hat",
          primaryColor: "#4338ca",
          secondaryColor: "#1e1b4b",
          accentColor: "#c084fc",
          jewelColor: "#fde047"
        }
      },
      ribbon_pink: {
        id: "ribbon_pink",
        name: "緞帶蝴蝶結",
        slot: "headgear",
        source: "shop",
        price: 70,
        params: {
          style: "ribbon",
          primaryColor: "#f472b6",
          secondaryColor: "#be185d",
          accentColor: "#fbcfe8"
        }
      },
      sprout_leaf: {
        id: "sprout_leaf",
        name: "元氣小嫩芽",
        slot: "headgear",
        source: "shop",
        price: 60,
        params: {
          style: "sprout",
          primaryColor: "#34d399",
          secondaryColor: "#047857",
          accentColor: "#a7f3d0"
        }
      },
      grad_cap: {
        id: "grad_cap",
        name: "學霸方帽",
        slot: "headgear",
        source: "shop",
        price: 120,
        params: {
          style: "grad_cap",
          primaryColor: "#1e293b",
          secondaryColor: "#0f172a",
          accentColor: "#94a3b8",
          jewelColor: "#facc15"
        }
      }
    },

    effect: {
      none: {
        id: "none",
        name: "空白（無特效）",
        slot: "effect",
        source: "starter",
        price: 0,
        params: null
      },
      fx_sparkle: {
        id: "fx_sparkle",
        name: "星塵閃耀",
        slot: "effect",
        source: "shop",
        price: 90,
        params: {
          style: "sparkle",
          primaryColor: "#fde047",
          secondaryColor: "#38bdf8",
          speedSec: 2.6
        }
      },
      fx_bubble: {
        id: "fx_bubble",
        name: "夢幻泡泡",
        slot: "effect",
        source: "shop",
        price: 85,
        params: {
          style: "bubble",
          primaryColor: "#7dd3fc",
          secondaryColor: "#38bdf8",
          speedSec: 3.0
        }
      },
      fx_flame: {
        id: "fx_flame",
        name: "秘法靈焰",
        slot: "effect",
        source: "shop",
        price: 130,
        params: {
          style: "flame",
          primaryColor: "#fb923c",
          secondaryColor: "#facc15",
          speedSec: 2.2
        }
      },
      fx_snow: {
        id: "fx_snow",
        name: "冰晶飄雪",
        slot: "effect",
        source: "shop",
        price: 110,
        params: {
          style: "snow",
          primaryColor: "#bae6fd",
          secondaryColor: "#e0f2fe",
          speedSec: 3.2
        }
      },
      fx_sakura: {
        id: "fx_sakura",
        name: "櫻花飛舞",
        slot: "effect",
        source: "shop",
        price: 125,
        params: {
          style: "sakura",
          primaryColor: "#f9a8d4",
          secondaryColor: "#f472b6",
          speedSec: 2.9
        }
      }
    },

    trail: {
      none: {
        id: "none",
        name: "空白（無軌跡）",
        slot: "trail",
        source: "starter",
        price: 0,
        params: null
      },
      tr_comet: {
        id: "tr_comet",
        name: "流星尾跡",
        slot: "trail",
        source: "shop",
        price: 95,
        params: {
          style: "comet",
          primaryColor: "#38bdf8",
          secondaryColor: "#818cf8",
          accentColor: "#fef08a"
        }
      },
      tr_rainbow: {
        id: "tr_rainbow",
        name: "彩虹光帶",
        slot: "trail",
        source: "shop",
        price: 120,
        params: {
          style: "rainbow"
        }
      },
      tr_bolt: {
        id: "tr_bolt",
        name: "閃電殘影",
        slot: "trail",
        source: "shop",
        price: 135,
        params: {
          style: "bolt",
          primaryColor: "#facc15",
          secondaryColor: "#38bdf8",
          accentColor: "#fef08a"
        }
      },
      tr_music: {
        id: "tr_music",
        name: "躍動音符",
        slot: "trail",
        source: "shop",
        price: 90,
        params: {
          style: "music",
          primaryColor: "#c084fc",
          secondaryColor: "#f472b6",
          accentColor: "#38bdf8"
        }
      },
      tr_clover: {
        id: "tr_clover",
        name: "幸運草徑",
        slot: "trail",
        source: "shop",
        price: 105,
        params: {
          style: "clover",
          primaryColor: "#34d399",
          secondaryColor: "#10b981"
        }
      }
    },

    backdrop: {
      none: { id: "none", name: "預設大廳背景", slot: "backdrop", source: "starter", price: 0, params: null }
    },

    props: {
      none: { id: "none", name: "空白（無擺設）", slot: "props", source: "starter", price: 0, params: null }
    },

    festival: {
      none: { id: "none", name: "一般日常", slot: "festival", source: "system", price: 0, params: null }
    }
  },

  titles: {
    novice_bubble: {
      id: "novice_bubble",
      name: "泡泡初心者",
      unlockType: "starter",
      requirementText: "初始稱號"
    },
    genesis_pioneer: {
      id: "genesis_pioneer",
      name: "創世先鋒",
      unlockType: "limited",
      deadlineIso: "2027-01-31T23:59:59+08:00",
      requirementText: "開服期間限定（2027/01/31 前建立角色自動獲得）"
    },
    unit_master_demo: {
      id: "unit_master_demo",
      name: "單元開拓者",
      unlockType: "stage",
      requirementText: "完成指定單元關卡解鎖"
    },
    star_scholar: {
      id: "star_scholar",
      name: "星夜解題師",
      unlockType: "stage",
      requirementText: "連續答對達成解鎖"
    },
    alchemy_apprentice: {
      id: "alchemy_apprentice",
      name: "秘法見習生",
      unlockType: "stage",
      requirementText: "首次進入造型工坊"
    },
    slime_tycoon: {
      id: "slime_tycoon",
      name: "史萊姆大亨",
      unlockType: "coin",
      price: 900,
      requirementText: "消耗 900 金幣兌換（榮譽彩蛋）"
    }
  },

  giftCodes: {
    "RICH999999": {
      code: "RICH999999",
      label: "商店測試禮包：999,999 金幣（可重複兌換）",
      coins: 999999,
      repeatable: true,
      cosmetics: [],
      titles: []
    },
    "CLASS100": {
      code: "CLASS100",
      label: "課堂獎勵 100 金幣",
      coins: 100,
      cosmetics: [],
      titles: []
    },
    "CLASS200": {
      code: "CLASS200",
      label: "課堂獎勵 200 金幣",
      coins: 200,
      cosmetics: [],
      titles: []
    },
    "DEMON翅禮包": {
      code: "DEMON翅禮包",
      label: "特別獎勵：深淵魔翼＋120 金幣",
      coins: 120,
      cosmetics: [
        { slot: "wings", id: "demon_wings_black" }
      ],
      titles: []
    },
    "STAR光環禮包": {
      code: "STAR光環禮包",
      label: "特別獎勵：星光小光環＋100 金幣",
      coins: 100,
      cosmetics: [
        { slot: "halo", id: "star_halo_gold" }
      ],
      titles: []
    },
    "TESTALL": {
      code: "TESTALL",
      label: "測試禮包：2000 金幣＋多款造型解鎖",
      coins: 2000,
      cosmetics: [
        { slot: "body", id: "slime_berry" },
        { slot: "body", id: "slime_mint" },
        { slot: "body", id: "slime_lemon" },
        { slot: "wings", id: "demon_wings_black" },
        { slot: "wings", id: "demon_wings_crimson" },
        { slot: "wings", id: "angel_wings_sky" },
        { slot: "halo", id: "star_halo_gold" },
        { slot: "halo", id: "moon_halo_cyan" },
        { slot: "halo", id: "rose_halo_pink" },
        { slot: "headgear", id: "crown_mini" },
        { slot: "headgear", id: "wizard_hat" },
        { slot: "headgear", id: "ribbon_pink" },
        { slot: "effect", id: "fx_sparkle" },
        { slot: "effect", id: "fx_bubble" },
        { slot: "effect", id: "fx_flame" },
        { slot: "trail", id: "tr_comet" },
        { slot: "trail", id: "tr_rainbow" },
        { slot: "trail", id: "tr_bolt" }
      ],
      titles: ["unit_master_demo", "star_scholar", "alchemy_apprentice", "slime_tycoon"]
    }
  }
};
