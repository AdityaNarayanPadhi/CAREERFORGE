export class EcommerceStoreSortableList {
  constructor(items = ['Hero Banner', 'Feature Grid', 'Pricing Table', 'Testimonials', 'Footer CTA'], listEl = null) {
    this.items = items.slice();
    this.listEl = listEl;
    this.dragFromIdx = null;
    this.onChange = null;
  }

  moveItem(fromIdx, toIdx) {
    const n = this.items.length;
    if (fromIdx < 0 || fromIdx >= n || toIdx < 0 || toIdx >= n || fromIdx === toIdx) {
      return this.getOrder();
    }
    const [moved] = this.items.splice(fromIdx, 1);
    this.items.splice(toIdx, 0, moved);
    if (this.listEl) this._render();
    if (typeof this.onChange === 'function') this.onChange(this.getOrder());
    return this.getOrder();
  }

  getOrder() {
    return this.items.slice();
  }

  bindDragAndKeyboard() {
    if (!this.listEl) return;
    this._render();
  }

  _render() {
    if (!this.listEl) return;
    this.listEl.replaceChildren();
    this.items.forEach((label, idx) => {
      const li = document.createElement('li');
      li.className = 'dl-item';
      li.draggable = true;
      li.tabIndex = 0;
      li.dataset.index = String(idx);

      const grip = document.createElement('span');
      grip.className = 'dl-grip';
      grip.textContent = '::';

      const title = document.createElement('span');
      title.className = 'dl-title';
      title.textContent = label;

      const up = document.createElement('button');
      up.type = 'button';
      up.textContent = '↑';
      up.disabled = idx === 0;
      up.setAttribute('aria-label', 'Move ' + label + ' up');
      up.addEventListener('click', () => this.moveItem(idx, idx - 1));

      const down = document.createElement('button');
      down.type = 'button';
      down.textContent = '↓';
      down.disabled = idx === this.items.length - 1;
      down.setAttribute('aria-label', 'Move ' + label + ' down');
      down.addEventListener('click', () => this.moveItem(idx, idx + 1));

      li.addEventListener('dragstart', () => {
        this.dragFromIdx = idx;
        li.classList.add('dragging');
      });
      li.addEventListener('dragend', () => {
        li.classList.remove('dragging');
        this.dragFromIdx = null;
      });
      li.addEventListener('dragover', (e) => {
        e.preventDefault();
        li.classList.add('drop-target');
      });
      li.addEventListener('dragleave', () => li.classList.remove('drop-target'));
      li.addEventListener('drop', (e) => {
        e.preventDefault();
        li.classList.remove('drop-target');
        if (this.dragFromIdx !== null) this.moveItem(this.dragFromIdx, idx);
      });
      li.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' && idx > 0) { e.preventDefault(); this.moveItem(idx, idx - 1); }
        if (e.key === 'ArrowDown' && idx < this.items.length - 1) { e.preventDefault(); this.moveItem(idx, idx + 1); }
      });

      li.append(grip, title, up, down);
      this.listEl.appendChild(li);
    });
  }
}

export default EcommerceStoreSortableList;

if (typeof document !== 'undefined') {
  const listEl = document.getElementById('dl-list');
  const orderEl = document.getElementById('dl-order');
  const sorter = new EcommerceStoreSortableList(undefined, listEl);
  const sync = (order) => { if (orderEl) orderEl.textContent = JSON.stringify(order); };
  sorter.onChange = sync;
  sorter.bindDragAndKeyboard();
  sync(sorter.getOrder());
}
