export class EcommerceStoreTagInput {
  constructor(options = {}) {
    this.maxTags = options.maxTags ?? 8;
    this.suggestions = Array.isArray(options.suggestions)
      ? options.suggestions
      : ['javascript', 'typescript', 'accessibility', 'performance', 'design-system', 'analytics', 'automation', 'security', 'testing', 'responsive'];
    this.tags = [];
  }

  addTag(label) {
    const clean = String(label ?? '').trim();
    if (!clean) return { ok: false, reason: 'empty' };
    if (this.tags.length >= this.maxTags) return { ok: false, reason: 'max_reached' };
    const exists = this.tags.some((t) => t.toLowerCase() === clean.toLowerCase());
    if (exists) return { ok: false, reason: 'duplicate' };
    this.tags.push(clean);
    return { ok: true, tag: clean };
  }

  removeTag(index) {
    if (index < 0 || index >= this.tags.length) return null;
    const [removed] = this.tags.splice(index, 1);
    return removed;
  }

  filterSuggestions(query) {
    const q = String(query ?? '').trim().toLowerCase();
    return this.suggestions.filter((item) => {
      const already = this.tags.some((t) => t.toLowerCase() === item.toLowerCase());
      if (already) return false;
      return q === '' || item.toLowerCase().includes(q);
    });
  }

  getTags() {
    return this.tags.slice();
  }
}

export default EcommerceStoreTagInput;

if (typeof document !== 'undefined') {
  const widget = new EcommerceStoreTagInput({ maxTags: 8 });
  const chipsEl = document.getElementById('tag-chips');
  const inputEl = document.getElementById('tag-input');
  const listEl = document.getElementById('tag-suggestions');
  const counterEl = document.getElementById('tag-counter');
  const statusEl = document.getElementById('tag-status');

  const render = () => {
    const tags = widget.getTags();
    if (counterEl) counterEl.textContent = tags.length + ' / ' + widget.maxTags;
    if (chipsEl) {
      chipsEl.replaceChildren();
      tags.forEach((tag, idx) => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = tag;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = '×';
        btn.setAttribute('aria-label', 'Remove ' + tag);
        btn.addEventListener('click', () => { widget.removeTag(idx); render(); });
        chip.appendChild(btn);
        chipsEl.appendChild(chip);
      });
    }
    if (listEl) {
      listEl.replaceChildren();
      widget.filterSuggestions(inputEl?.value ?? '').forEach((s) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.textContent = s;
        li.addEventListener('click', () => {
          const res = widget.addTag(s);
          if (statusEl) statusEl.textContent = res.ok ? '' : 'Cannot add: ' + res.reason;
          if (inputEl) inputEl.value = '';
          render();
        });
        listEl.appendChild(li);
      });
    }
  };

  inputEl?.addEventListener('input', render);
  inputEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && inputEl.value.trim()) {
      e.preventDefault();
      const res = widget.addTag(inputEl.value);
      if (statusEl) statusEl.textContent = res.ok ? '' : 'Cannot add: ' + res.reason;
      if (res.ok) inputEl.value = '';
      render();
    } else if (e.key === 'Backspace' && inputEl.value === '' && widget.getTags().length > 0) {
      widget.removeTag(widget.getTags().length - 1);
      render();
    }
  });
  render();
}
