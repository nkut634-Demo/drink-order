/**
 * 實體類別模組 (Entity Models)
 * 定義飲品、加料、購物車項目與訂單結構
 */

class DrinkItem {
  constructor(raw) {
    this.id = raw.id;
    this.category = raw.category;
    this.name = raw.name;
    this.note = raw.note || '';
    this.prices = raw.prices || {};
    this.coldOnly = Boolean(raw.cold_only);
    this.caffeineFree = Boolean(raw.caffeine_free);
  }

  get availableSizes() {
    return Object.keys(this.prices);
  }

  get defaultSize() {
    const sizes = this.availableSizes;
    return sizes.includes('L') ? 'L' : sizes[0];
  }

  getPrice(size) {
    return this.prices[size] || 0;
  }
}

class ToppingOption {
  constructor(raw) {
    this.name = raw.name;
    this.price = Number(raw.price) || 0;
    this.coldOnly = Boolean(raw.cold_only);
  }
}

class CartItem {
  constructor({ drink, size, sweetness, ice, toppings, quantity }) {
    this.uid = `${drink.id}-${size}-${sweetness}-${ice}-${toppings.map(t => t.name).sort().join(',')}`;
    this.drink = drink;
    this.size = size;
    this.sweetness = sweetness;
    this.ice = ice;
    this.toppings = toppings; // ToppingOption[]
    this.quantity = quantity;
  }

  get toppingsPrice() {
    return this.toppings.reduce((sum, t) => sum + t.price, 0);
  }

  get unitPrice() {
    return this.drink.getPrice(this.size) + this.toppingsPrice;
  }

  get subtotal() {
    return this.unitPrice * this.quantity;
  }

  toOrderPayloadItem() {
    return {
      drinkId: this.drink.id,
      category: this.drink.category,
      name: this.drink.name,
      size: this.size,
      sweetness: this.sweetness,
      ice: this.ice,
      toppings: this.toppings.map(t => t.name),
      quantity: this.quantity,
      unitPrice: this.unitPrice,
      subtotal: this.subtotal
    };
  }
}

window.Models = {
  DrinkItem,
  ToppingOption,
  CartItem
};
