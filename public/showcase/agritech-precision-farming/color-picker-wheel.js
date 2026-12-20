export class AgritechPrecisionFarmingColorPicker {
  constructor() {
    this.swatches = ['#21c45d'];
  }

  hslToRgb(h, s, l) {
    const hue = ((Number(h) % 360) + 360) % 360;
    const sat = Math.max(0, Math.min(100, Number(s))) / 100;
    const lig = Math.max(0, Math.min(100, Number(l))) / 100;
    const c = (1 - Math.abs(2 * lig - 1)) * sat;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = lig - c / 2;
    let r1 = 0, g1 = 0, b1 = 0;
    if (hue < 60) { r1 = c; g1 = x; }
    else if (hue < 120) { r1 = x; g1 = c; }
    else if (hue < 180) { g1 = c; b1 = x; }
    else if (hue < 240) { g1 = x; b1 = c; }
    else if (hue < 300) { r1 = x; b1 = c; }
    else { r1 = c; b1 = x; }
    return {
      r: Math.round((r1 + m) * 255),
      g: Math.round((g1 + m) * 255),
      b: Math.round((b1 + m) * 255),
    };
  }

  rgbToHex(r, g, b) {
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(Number(v))));
    return '#' + [clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  hexToRgb(hex) {
    const clean = String(hex ?? '').replace('#', '').trim();
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
    };
  }

  exportCssVars() {
    const lines = this.swatches.map((hex, i) => '  --swatch-' + (i + 1) + ': ' + hex + ';');
    return ':root {\n' + lines.join('\n') + '\n}';
  }
}

export default AgritechPrecisionFarmingColorPicker;

if (typeof document !== 'undefined') {
  const picker = new AgritechPrecisionFarmingColorPicker();
  const hEl = document.getElementById('cp-h');
  const sEl = document.getElementById('cp-s');
  const lEl = document.getElementById('cp-l');
  const swatchEl = document.getElementById('cp-swatch');
  const hexEl = document.getElementById('cp-hex');
  const rgbEl = document.getElementById('cp-rgb');
  const hslEl = document.getElementById('cp-hsl');
  const stripEl = document.getElementById('cp-strip');
  const varsEl = document.getElementById('cp-cssvars');
  let currentHex = '#21c45d';

  const renderSwatches = () => {
    if (stripEl) {
      stripEl.replaceChildren();
      picker.swatches.forEach((hex) => {
        const div = document.createElement('div');
        div.className = 'cp-mini';
        div.style.background = hex;
        div.title = hex;
        stripEl.appendChild(div);
      });
    }
    if (varsEl) varsEl.textContent = picker.exportCssVars();
  };

  const update = () => {
    const h = Number(hEl?.value ?? 142);
    const s = Number(sEl?.value ?? 71);
    const l = Number(lEl?.value ?? 45);
    const hv = document.getElementById('h-val'); if (hv) hv.textContent = String(h);
    const sv = document.getElementById('s-val'); if (sv) sv.textContent = String(s);
    const lv = document.getElementById('l-val'); if (lv) lv.textContent = String(l);
    const { r, g, b } = picker.hslToRgb(h, s, l);
    currentHex = picker.rgbToHex(r, g, b);
    if (swatchEl) swatchEl.style.background = currentHex;
    if (hexEl) hexEl.textContent = currentHex;
    if (rgbEl) rgbEl.textContent = 'rgb(' + r + ', ' + g + ', ' + b + ')';
    if (hslEl) hslEl.textContent = 'hsl(' + h + ', ' + s + '%, ' + l + '%)';
  };

  document.getElementById('cp-save')?.addEventListener('click', () => {
    if (!picker.swatches.includes(currentHex)) picker.swatches.push(currentHex);
    renderSwatches();
  });

  [hEl, sEl, lEl].forEach((el) => el?.addEventListener('input', update));
  update();
  renderSwatches();
}
