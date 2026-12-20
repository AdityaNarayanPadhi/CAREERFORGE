export class EcommerceStoreJsonTree {
  constructor(container = null) {
    this.container = container;
    this.data = null;
    this.collapsedPaths = new Set();
    this.filterQuery = '';
    this.pathMap = new WeakMap();
    this.onCopyPath = null;
  }

  parseAndRender(jsonStr) {
    this.data = JSON.parse(String(jsonStr));
    if (this.container) {
      this._render();
    }
    return this.data;
  }

  toggleNode(nodePath) {
    if (this.collapsedPaths.has(nodePath)) {
      this.collapsedPaths.delete(nodePath);
    } else {
      this.collapsedPaths.add(nodePath);
    }
    if (this.container) {
      this._render();
    }
    return !this.collapsedPaths.has(nodePath);
  }

  expandAll() {
    this.collapsedPaths.clear();
    if (this.container) this._render();
  }

  collapseAll() {
    const collect = (val, p) => {
      if (val !== null && typeof val === 'object') {
        this.collapsedPaths.add(p);
        const entries = Array.isArray(val) ? val.map((v, i) => [String(i), v]) : Object.entries(val);
        for (const [k, v] of entries) {
          const childPath = Array.isArray(val) ? p + '[' + k + ']' : p + '.' + k;
          collect(v, childPath);
        }
      }
    };
    collect(this.data, '$');
    if (this.container) this._render();
  }

  filterKeys(query) {
    this.filterQuery = String(query ?? '').trim().toLowerCase();
    if (this.container) {
      this._render();
    }
    return this.filterQuery;
  }

  getJsonPath(node) {
    if (!node) return '$';
    if (typeof node === 'string') return node;
    return this.pathMap.get(node) ?? node.dataset?.path ?? '$';
  }

  _matchesQuery(key, value) {
    if (!this.filterQuery) return true;
    if (String(key).toLowerCase().includes(this.filterQuery)) return true;
    if (value !== null && typeof value === 'object') {
      const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
      return entries.some(([k, v]) => this._matchesQuery(k, v));
    }
    return String(value).toLowerCase().includes(this.filterQuery);
  }

  _createNodeElement(key, value, nodePath) {
    const wrapper = document.createElement('div');
    wrapper.className = 'jt-node';
    wrapper.setAttribute('role', 'treeitem');
    wrapper.dataset.path = nodePath;
    this.pathMap.set(wrapper, nodePath);

    const row = document.createElement('div');
    row.className = 'jt-row';
    const isObj = value !== null && typeof value === 'object';
    const isCollapsed = this.collapsedPaths.has(nodePath);

    if (isObj) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'jt-toggle';
      toggle.textContent = isCollapsed ? '+' : '-';
      toggle.setAttribute('aria-label', (isCollapsed ? 'Expand ' : 'Collapse ') + nodePath);
      toggle.addEventListener('click', () => this.toggleNode(nodePath));
      row.appendChild(toggle);
    }

    const keyEl = document.createElement('span');
    keyEl.className = 'jt-key';
    keyEl.textContent = key + ':';
    row.appendChild(keyEl);

    if (isObj) {
      const summary = document.createElement('span');
      const count = Array.isArray(value) ? value.length : Object.keys(value).length;
      summary.textContent = Array.isArray(value) ? 'Array(' + count + ')' : 'Object{' + count + '}';
      row.appendChild(summary);
    } else {
      const valEl = document.createElement('span');
      const type = value === null ? 'null' : typeof value;
      valEl.className = 'jt-val-' + type;
      valEl.textContent = type === 'string' ? JSON.stringify(value) : String(value);
      row.appendChild(valEl);
    }

    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'jt-path-pill';
    pill.textContent = 'Copy path';
    pill.addEventListener('click', () => {
      const p = this.getJsonPath(wrapper);
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(p).catch(() => {});
      }
      if (typeof this.onCopyPath === 'function') this.onCopyPath(p);
    });
    row.appendChild(pill);
    wrapper.appendChild(row);

    if (isObj && !isCollapsed) {
      const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
      for (const [k, v] of entries) {
        if (!this._matchesQuery(k, v)) continue;
        const childPath = Array.isArray(value) ? nodePath + '[' + k + ']' : nodePath + '.' + k;
        wrapper.appendChild(this._createNodeElement(k, v, childPath));
      }
    }
    return wrapper;
  }

  _render() {
    if (!this.container) return;
    this.container.replaceChildren();
    if (this.data === undefined) return;
    this.container.appendChild(this._createNodeElement('root', this.data, '$'));
  }
}

export default EcommerceStoreJsonTree;

if (typeof document !== 'undefined') {
  const input = document.getElementById('jt-input');
  const treeEl = document.getElementById('jt-tree');
  const errEl = document.getElementById('jt-error');
  const copiedEl = document.getElementById('jt-copied');
  const viewer = new EcommerceStoreJsonTree(treeEl);

  viewer.onCopyPath = () => {
    if (!copiedEl) return;
    copiedEl.hidden = false;
    setTimeout(() => { copiedEl.hidden = true; }, 1200);
  };

  const runParse = () => {
    try {
      viewer.parseAndRender(input?.value ?? '{}');
      if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    } catch (err) {
      if (errEl) { errEl.hidden = false; errEl.textContent = err.message; }
    }
  };

  document.getElementById('jt-parse')?.addEventListener('click', runParse);
  document.getElementById('jt-expand')?.addEventListener('click', () => viewer.expandAll());
  document.getElementById('jt-collapse')?.addEventListener('click', () => viewer.collapseAll());
  document.getElementById('jt-search')?.addEventListener('input', (e) => viewer.filterKeys(e.target.value));
  runParse();
}
