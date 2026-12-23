/**
 * UI 渲染與輸入控制模組 (Rendering & Input Controllers)
 */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

class MenuRenderer {
  constructor({ state, tabsEl, gridEl, onSelectDrink }) {
    this.state = state;
    this.tabsEl = tabsEl;
    this.gridEl = gridEl;
    this.onSelectDrink = onSelectDrink;
  }

  render() {
    this.renderTabs();
    this.renderGrid();
  }

  renderTabs() {
    this.tabsEl.innerHTML = this.state.categories
      .map(cat => {
        const activeClass = cat === this.state.selectedCategory ? 'active' : '';
        return `<button type="button" class="category-tab ${activeClass}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
      })
      .join('');
  }

  renderGrid() {
    const drinks = this.state.getFilteredDrinks();
    if (drinks.length === 0) {
      this.gridEl.innerHTML = `
        <div class="empty-menu">
          <strong>找不到符合條件的飲品</strong>
          <p>請嘗試切換分類或清除搜尋關鍵字</p>
        </div>`;
      return;
    }

    this.gridEl.innerHTML = drinks
      .map(drink => {
        const badges = [];
        if (drink.coldOnly) {
          badges.push('<span class="dot-tag dot-cold" title="冷飲限定"></span>');
        }
        if (drink.caffeineFree) {
          badges.push('<span class="dot-tag dot-caffeine-free" title="無咖啡因"></span>');
        }

        const priceHtml = Object.entries(drink.prices)
          .map(([size, price]) => `<span class="price-pill">${escapeHtml(size)} $${price}</span>`)
          .join('');

        return `
          <article class="drink-card">
            <div>
              <div class="drink-card-top">
                <span class="category-pill">${escapeHtml(drink.category)}</span>
                <div class="drink-badges">${badges.join('')}</div>
              </div>
              <h3 class="drink-name">${escapeHtml(drink.name)}</h3>
              ${drink.note ? `<p class="drink-note">${escapeHtml(drink.note)}</p>` : ''}
            </div>
            <div class="drink-card-bottom">
              <div class="price-tags">${priceHtml}</div>
              <button type="button" class="btn btn-primary btn-order-drink" data-drink-id="${drink.id}">點餐</button>
            </div>
          </article>
        `;
      })
      .join('');
  }
}

class CartRenderer {
  constructor({ state, listEl, countBadgeEl, cupsEl, totalEl, clearBtnEl, submitBtnEl }) {
    this.state = state;
    this.listEl = listEl;
    this.countBadgeEl = countBadgeEl;
    this.cupsEl = cupsEl;
    this.totalEl = totalEl;
    this.clearBtnEl = clearBtnEl;
    this.submitBtnEl = submitBtnEl;
  }

  render() {
    const cups = this.state.totalCups;
    const total = this.state.totalAmount;

    this.countBadgeEl.textContent = `${cups} 杯`;
    this.cupsEl.textContent = `${cups} 杯`;
    this.totalEl.textContent = `NT$ ${total}`;
    this.submitBtnEl.disabled = cups === 0;
    this.clearBtnEl.classList.toggle('hidden', cups === 0);

    if (this.state.cart.length === 0) {
      this.listEl.innerHTML = `
        <div class="empty-cart">
          <svg viewBox="0 0 64 64" width="56" height="56" fill="none">
            <rect x="18" y="14" width="28" height="38" rx="4" fill="#E8F5E9" stroke="#2E7D32" stroke-width="2.5" />
            <path d="M14 14H50" stroke="#2E7D32" stroke-width="2.5" stroke-linecap="round" />
            <path d="M35 6L32 14" stroke="#FBC02D" stroke-width="3" stroke-linecap="round" />
            <circle cx="27" cy="44" r="2.2" fill="#2E7D32" />
            <circle cx="33" cy="44" r="2.2" fill="#2E7D32" />
            <circle cx="30" cy="39" r="2.2" fill="#2E7D32" />
          </svg>
          <p>尚未加入任何飲品</p>
          <span>點擊左側飲料卡片開始客製點餐</span>
        </div>`;
      return;
    }

    this.listEl.innerHTML = this.state.cart
      .map(item => {
        const toppingStr = item.toppings.length > 0
          ? ` · 加料：${item.toppings.map(t => t.name).join('、')}`
          : '';
        return `
          <div class="cart-item">
            <div class="cart-item-head">
              <span class="cart-item-title">${escapeHtml(item.drink.name)} (${escapeHtml(item.size)})</span>
              <button type="button" class="btn-text-danger btn-remove-item" data-uid="${escapeHtml(item.uid)}">移除</button>
            </div>
            <div class="cart-item-specs">
              ${escapeHtml(item.sweetness)} / ${escapeHtml(item.ice)}${escapeHtml(toppingStr)}
            </div>
            <div class="cart-item-foot">
              <span class="cart-item-price">NT$ ${item.subtotal}</span>
              <div class="mini-qty">
                <button type="button" class="btn-cart-dec" data-uid="${escapeHtml(item.uid)}">-</button>
                <span>${item.quantity}</span>
                <button type="button" class="btn-cart-inc" data-uid="${escapeHtml(item.uid)}">+</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }
}

class DrinkModalController {
  constructor({ state, sound, cupRenderer }) {
    this.state = state;
    this.sound = sound;
    this.cupRenderer = cupRenderer;

    this.backdrop = document.getElementById('drink-modal');
    this.categoryEl = document.getElementById('modal-drink-category');
    this.nameEl = document.getElementById('modal-drink-name');
    this.sizeEl = document.getElementById('modal-size-options');
    this.sweetnessEl = document.getElementById('modal-sweetness-options');
    this.iceEl = document.getElementById('modal-ice-options');
    this.toppingEl = document.getElementById('modal-topping-options');
    this.coldHintEl = document.getElementById('cold-only-hint');
    this.qtyEl = document.getElementById('modal-qty-value');
    this.subtotalEl = document.getElementById('modal-subtotal');
    this.captionEl = document.getElementById('cup-preview-caption');

    this.draft = null;
    this._bindEvents();
  }

  _bindEvents() {
    document.getElementById('btn-close-modal').addEventListener('click', () => {
      this.sound.playClick();
      this.close();
    });

    this.backdrop.addEventListener('click', e => {
      if (e.target === this.backdrop) {
        this.close();
      }
    });

    document.getElementById('btn-qty-minus').addEventListener('click', () => {
      if (!this.draft || this.draft.quantity <= 1) return;
      this.draft.quantity -= 1;
      this.sound.playClick();
      this.render();
    });

    document.getElementById('btn-qty-plus').addEventListener('click', () => {
      if (!this.draft) return;
      this.draft.quantity += 1;
      this.sound.playClick();
      this.render();
    });

    document.getElementById('btn-add-to-cart').addEventListener('click', () => {
      if (!this.draft) return;
      const { CartItem } = window.Models;
      const item = new CartItem(this.draft);
      this.state.addToCart(item);
      this.sound.playAddToCart();
      this.close();
    });
  }

  open(drink) {
    this.draft = {
      drink,
      size: drink.defaultSize,
      sweetness: '微糖',
      ice: drink.coldOnly ? '少冰' : '少冰',
      toppings: [],
      quantity: 1
    };
    this.render();
    this.backdrop.classList.remove('hidden');
  }

  close() {
    this.backdrop.classList.add('hidden');
    this.draft = null;
  }

  _isColdIce(ice) {
    return ice !== '溫' && ice !== '熱';
  }

  render() {
    const { drink, size, sweetness, ice, toppings, quantity } = this.draft;
    this.categoryEl.textContent = drink.category;
    this.nameEl.textContent = drink.name;
    this.coldHintEl.classList.toggle('hidden', !drink.coldOnly);

    // 容量
    this.sizeEl.innerHTML = drink.availableSizes
      .map(s => {
        const active = s === size ? 'selected' : '';
        return `<button type="button" class="opt-pill ${active}" data-size="${escapeHtml(s)}">${escapeHtml(s)} ($${drink.getPrice(s)})</button>`;
      })
      .join('');
    this.sizeEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.draft.size = btn.dataset.size;
        this.sound.playClick();
        this.render();
      });
    });

    // 甜度
    this.sweetnessEl.innerHTML = this.state.sweetnessLevels
      .map(sw => {
        const active = sw === sweetness ? 'selected' : '';
        return `<button type="button" class="opt-pill ${active}" data-sw="${escapeHtml(sw)}">${escapeHtml(sw)}</button>`;
      })
      .join('');
    this.sweetnessEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.draft.sweetness = btn.dataset.sw;
        this.sound.playClick();
        this.render();
      });
    });

    // 冰量
    this.iceEl.innerHTML = this.state.iceLevels
      .map(ic => {
        const disabled = drink.coldOnly && !this._isColdIce(ic);
        const active = ic === ice ? 'selected' : '';
        return `<button type="button" class="opt-pill ${active}" data-ice="${escapeHtml(ic)}" ${disabled ? 'disabled' : ''}>${escapeHtml(ic)}</button>`;
      })
      .join('');
    this.iceEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.draft.ice = btn.dataset.ice;
        // 若切換成溫或熱，自動移除冷飲限定加料
        if (!this._isColdIce(this.draft.ice)) {
          this.draft.toppings = this.draft.toppings.filter(t => !t.coldOnly);
        }
        this.sound.playClick();
        this.render();
      });
    });

    // 加料
    const isCold = this._isColdIce(ice);
    this.toppingEl.innerHTML = this.state.toppings
      .map(t => {
        const isSelected = toppings.some(sel => sel.name === t.name);
        const disabled = t.coldOnly && !isCold;
        const active = isSelected ? 'selected-yellow' : '';
        const coldLabel = t.coldOnly ? ' (冷)' : '';
        return `<button type="button" class="opt-pill ${active}" data-topping="${escapeHtml(t.name)}" ${disabled ? 'disabled' : ''}>${escapeHtml(t.name)}${coldLabel} +$${t.price}</button>`;
      })
      .join('');
    this.toppingEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = this.state.toppings.find(t => t.name === btn.dataset.topping);
        if (!target) return;
        const idx = this.draft.toppings.findIndex(t => t.name === target.name);
        if (idx >= 0) {
          this.draft.toppings.splice(idx, 1);
        } else {
          this.draft.toppings.push(target);
        }
        this.sound.playClick();
        this.render();
      });
    });

    // 數量與小計
    this.qtyEl.textContent = String(quantity);
    const toppingsTotal = toppings.reduce((s, t) => s + t.price, 0);
    const subtotal = (drink.getPrice(size) + toppingsTotal) * quantity;
    this.subtotalEl.textContent = `NT$ ${subtotal}`;
    this.captionEl.textContent = `${size} · ${sweetness} · ${ice}`;

    this.cupRenderer.render(this.draft);
  }
}

class AppController {
  constructor({ state, api, sound }) {
    this.state = state;
    this.api = api;
    this.sound = sound;

    const { CanvasCupRenderer, SuccessCanvasRenderer } = window.CanvasRenderers;
    this.cupRenderer = new CanvasCupRenderer(document.getElementById('cup-preview-canvas'));
    this.successRenderer = new SuccessCanvasRenderer(document.getElementById('success-canvas'));

    this.menuRenderer = new MenuRenderer({
      state,
      tabsEl: document.getElementById('category-tabs'),
      gridEl: document.getElementById('menu-grid'),
      onSelectDrink: drink => this.modalCtrl.open(drink)
    });

    this.cartRenderer = new CartRenderer({
      state,
      listEl: document.getElementById('cart-items-list'),
      countBadgeEl: document.getElementById('cart-count-badge'),
      cupsEl: document.getElementById('summary-cups'),
      totalEl: document.getElementById('summary-total'),
      clearBtnEl: document.getElementById('btn-clear-cart'),
      submitBtnEl: document.getElementById('btn-submit-order')
    });

    this.modalCtrl = new DrinkModalController({
      state,
      sound,
      cupRenderer: this.cupRenderer
    });

    this._bindEvents();
    this.state.subscribe(() => this.renderAll());
  }

  init() {
    document.getElementById('menu-version').textContent = this.state.version;
    this.renderAll();
    this.refreshConnectionStatus();
  }

  renderAll() {
    this.menuRenderer.render();
    this.cartRenderer.render();
  }

  _bindEvents() {
    // 分類切換
    document.getElementById('category-tabs').addEventListener('click', e => {
      const btn = e.target.closest('.category-tab');
      if (!btn) return;
      this.sound.playClick();
      this.state.setCategory(btn.dataset.category);
    });

    // 點選飲料卡片
    document.getElementById('menu-grid').addEventListener('click', e => {
      const btn = e.target.closest('.btn-order-drink');
      if (!btn) return;
      const drink = this.state.drinks.find(d => d.id === Number(btn.dataset.drinkId));
      if (drink) {
        this.sound.playClick();
        this.modalCtrl.open(drink);
      }
    });

    // 搜尋與快速篩選
    document.getElementById('search-input').addEventListener('input', e => {
      this.state.setSearchQuery(e.target.value);
    });

    const btnCaffeine = document.getElementById('filter-caffeine-free');
    btnCaffeine.addEventListener('click', () => {
      this.sound.playClick();
      this.state.toggleCaffeineFree();
      btnCaffeine.classList.toggle('active', this.state.onlyCaffeineFree);
    });

    const btnCold = document.getElementById('filter-cold-only');
    btnCold.addEventListener('click', () => {
      this.sound.playClick();
      this.state.toggleColdOnly();
      btnCold.classList.toggle('active', this.state.onlyColdOnly);
    });

    // 購物車操作
    document.getElementById('cart-items-list').addEventListener('click', e => {
      const removeBtn = e.target.closest('.btn-remove-item');
      const decBtn = e.target.closest('.btn-cart-dec');
      const incBtn = e.target.closest('.btn-cart-inc');

      if (removeBtn) {
        this.sound.playRemove();
        this.state.updateCartItemQuantity(removeBtn.dataset.uid, -9999);
      } else if (decBtn) {
        this.sound.playClick();
        this.state.updateCartItemQuantity(decBtn.dataset.uid, -1);
      } else if (incBtn) {
        this.sound.playClick();
        this.state.updateCartItemQuantity(incBtn.dataset.uid, 1);
      }
    });

    document.getElementById('btn-clear-cart').addEventListener('click', () => {
      this.sound.playRemove();
      this.state.clearCart();
    });

    // 送出訂單
    document.getElementById('checkout-form').addEventListener('submit', async e => {
      e.preventDefault();
      await this.handleCheckout();
    });

    // 音效開關
    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
      const enabled = this.sound.toggle();
      document.getElementById('icon-sound-on').classList.toggle('hidden', !enabled);
      document.getElementById('icon-sound-off').classList.toggle('hidden', enabled);
      document.getElementById('sound-label').textContent = enabled ? '音效開' : '靜音';
    });

    // 試算表連線設定彈窗
    const settingsModal = document.getElementById('settings-modal');
    const gasInput = document.getElementById('gas-url-input');
    document.getElementById('btn-open-settings').addEventListener('click', () => {
      this.sound.playClick();
      gasInput.value = this.state.gasUrl;
      settingsModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-settings').addEventListener('click', () => {
      settingsModal.classList.add('hidden');
    });
    document.getElementById('btn-save-gas').addEventListener('click', () => {
      this.state.setGasUrl(gasInput.value);
      settingsModal.classList.add('hidden');
      this.sound.playAddToCart();
      this.showToast('已儲存 Apps Script 連線網址');
      this.refreshConnectionStatus();
    });
    document.getElementById('btn-test-gas').addEventListener('click', async () => {
      this.state.setGasUrl(gasInput.value);
      try {
        const res = await this.api.ping();
        this.sound.playAddToCart();
        this.showToast(res.mode === 'local-mock' ? '目前為本機離線預覽模式' : 'Google Apps Script 連線成功！');
        this.refreshConnectionStatus();
      } catch (err) {
        this.sound.playError();
        this.showToast(`連線失敗：${err.message}`, true);
      }
    });

    // 今日訂單彈窗
    const ordersModal = document.getElementById('orders-modal');
    document.getElementById('btn-open-orders').addEventListener('click', async () => {
      this.sound.playClick();
      ordersModal.classList.remove('hidden');
      await this.loadTodayOrders();
    });
    document.getElementById('btn-close-orders').addEventListener('click', () => {
      ordersModal.classList.add('hidden');
    });

    // 成功彈窗
    document.getElementById('btn-close-success').addEventListener('click', () => {
      this.sound.playClick();
      document.getElementById('success-modal').classList.add('hidden');
    });
  }

  async refreshConnectionStatus() {
    const badge = document.getElementById('connection-status-badge');
    const textEl = document.getElementById('connection-status-text');

    if (this.api.mode === 'gas-embedded') {
      badge.classList.add('is-connected');
      textEl.textContent = '已連線：Google Apps Script 內嵌模式';
      return;
    }

    if (this.api.mode === 'local-mock') {
      badge.classList.remove('is-connected');
      textEl.textContent = '本機預覽模式（點擊右上角「試算表連線」可綁定 Google 試算表）';
      return;
    }

    try {
      await this.api.ping();
      badge.classList.add('is-connected');
      textEl.textContent = '已連線：Google 試算表 Apps Script 同步中';
    } catch {
      badge.classList.remove('is-connected');
      textEl.textContent = 'Apps Script 連線異常，請檢查部署網址與權限';
    }
  }

  async handleCheckout() {
    const nameInput = document.getElementById('customer-name');
    const noteInput = document.getElementById('customer-note');
    const submitBtn = document.getElementById('btn-submit-order');

    const customerName = nameInput.value.trim();
    if (!customerName) {
      this.sound.playError();
      this.showToast('請填寫訂購人姓名', true);
      nameInput.focus();
      return;
    }

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '正在寫入 Google 試算表...';

    try {
      const result = await this.api.submitOrder({
        customerName,
        note: noteInput.value.trim(),
        items: this.state.cart
      });

      this.state.clearCart();
      noteInput.value = '';
      this.sound.playOrderSuccess();

      this.successRenderer.render();
      const modeHint = result.isMock ? '（本機預覽暫存）' : '（已寫入 Google 試算表）';
      document.getElementById('success-detail').textContent =
        `訂單編號：${result.orderId} ｜ 共 ${result.totalCups} 杯 · NT$ ${result.totalAmount} ${modeHint}`;
      document.getElementById('success-modal').classList.remove('hidden');
    } catch (err) {
      this.sound.playError();
      this.showToast(`送出失敗：${err.message}`, true);
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = this.state.totalCups === 0;
    }
  }

  async loadTodayOrders() {
    const summaryEl = document.getElementById('orders-summary-text');
    const wrapEl = document.getElementById('orders-table-wrap');
    summaryEl.textContent = '讀取中...';
    wrapEl.innerHTML = '';

    try {
      const data = await this.api.getTodayOrders();
      const orders = data.orders || [];
      summaryEl.textContent = `今日累計 ${data.totalCups || 0} 杯 · 總金額 NT$ ${data.totalAmount || 0}${data.isMock ? '（本機預覽）' : ''}`;

      if (orders.length === 0) {
        wrapEl.innerHTML = '<p class="helper-text">今日尚無訂餐紀錄。</p>';
        return;
      }

      wrapEl.innerHTML = `
        <table class="orders-table">
          <thead>
            <tr>
              <th>時間</th>
              <th>訂購人</th>
              <th>品項</th>
              <th>規格</th>
              <th>加料</th>
              <th>數量</th>
              <th>小計</th>
              <th>備註</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(o => `
              <tr>
                <td>${escapeHtml(String(o.timestamp).slice(11, 16) || o.timestamp)}</td>
                <td><strong>${escapeHtml(o.customerName)}</strong></td>
                <td>${escapeHtml(o.name)}</td>
                <td>${escapeHtml(o.size)} / ${escapeHtml(o.sweetness)} / ${escapeHtml(o.ice)}</td>
                <td>${escapeHtml(o.toppings)}</td>
                <td>${escapeHtml(o.quantity)}</td>
                <td>$${escapeHtml(o.subtotal)}</td>
                <td>${escapeHtml(o.note)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      summaryEl.textContent = '讀取失敗';
      wrapEl.innerHTML = `<p class="helper-text">${escapeHtml(err.message)}</p>`;
    }
  }

  showToast(message, isError = false) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'is-error' : ''}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }
}

window.UI = {
  MenuRenderer,
  CartRenderer,
  DrinkModalController,
  AppController
};
