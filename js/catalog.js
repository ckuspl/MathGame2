// catalog.js - 造型、飾品、稱號、預留欄位與課堂兌換碼總目錄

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
      demon_wings_black: {
        id: "demon_wings_black",
        name: "暗夜小惡魔翅",
        slot: "wings",
        source: "shop",
        price: 120,
        params: {
          style: "demon",
          primaryColor: "#1e293b",
          accentColor: "#e11d48",
          scale: 1,
          flapSpeedSec: 1.4
        }
      },
      demon_wings_crimson: {
        id: "demon_wings_crimson",
        name: "緋紅小惡魔翅",
        slot: "wings",
        source: "shop",
        price: 150,
        params: {
          style: "demon",
          primaryColor: "#9f1239",
          accentColor: "#fda4af",
          scale: 1.05,
          flapSpeedSec: 1.15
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
      }
    },

    headgear: {
      none: { id: "none", name: "空白（無頭飾）", slot: "headgear", source: "starter", price: 0, params: null }
    },

    effect: {
      none: { id: "none", name: "空白（無特效）", slot: "effect", source: "starter", price: 0, params: null }
    },

    trail: {
      none: { id: "none", name: "空白（無軌跡）", slot: "trail", source: "starter", price: 0, params: null }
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
    unit_master_demo: {
      id: "unit_master_demo",
      name: "單元開拓者",
      unlockType: "stage",
      requirementText: "完成指定單元關卡解鎖"
    },
    slime_tycoon: {
      id: "slime_tycoon",
      name: "史萊姆大亨",
      unlockType: "coin",
      price: 900,
      requirementText: "消耗 900 金幣兌換（榮譽彩蛋）"
    }
  },

  // 3. 課堂／活動兌換碼清單（老師可隨時在這裡新增號碼、金幣或贈送的外觀／稱號）
  // 每個存檔只會記住「已兌換過哪些 code」，同一個號碼不會被重複領兩次
  giftCodes: {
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
      label: "特別獎勵：暗夜小惡魔翅＋120 金幣",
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
    }
  }
};
