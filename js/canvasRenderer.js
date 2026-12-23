/**
 * HTML5 Canvas 扁平化飲品繪圖引擎 (零外部圖片依賴)
 */
class CanvasCupRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  _getLiquidColor(drink) {
    const name = drink.name || '';
    const cat = drink.category || '';

    if (name.includes('抹茶')) return '#66BB6A';
    if (name.includes('芒果')) return '#FFCA28';
    if (name.includes('芋頭')) return '#CE93D8';
    if (name.includes('黑糖')) return '#8D6E63';
    if (name.includes('洛神')) return '#E57373';
    if (name.includes('養樂多')) return '#FFF3E0';
    if (cat === '牧場鮮奶茶' || cat === '綠光牧場鮮奶' || name.includes('拿鐵')) {
      return '#D7B899';
    }
    if (cat === '手作特調') return '#A5D6A7';
    if (cat === '無咖啡因') return '#E6C280';
    return '#81C784';
  }

  render({ drink, size, ice, toppings }) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // 背景圓形襯底
    ctx.fillStyle = '#E8F5E9';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 + 12, 86, 0, Math.PI * 2);
    ctx.fill();

    const isLarge = size === 'L' || size === '家庭號';
    const topWidth = isLarge ? 86 : 74;
    const bottomWidth = isLarge ? 62 : 54;
    const cupHeight = isLarge ? 132 : 112;
    const cupTopY = h / 2 - cupHeight / 2 + 22;
    const cupBottomY = cupTopY + cupHeight;
    const cx = w / 2;

    // 吸管（非冰淇淋才畫）
    if (drink.category !== '牧場鮮奶冰') {
      ctx.strokeStyle = '#FBC02D';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + 16, cupTopY - 34);
      ctx.lineTo(cx + 6, cupBottomY - 18);
      ctx.stroke();
    }

    // 溫/熱飲蒸氣
    if (ice === '溫' || ice === '熱') {
      ctx.strokeStyle = '#81C784';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      [-20, 0, 20].forEach((offsetX, idx) => {
        ctx.beginPath();
        ctx.moveTo(cx + offsetX, cupTopY - 10);
        ctx.quadraticCurveTo(
          cx + offsetX + (idx % 2 === 0 ? 6 : -6),
          cupTopY - 22,
          cx + offsetX,
          cupTopY - 34
        );
        ctx.stroke();
      });
    }

    // 杯身液體裁剪路徑
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - topWidth / 2, cupTopY);
    ctx.lineTo(cx + topWidth / 2, cupTopY);
    ctx.lineTo(cx + bottomWidth / 2, cupBottomY);
    ctx.lineTo(cx - bottomWidth / 2, cupBottomY);
    ctx.closePath();
    ctx.clip();

    // 杯底白色
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // 飲品液體高度
    const liquidTopY = cupTopY + 14;
    ctx.fillStyle = this._getLiquidColor(drink);
    ctx.fillRect(cx - topWidth / 2, liquidTopY, topWidth, cupHeight);

    // 冰塊（扁平幾何方塊）
    const iceCount = ice === '正常' ? 4 : ice === '少冰' ? 3 : ice === '微冰' ? 1 : 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let i = 0; i < iceCount; i++) {
      const ix = cx - 22 + (i % 2) * 24;
      const iy = liquidTopY + 10 + Math.floor(i / 2) * 22;
      ctx.fillRect(ix, iy, 16, 16);
    }

    // 加料視覺表現
    if (Array.isArray(toppings) && toppings.length > 0) {
      toppings.forEach((t, tIdx) => {
        if (t.name.includes('珍珠') || t.name.includes('脆啵啵')) {
          ctx.fillStyle = t.name.includes('脆啵啵') ? '#FFF59D' : '#3E2723';
          for (let i = 0; i < 6; i++) {
            const px = cx - bottomWidth / 2 + 12 + i * 8;
            const py = cupBottomY - 10 - (tIdx * 7) - (i % 2) * 5;
            ctx.beginPath();
            ctx.arc(px, py, 3.8, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // 凍類 / 粉粿以方塊表示
          ctx.fillStyle = t.name.includes('綠茶')
            ? '#43A047'
            : t.name.includes('粉粿')
            ? '#FBC02D'
            : '#263238';
          for (let i = 0; i < 4; i++) {
            ctx.fillRect(cx - 22 + i * 12, cupBottomY - 16 - tIdx * 8, 9, 9);
          }
        }
      });
    }

    ctx.restore();

    // 杯身扁平外框
    ctx.strokeStyle = '#1B5E20';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - topWidth / 2, cupTopY);
    ctx.lineTo(cx + topWidth / 2, cupTopY);
    ctx.lineTo(cx + bottomWidth / 2, cupBottomY);
    ctx.lineTo(cx - bottomWidth / 2, cupBottomY);
    ctx.closePath();
    ctx.stroke();

    // 杯口封膜橫條
    ctx.fillStyle = '#2E7D32';
    ctx.fillRect(cx - topWidth / 2 - 5, cupTopY - 6, topWidth + 10, 9);

    // 容量標籤徽章
    ctx.fillStyle = '#FDD835';
    ctx.beginPath();
    ctx.arc(cx + topWidth / 2 - 2, cupTopY + 26, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1B5E20';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#1B5E20';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortSize = size === '單一規格' ? '1' : size === '家庭號' ? '家' : size;
    ctx.fillText(shortSize, cx + topWidth / 2 - 2, cupTopY + 27);
  }
}

class SuccessCanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 綠色圓形勾選底圖
    ctx.fillStyle = '#E8F5E9';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2E7D32';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 42, 0, Math.PI * 2);
    ctx.fill();

    // 黃色星芒裝飾
    const stars = [
      [w / 2 - 66, h / 2 - 30],
      [w / 2 + 68, h / 2 - 24],
      [w / 2 - 54, h / 2 + 38],
      [w / 2 + 60, h / 2 + 34]
    ];
    ctx.fillStyle = '#FBC02D';
    stars.forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // 白色打勾符號
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 18, h / 2 + 2);
    ctx.lineTo(w / 2 - 5, h / 2 + 16);
    ctx.lineTo(w / 2 + 20, h / 2 - 14);
    ctx.stroke();
  }
}

window.CanvasRenderers = {
  CanvasCupRenderer,
  SuccessCanvasRenderer
};
