/**
 * 後端 API 通訊模組 (Google Apps Script 橋接器)
 * 支援：
 * 1. Google Apps Script 內嵌環境 (google.script.run)
 * 2. 前後端分離環境 (fetch GAS Web App URL)
 * 3. 本機離線預覽模式 (localStorage 模擬試算表)
 */
class GasApiClient {
  constructor(state) {
    this.state = state;
    this.localStorageKey = 'drink_order_mock_sheet_orders';
  }

  get isEmbeddedGas() {
    return typeof window.google !== 'undefined' &&
      window.google.script &&
      window.google.script.run;
  }

  get mode() {
    if (this.isEmbeddedGas) return 'gas-embedded';
    if (this.state.gasUrl) return 'gas-remote';
    return 'local-mock';
  }

  async ping() {
    if (this.isEmbeddedGas) {
      return { success: true, mode: 'gas-embedded' };
    }
    if (!this.state.gasUrl) {
      return { success: true, mode: 'local-mock' };
    }

    const url = `${this.state.gasUrl}${this.state.gasUrl.includes('?') ? '&' : '?'}action=ping`;
    const res = await fetch(url, { method: 'GET' });
    const data = await res.json();
    return { ...data, mode: 'gas-remote' };
  }

  async submitOrder({ customerName, note, items }) {
    const payload = {
      customerName,
      note,
      items: items.map(item => item.toOrderPayloadItem())
    };

    if (this.isEmbeddedGas) {
      return new Promise((resolve, reject) => {
        window.google.script.run
          .withSuccessHandler(resolve)
          .withFailureHandler(reject)
          .submitOrder(payload);
      });
    }

    if (this.state.gasUrl) {
      // 使用 text/plain 可避免瀏覽器發送 CORS OPTIONS 預檢請求
      const res = await fetch(this.state.gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || '寫入試算表失敗');
      }
      return data;
    }

    // 離線預覽模式：寫入 localStorage
    return this._mockSubmitOrder(payload);
  }

  async getTodayOrders() {
    if (this.isEmbeddedGas) {
      return new Promise((resolve, reject) => {
        window.google.script.run
          .withSuccessHandler(resolve)
          .withFailureHandler(reject)
          .getTodayOrders();
      });
    }

    if (this.state.gasUrl) {
      const url = `${this.state.gasUrl}${this.state.gasUrl.includes('?') ? '&' : '?'}action=orders`;
      const res = await fetch(url, { method: 'GET' });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || '讀取今日訂單失敗');
      }
      return data;
    }

    return this._mockGetTodayOrders();
  }

  _mockSubmitOrder(payload) {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const timeStr = `${dateStr} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const orderId = `LOCAL-${dateStr.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const existing = JSON.parse(localStorage.getItem(this.localStorageKey) || '[]');
    let totalAmount = 0;
    let totalCups = 0;

    payload.items.forEach(item => {
      totalAmount += item.subtotal;
      totalCups += item.quantity;
      existing.unshift({
        orderId,
        timestamp: timeStr,
        customerName: payload.customerName,
        note: payload.note || '-',
        category: item.category,
        name: item.name,
        size: item.size,
        sweetness: item.sweetness,
        ice: item.ice,
        toppings: item.toppings.length > 0 ? item.toppings.join('、') : '無',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
        status: '本機預覽'
      });
    });

    localStorage.setItem(this.localStorageKey, JSON.stringify(existing));

    return {
      success: true,
      orderId,
      timestamp: timeStr,
      customerName: payload.customerName,
      totalCups,
      totalAmount,
      isMock: true
    };
  }

  _mockGetTodayOrders() {
    const orders = JSON.parse(localStorage.getItem(this.localStorageKey) || '[]');
    const totalCups = orders.reduce((s, o) => s + (Number(o.quantity) || 0), 0);
    const totalAmount = orders.reduce((s, o) => s + (Number(o.subtotal) || 0), 0);
    return {
      success: true,
      orders,
      totalCups,
      totalAmount,
      isMock: true
    };
  }
}

window.GasApiClient = GasApiClient;
