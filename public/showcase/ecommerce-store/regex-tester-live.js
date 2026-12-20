export class EcommerceStoreRegexTester {
  constructor() {
    this.regex = null;
    this.lastError = null;
  }

  compilePattern(pattern, flags = 'g') {
    const safePattern = String(pattern ?? '');
    const safeFlags = String(flags ?? '').replace(/[^gimsuy]/g, '');
    if (!safePattern) {
      this.regex = null;
      this.lastError = null;
      return null;
    }
    try {
      this.regex = new RegExp(safePattern, safeFlags);
      this.lastError = null;
      return this.regex;
    } catch (err) {
      this.regex = null;
      this.lastError = err.message;
      return null;
    }
  }

  findMatches(text) {
    if (!this.regex) return [];
    const input = String(text ?? '');
    const flags = this.regex.flags;
    const isGlobal = flags.includes('g');
    const runner = new RegExp(this.regex.source, flags);
    const matches = [];
    let match;
    let safety = 0;
    while ((match = runner.exec(input)) !== null && safety < 500) {
      safety += 1;
      matches.push({
        text: match[0],
        index: match.index,
        end: match.index + match[0].length,
        groups: match.slice(1),
      });
      if (!isGlobal) break;
      if (match[0].length === 0) runner.lastIndex += 1;
    }
    return matches;
  }

  highlightMatches(text, matches) {
    const input = String(text ?? '');
    const list = Array.isArray(matches) ? matches : [];
    const segments = [];
    let cursor = 0;
    list.forEach((m, idx) => {
      if (m.index > cursor) {
        segments.push({ text: input.slice(cursor, m.index), isMatch: false });
      }
      if (m.end > m.index) {
        segments.push({ text: input.slice(m.index, m.end), isMatch: true, order: idx });
        cursor = m.end;
      }
    });
    if (cursor < input.length) {
      segments.push({ text: input.slice(cursor), isMatch: false });
    }
    return segments;
  }
}

export default EcommerceStoreRegexTester;

if (typeof document !== 'undefined') {
  const tester = new EcommerceStoreRegexTester();
  const patEl = document.getElementById('rx-pattern');
  const textEl = document.getElementById('rx-text');
  const errEl = document.getElementById('rx-error');
  const hlEl = document.getElementById('rx-highlight');
  const grpEl = document.getElementById('rx-groups');

  const getFlags = () =>
    Array.from(document.querySelectorAll('.rx-flags input:checked'))
      .map((el) => el.value)
      .join('');

  const update = () => {
    tester.compilePattern(patEl?.value ?? '', getFlags());
    if (errEl) {
      errEl.hidden = !tester.lastError;
      errEl.textContent = tester.lastError ?? '';
    }
    const text = textEl?.value ?? '';
    const matches = tester.findMatches(text);
    const segments = tester.highlightMatches(text, matches);

    if (hlEl) {
      hlEl.replaceChildren();
      segments.forEach((seg) => {
        if (!seg.isMatch) {
          hlEl.appendChild(document.createTextNode(seg.text));
        } else {
          const mark = document.createElement('mark');
          mark.className = seg.order % 2 === 0 ? 'm-even' : 'm-odd';
          mark.textContent = seg.text;
          hlEl.appendChild(mark);
        }
      });
    }

    if (grpEl) {
      grpEl.replaceChildren();
      matches.forEach((m, idx) => {
        const tr = document.createElement('tr');
        const tdI = document.createElement('td'); tdI.textContent = String(idx + 1);
        const tdM = document.createElement('td'); tdM.textContent = m.text;
        const tdPos = document.createElement('td'); tdPos.textContent = String(m.index);
        const tdG = document.createElement('td');
        m.groups.forEach((g) => {
          const pill = document.createElement('span');
          pill.className = 'pill';
          pill.textContent = g ?? '';
          tdG.appendChild(pill);
        });
        tr.append(tdI, tdM, tdPos, tdG);
        grpEl.appendChild(tr);
      });
    }
  };

  patEl?.addEventListener('input', update);
  textEl?.addEventListener('input', update);
  document.querySelectorAll('.rx-flags input').forEach((el) => el.addEventListener('change', update));
  update();
}
