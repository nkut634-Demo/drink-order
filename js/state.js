/**
 * 狀態管理模組 (State Management)
 * 集中管理菜單、篩選條件、購物車、GAS 連線網址與訂閱通知
 */
const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbwp8bjm5VoKh2yrowzgNxc7ea4GoMgHghqDuNs5VAftTBvWspA6FyxpZIpdoQYGJE_q/exec';

class AppState {
  constructor(menuData) {
    const { DrinkItem, ToppingOption } = window.Models;

    this.version = menuData.metadata.version;
    this.sweetnessLevels = menuData.options.sweetness_levels;
    this.iceLevels = menuData.options.ice_levels;
    this.toppings = menuData.options.toppings.map(t => new ToppingOption(t));
    this.drinks = menuData.drinks.map(d => new DrinkItem(d));

    this.categories = ['全部', ...new Set(this.drinks.map(d => d.category))];
    this.selectedCategory = '全部';
    this.searchQuery = '';
    this.onlyCaffeineFree = false;
    this.onlyColdOnly = false;

    this.cart = [];
    this.gasUrl = localStorage.getItem('drink_order_gas_url') || DEFAULT_GAS_URL;
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(fn => fn(this));
  }

  setCategory(category) {
    this.selectedCategory = category;
    this.notify();
  }

  setSearchQuery(query) {
    this.searchQuery = query.trim().toLowerCase();
    this.notify();
  }

  toggleCaffeineFree() {
    this.onlyCaffeineFree = !this.onlyCaffeineFree;
    this.notify();
  }

  toggleColdOnly() {
    this.onlyColdOnly = !this.onlyColdOnly;
    this.notify();
  }

  getFilteredDrinks() {
    return this.drinks.filter(drink => {
      if (this.selectedCategory !== '全部' && drink.category !== this.selectedCategory) {
        return false;
      }
      if (this.onlyCaffeineFree && !drink.caffeineFree) {
        return false;
      }
      if (this.onlyColdOnly && !drink.coldOnly) {
        return false;
      }
      if (this.searchQuery) {
        const haystack = `${drink.name} ${drink.category} ${drink.note}`.toLowerCase();
        if (!haystack.includes(this.searchQuery)) {
          return false;
        }
      }
      return true;
    });
  }

  addToCart(cartItem) {
    const existing = this.cart.find(item => item.uid === cartItem.uid);
    if (existing) {
      existing.quantity += cartItem.quantity;
    } else {
      this.cart.push(cartItem);
    }
    this.notify();
  }

  updateCartItemQuantity(uid, delta) {
    const idx = this.cart.findIndex(item => item.uid === uid);
    if (idx === -1) return;

    this.cart[idx].quantity += delta;
    if (this.cart[idx].quantity <= 0) {
      this.cart.splice(idx, 1);
    }
    this.notify();
  }

  clearCart() {
    this.cart = [];
    this.notify();
  }

  get totalCups() {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  get totalAmount() {
    return this.cart.reduce((sum, item) => sum + item.subtotal, 0);
  }

  setGasUrl(url) {
    this.gasUrl = url.trim();
    localStorage.setItem('drink_order_gas_url', this.gasUrl);
    this.notify();
  }
}

window.AppState = AppState;
