export class AgritechPrecisionFarmingMarkdownParser {
  escapeHtml(raw) {
    return String(raw ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  parseMarkdown(source) {
    const escaped = this.escapeHtml(source);
    const lines = escaped.split(/\r?\n/);
    const out = [];
    let inList = false;

    const formatInline = (text) =>
      text
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');

    for (const line of lines) {
      if (line.startsWith('- ')) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push('<li>' + formatInline(line.slice(2)) + '</li>');
        continue;
      }
      if (inList) { out.push('</ul>'); inList = false; }
      if (line.startsWith('### ')) out.push('<h3>' + formatInline(line.slice(4)) + '</h3>');
      else if (line.startsWith('## ')) out.push('<h2>' + formatInline(line.slice(3)) + '</h2>');
      else if (line.startsWith('# ')) out.push('<h1>' + formatInline(line.slice(2)) + '</h1>');
      else if (line.trim() === '') out.push('');
      else out.push('<p>' + formatInline(line) + '</p>');
    }
    if (inList) out.push('</ul>');
    return out.filter(Boolean).join('\n');
  }

  insertSnippet(syntax, currentText = '') {
    const prefix = currentText && !currentText.endsWith('\n') ? '\n' : '';
    return currentText + prefix + String(syntax ?? '');
  }

  renderSafe(container, source) {
    if (!container) return;
    container.replaceChildren();
    const lines = String(source ?? '').split(/\r?\n/);
    let listEl = null;

    const appendInline = (parent, text) => {
      const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
      for (const tok of tokens) {
        if (!tok) continue;
        if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
          const code = document.createElement('code');
          code.textContent = tok.slice(1, -1);
          parent.appendChild(code);
        } else if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
          const strong = document.createElement('strong');
          strong.textContent = tok.slice(2, -2);
          parent.appendChild(strong);
        } else if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
          const em = document.createElement('em');
          em.textContent = tok.slice(1, -1);
          parent.appendChild(em);
        } else {
          parent.appendChild(document.createTextNode(tok));
        }
      }
    };

    for (const line of lines) {
      if (line.startsWith('- ')) {
        if (!listEl) {
          listEl = document.createElement('ul');
          container.appendChild(listEl);
        }
        const li = document.createElement('li');
        appendInline(li, line.slice(2));
        listEl.appendChild(li);
        continue;
      }
      listEl = null;
      if (line.startsWith('### ')) {
        const el = document.createElement('h3'); appendInline(el, line.slice(4)); container.appendChild(el);
      } else if (line.startsWith('## ')) {
        const el = document.createElement('h2'); appendInline(el, line.slice(3)); container.appendChild(el);
      } else if (line.startsWith('# ')) {
        const el = document.createElement('h1'); appendInline(el, line.slice(2)); container.appendChild(el);
      } else if (line.trim() !== '') {
        const el = document.createElement('p'); appendInline(el, line); container.appendChild(el);
      }
    }
  }
}

export default AgritechPrecisionFarmingMarkdownParser;

if (typeof document !== 'undefined') {
  const parser = new AgritechPrecisionFarmingMarkdownParser();
  const input = document.getElementById('md-input');
  const preview = document.getElementById('md-preview');
  const sync = () => parser.renderSafe(preview, input?.value ?? '');
  input?.addEventListener('input', sync);
  document.querySelectorAll('.md-toolbar button').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!input) return;
      input.value = parser.insertSnippet(btn.dataset.snippet ?? '', input.value);
      sync();
    });
  });
  sync();
}
