export class EcommerceStorePasswordMeter {
  computeEntropyBits(pwd) {
    const s = String(pwd ?? '');
    if (s.length === 0) return 0;
    let pool = 0;
    if (/[a-z]/.test(s)) pool += 26;
    if (/[A-Z]/.test(s)) pool += 26;
    if (/\d/.test(s)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(s)) pool += 32;
    if (pool === 0) pool = 26;
    return Number((s.length * Math.log2(pool)).toFixed(2));
  }

  detectWeakPatterns(pwd) {
    const s = String(pwd ?? '');
    const warnings = [];
    const lower = s.toLowerCase();
    const common = ['password', '123456', 'qwerty', 'admin', 'letmein'];
    if (common.some((w) => lower.includes(w))) {
      warnings.push('Contains a common dictionary word or sequence.');
    }
    if (/(.)\1{2,}/.test(s)) {
      warnings.push('Contains repeated consecutive characters.');
    }
    if (s.length > 0 && s.length < 8) {
      warnings.push('Too short (minimum 8 characters recommended).');
    }
    return warnings;
  }

  estimateCrackTime(bits) {
    const b = Math.max(0, Number(bits) || 0);
    // Assume 1e10 guesses/sec offline GPU rig
    const seconds = Math.pow(2, Math.min(b, 200)) / 1e10;
    if (seconds < 1) return 'Instant';
    if (seconds < 60) return Math.round(seconds) + ' seconds';
    if (seconds < 3600) return Math.round(seconds / 60) + ' minutes';
    if (seconds < 86400) return Math.round(seconds / 3600) + ' hours';
    if (seconds < 31536000) return Math.round(seconds / 86400) + ' days';
    const years = seconds / 31536000;
    return years > 1e6 ? 'Centuries+' : Math.round(years) + ' years';
  }
}

export default EcommerceStorePasswordMeter;

if (typeof document !== 'undefined') {
  const meter = new EcommerceStorePasswordMeter();
  const input = document.getElementById('pw-input');
  const toggle = document.getElementById('pw-toggle');
  const bars = document.getElementById('pw-bars');
  const entropyEl = document.getElementById('pw-entropy');
  const crackEl = document.getElementById('pw-crack');
  const checksEl = document.getElementById('pw-checks');
  const warningsEl = document.getElementById('pw-warnings');

  const update = () => {
    const pwd = input?.value ?? '';
    const bits = meter.computeEntropyBits(pwd);
    const warnings = meter.detectWeakPatterns(pwd);
    const tier = pwd.length === 0 ? 0 : bits < 28 ? 1 : bits < 40 ? 2 : bits < 56 ? 3 : bits < 72 ? 4 : 5;
    if (bars) bars.dataset.tier = String(tier);
    if (entropyEl) entropyEl.textContent = bits + ' bits';
    if (crackEl) crackEl.textContent = 'Est. crack: ' + meter.estimateCrackTime(bits);
    if (checksEl) {
      checksEl.replaceChildren();
      [
        ['At least 12 characters', pwd.length >= 12],
        ['Uppercase & lowercase letters', /[a-z]/.test(pwd) && /[A-Z]/.test(pwd)],
        ['Includes a number', /\d/.test(pwd)],
        ['Includes a symbol', /[^a-zA-Z0-9]/.test(pwd)],
      ].forEach(([label, ok]) => {
        const li = document.createElement('li');
        li.className = ok ? 'pass' : 'fail';
        li.textContent = (ok ? '✓ ' : '○ ') + label;
        checksEl.appendChild(li);
      });
    }
    if (warningsEl) {
      warningsEl.textContent = warnings.join(' ');
    }
  };

  toggle?.addEventListener('click', () => {
    if (!input) return;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    toggle.textContent = isHidden ? 'Hide' : 'Show';
  });
  input?.addEventListener('input', update);
  update();
}
