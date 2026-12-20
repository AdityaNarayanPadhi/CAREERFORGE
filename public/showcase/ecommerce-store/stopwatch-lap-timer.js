export class EcommerceStoreLapStopwatch {
  constructor(nowFn = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())) {
    this._now = nowFn;
    this.running = false;
    this.startTime = 0;
    this.elapsed = 0;
    this.lastLapTotal = 0;
    this.laps = [];
  }

  start() {
    if (this.running) return this;
    this.running = true;
    this.startTime = this._now();
    return this;
  }

  pause() {
    if (!this.running) return this;
    this.elapsed += this._now() - this.startTime;
    this.running = false;
    return this;
  }

  getElapsed() {
    return this.running ? this.elapsed + (this._now() - this.startTime) : this.elapsed;
  }

  recordLap() {
    const total = this.getElapsed();
    const split = total - this.lastLapTotal;
    this.lastLapTotal = total;
    const entry = { index: this.laps.length + 1, split, total };
    this.laps.push(entry);
    return entry;
  }

  reset() {
    this.running = false;
    this.startTime = 0;
    this.elapsed = 0;
    this.lastLapTotal = 0;
    this.laps = [];
    return this;
  }

  getLapStats() {
    if (this.laps.length === 0) {
      return { count: 0, fastest: null, slowest: null, average: 0 };
    }
    let fastest = this.laps[0];
    let slowest = this.laps[0];
    let sum = 0;
    for (const lap of this.laps) {
      sum += lap.split;
      if (lap.split < fastest.split) fastest = lap;
      if (lap.split > slowest.split) slowest = lap;
    }
    return {
      count: this.laps.length,
      fastest,
      slowest,
      average: sum / this.laps.length,
    };
  }
}

function formatMs(ms) {
  const safe = Math.max(0, Math.floor(ms));
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const rem = safe % 1000;
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0') + '.' + String(rem).padStart(3, '0');
}

export default EcommerceStoreLapStopwatch;

if (typeof document !== 'undefined') {
  const sw = new EcommerceStoreLapStopwatch();
  const displayEl = document.getElementById('sw-display');
  const lapsEl = document.getElementById('sw-laps');
  const statsEl = document.getElementById('sw-stats');
  let rafId = null;

  const renderLaps = () => {
    const stats = sw.getLapStats();
    if (statsEl) {
      statsEl.textContent = stats.count
        ? 'Laps: ' + stats.count + ' | Avg: ' + formatMs(stats.average)
        : 'No laps recorded yet';
    }
    if (!lapsEl) return;
    lapsEl.replaceChildren();
    sw.laps.slice().reverse().forEach((lap) => {
      const tr = document.createElement('tr');
      const tdIdx = document.createElement('td'); tdIdx.textContent = '#' + lap.index;
      const tdSplit = document.createElement('td'); tdSplit.textContent = formatMs(lap.split);
      const tdTotal = document.createElement('td'); tdTotal.textContent = formatMs(lap.total);
      const tdBadge = document.createElement('td');
      if (stats.count > 1 && lap.index === stats.fastest.index) {
        tdBadge.textContent = 'Fastest';
        tdBadge.className = 'badge-fast';
      } else if (stats.count > 1 && lap.index === stats.slowest.index) {
        tdBadge.textContent = 'Slowest';
        tdBadge.className = 'badge-slow';
      }
      tr.append(tdIdx, tdSplit, tdTotal, tdBadge);
      lapsEl.appendChild(tr);
    });
  };

  const tick = () => {
    if (displayEl) displayEl.textContent = formatMs(sw.getElapsed());
    if (sw.running) rafId = requestAnimationFrame(tick);
  };

  document.getElementById('sw-start')?.addEventListener('click', () => {
    sw.start();
    if (rafId) cancelAnimationFrame(rafId);
    tick();
  });
  document.getElementById('sw-pause')?.addEventListener('click', () => {
    sw.pause();
    if (displayEl) displayEl.textContent = formatMs(sw.getElapsed());
  });
  document.getElementById('sw-lap')?.addEventListener('click', () => {
    sw.recordLap();
    renderLaps();
  });
  document.getElementById('sw-reset')?.addEventListener('click', () => {
    sw.reset();
    if (displayEl) displayEl.textContent = '00:00.000';
    renderLaps();
  });
  renderLaps();
}
