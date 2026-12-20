export class EcommerceStoreCsvParser {
  detectDelimiter(sample) {
    const text = String(sample ?? '');
    const firstLines = text.split(/\r?\n/).slice(0, 5).filter((l) => l.trim().length > 0);
    if (firstLines.length === 0) return ',';
    const candidates = [',', ';', '\t', '|'];
    let best = ',';
    let bestScore = -1;
    for (const d of candidates) {
      const counts = firstLines.map((line) => line.split(d).length - 1);
      const total = counts.reduce((a, b) => a + b, 0);
      const consistent = counts.every((c) => c === counts[0] && c > 0);
      const score = total + (consistent ? 10 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = d;
      }
    }
    return best;
  }

  parseCsv(raw, delimiter = null) {
    const text = String(raw ?? '').trim();
    if (!text) return [];
    const delim = delimiter && delimiter !== 'auto' ? delimiter : this.detectDelimiter(text);
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(field.trim());
        field = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && next === '\n') i++;
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field.trim());
      rows.push(row);
    }
    return rows;
  }

  inferColumnTypes(rows) {
    if (!Array.isArray(rows) || rows.length <= 1) return [];
    const headers = rows[0];
    const body = rows.slice(1);
    return headers.map((_, colIdx) => {
      const values = body.map((r) => String(r[colIdx] ?? '').trim()).filter((v) => v !== '');
      if (values.length === 0) return 'empty';
      if (values.every((v) => /^(true|false)$/i.test(v))) return 'boolean';
      if (values.every((v) => /^-?\d+(\.\d+)?$/.test(v))) return 'number';
      if (values.every((v) => /^\d{4}-\d{2}-\d{2}/.test(v))) return 'date';
      return 'string';
    });
  }
}

export default EcommerceStoreCsvParser;

if (typeof document !== 'undefined') {
  const parser = new EcommerceStoreCsvParser();
  const inputEl = document.getElementById('csv-input');
  const delimEl = document.getElementById('csv-delim');
  const detectedEl = document.getElementById('csv-detected');
  const tableEl = document.getElementById('csv-table');

  const render = () => {
    const raw = inputEl?.value ?? '';
    const choice = delimEl?.value ?? 'auto';
    const delim = choice === 'auto' ? parser.detectDelimiter(raw) : choice;
    if (detectedEl) {
      const label = delim === '\t' ? 'TAB' : JSON.stringify(delim);
      detectedEl.textContent = 'Delimiter: ' + label;
    }
    const rows = parser.parseCsv(raw, delim);
    const types = parser.inferColumnTypes(rows);
    if (!tableEl) return;
    tableEl.replaceChildren();
    if (rows.length === 0) return;

    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    rows[0].forEach((h, i) => {
      const th = document.createElement('th');
      th.textContent = h;
      const badge = document.createElement('span');
      badge.className = 'type-badge';
      badge.textContent = types[i] ?? 'string';
      th.appendChild(badge);
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    tableEl.appendChild(thead);

    const tbody = document.createElement('tbody');
    const expectedLen = rows[0].length;
    rows.slice(1).forEach((r) => {
      const tr = document.createElement('tr');
      if (r.length !== expectedLen) tr.className = 'malformed';
      for (let i = 0; i < expectedLen; i++) {
        const td = document.createElement('td');
        td.textContent = r[i] ?? '';
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    });
    tableEl.appendChild(tbody);
  };

  document.getElementById('csv-parse')?.addEventListener('click', render);
  document.getElementById('csv-sample')?.addEventListener('click', () => {
    if (inputEl) inputEl.value = 'sku;title;qty;inStock\nA-1;Widget;12;true\nB-2;Gadget;0;false\nC-3;Tool;5';
    render();
  });
  delimEl?.addEventListener('change', render);
  render();
}
