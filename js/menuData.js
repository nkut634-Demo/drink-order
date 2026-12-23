/**
 * 飲料菜單靜態資料（同步自 menu.json，零外部 fetch 依賴）
 */
window.MENU_DATA = {
  metadata: {
    version: '2025-4-30-S-1',
    currency: 'TWD',
    source: '飲料菜單.png'
  },
  options: {
    sweetness_levels: ['正常糖', '少糖', '半糖', '微糖', '無糖'],
    ice_levels: ['正常', '少冰', '微冰', '去冰', '溫', '熱'],
    toppings: [
      { name: '珍珠', price: 10, cold_only: false },
      { name: '仙草凍', price: 10, cold_only: false },
      { name: '綠茶凍', price: 10, cold_only: false },
      { name: '脆啵啵球', price: 15, cold_only: true },
      { name: '蜂蜜黑糖粉粿', price: 15, cold_only: true }
    ]
  },
  drinks: [
    { id: 1, category: '愛茶的牛', name: '水之森玄米抹茶', note: '日本直送', prices: { L: 50 }, cold_only: false, caffeine_free: false },
    { id: 2, category: '愛茶的牛', name: '娜杯紅茶', note: null, prices: { L: 40 }, cold_only: false, caffeine_free: false },
    { id: 3, category: '愛茶的牛', name: '伯爵/大正紅茶', note: null, prices: { L: 35 }, cold_only: false, caffeine_free: false },
    { id: 4, category: '愛茶的牛', name: '原片初露青茶', note: null, prices: { L: 35 }, cold_only: false, caffeine_free: false },
    { id: 5, category: '愛茶的牛', name: '茉莉原淬綠茶', note: null, prices: { L: 35 }, cold_only: false, caffeine_free: false },
    { id: 6, category: '愛茶的牛', name: '琥珀高峰烏龍', note: null, prices: { L: 35 }, cold_only: false, caffeine_free: false },

    { id: 7, category: '無咖啡因', name: '輕纖蕎麥茶', note: null, prices: { L: 45 }, cold_only: false, caffeine_free: true },
    { id: 8, category: '無咖啡因', name: '輕纖蕎麥拿鐵', note: null, prices: { M: 65, L: 75 }, cold_only: false, caffeine_free: true },
    { id: 9, category: '無咖啡因', name: '原鄉冬瓜茶', note: null, prices: { L: 40 }, cold_only: false, caffeine_free: true },
    { id: 10, category: '無咖啡因', name: '焙香決明大麥', note: null, prices: { L: 35 }, cold_only: false, caffeine_free: true },
    { id: 11, category: '無咖啡因', name: '焙香大麥拿鐵', note: null, prices: { M: 50, L: 60 }, cold_only: false, caffeine_free: true },

    { id: 12, category: '牧場鮮奶茶', name: '娜杯紅茶拿鐵', note: null, prices: { M: 55, L: 65 }, cold_only: false, caffeine_free: false },
    { id: 13, category: '牧場鮮奶茶', name: '伯爵紅茶拿鐵', note: null, prices: { M: 50, L: 60 }, cold_only: false, caffeine_free: false },
    { id: 14, category: '牧場鮮奶茶', name: '大正紅茶拿鐵', note: null, prices: { M: 50, L: 60 }, cold_only: false, caffeine_free: false },
    { id: 15, category: '牧場鮮奶茶', name: '琥珀烏龍拿鐵', note: null, prices: { M: 50, L: 60 }, cold_only: false, caffeine_free: false },
    { id: 16, category: '牧場鮮奶茶', name: '茉香綠茶拿鐵', note: null, prices: { M: 50, L: 60 }, cold_only: false, caffeine_free: false },
    { id: 17, category: '牧場鮮奶茶', name: '原片青茶拿鐵', note: null, prices: { M: 50, L: 60 }, cold_only: false, caffeine_free: false },
    { id: 18, category: '牧場鮮奶茶', name: '珍珠紅茶拿鐵', note: '伯爵/大正', prices: { M: 60, L: 70 }, cold_only: false, caffeine_free: false },
    { id: 19, category: '牧場鮮奶茶', name: '珍珠娜杯紅茶拿鐵', note: null, prices: { M: 65, L: 75 }, cold_only: false, caffeine_free: false },

    { id: 20, category: '牧場鮮奶冰', name: '紅茶拿鐵冰淇淋', note: null, prices: { '單一規格': 65 }, cold_only: true, caffeine_free: false },
    { id: 21, category: '牧場鮮奶冰', name: '愛文芒果歐蕾冰淇淋', note: null, prices: { '單一規格': 70 }, cold_only: true, caffeine_free: false },

    { id: 22, category: '綠光牧場鮮奶', name: '芋頭鮮奶', note: null, prices: { M: 65, L: 85 }, cold_only: false, caffeine_free: true },
    { id: 23, category: '綠光牧場鮮奶', name: '珍珠鮮奶', note: null, prices: { M: 65, L: 85 }, cold_only: false, caffeine_free: true },
    { id: 24, category: '綠光牧場鮮奶', name: '手炒黑糖鮮奶', note: null, prices: { M: 65, L: 85 }, cold_only: false, caffeine_free: true },
    { id: 25, category: '綠光牧場鮮奶', name: '嫩仙草凍奶', note: null, prices: { M: 65, L: 85 }, cold_only: false, caffeine_free: true },
    { id: 26, category: '綠光牧場鮮奶', name: '玄米抹茶鮮奶', note: null, prices: { M: 65, L: 85 }, cold_only: false, caffeine_free: false },
    { id: 27, category: '綠光牧場鮮奶', name: '綠光純鮮奶家庭號', note: null, prices: { '家庭號': 169 }, cold_only: false, caffeine_free: true },

    { id: 28, category: '手作特調', name: '海鹽芒果綠', note: null, prices: { L: 65 }, cold_only: true, caffeine_free: false },
    { id: 29, category: '手作特調', name: '島嶼芒果青梅綠', note: null, prices: { L: 65 }, cold_only: true, caffeine_free: false },
    { id: 30, category: '手作特調', name: '熱帶水果氣泡', note: null, prices: { L: 75 }, cold_only: true, caffeine_free: true },
    { id: 31, category: '手作特調', name: '蜜桃烏龍', note: null, prices: { L: 70 }, cold_only: true, caffeine_free: false },
    { id: 32, category: '手作特調', name: '蜜桃茉莉', note: null, prices: { L: 70 }, cold_only: true, caffeine_free: false },
    { id: 33, category: '手作特調', name: '熟釀青梅綠', note: null, prices: { L: 60 }, cold_only: true, caffeine_free: false },
    { id: 34, category: '手作特調', name: '熟釀青梅檸', note: null, prices: { L: 60 }, cold_only: true, caffeine_free: true },
    { id: 35, category: '手作特調', name: '白甘蔗青茶', note: null, prices: { L: 70 }, cold_only: false, caffeine_free: false },
    { id: 36, category: '手作特調', name: '冬瓜青茶', note: null, prices: { L: 55 }, cold_only: false, caffeine_free: false },
    { id: 37, category: '手作特調', name: '冬瓜檸檬/麥茶', note: null, prices: { L: 55 }, cold_only: false, caffeine_free: true },
    { id: 38, category: '手作特調', name: '柳丁綠茶/青茶', note: null, prices: { L: 65 }, cold_only: true, caffeine_free: false },
    { id: 39, category: '手作特調', name: '青檸香茶', note: null, prices: { L: 70 }, cold_only: true, caffeine_free: false },
    { id: 40, category: '手作特調', name: '香柚綠茶', note: null, prices: { L: 60 }, cold_only: true, caffeine_free: false },
    { id: 41, category: '手作特調', name: '柚蜜白玉', note: null, prices: { L: 70 }, cold_only: true, caffeine_free: false },
    { id: 42, category: '手作特調', name: '蜂蜜檸檬晶凍', note: null, prices: { L: 60 }, cold_only: true, caffeine_free: false },
    { id: 43, category: '手作特調', name: '養樂多綠', note: null, prices: { L: 55 }, cold_only: true, caffeine_free: false },
    { id: 44, category: '手作特調', name: '冰萃柳丁/檸檬', note: null, prices: { L: 65 }, cold_only: true, caffeine_free: false },
    { id: 45, category: '手作特調', name: '冰糖洛神梅', note: null, prices: { L: 50 }, cold_only: false, caffeine_free: true }
  ]
};
