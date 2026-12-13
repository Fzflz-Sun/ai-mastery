// Rich Content Renderer + Python/SQL/JSON/Bash/YAML Syntax Highlighter (AI Mastery)

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderInline(text = '') {
  let s = escapeHtml(text);
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, inner) => {
    codes.push(`<code class="inline-code">${inner}</code>`);
    return `\u0000CODE${codes.length - 1}\u0000`;
  });
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1 ↗</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codes[Number(i)]);
  return s;
}

export function renderParagraphs(text = '') {
  return String(text)
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p>${renderInline(p).replace(/\n/g, '<br/>')}</p>`)
    .join('');
}

const LANG_KEYWORDS = {
  python: /\b(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|self)\b/g,
  py: /\b(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|self)\b/g,
  bash: /\b(pip|uv|python|python3|vllm|git|curl|docker|nvidia-smi|export|huggingface-cli|pytest|uvicorn)\b/g,
  sql: /\b(SELECT|FROM|WHERE|CREATE|INDEX|USING|ORDER|BY|LIMIT|WITH|JOIN|ON|AS|VECTOR)\b/gi,
  javascript: /\b(const|let|var|function|return|if|else|for|while|async|await|import|export|default|try|catch|true|false|null)\b/g,
  json: /\b(true|false|null)\b/g
};

export function highlightCode(rawCode = '', lang = 'python') {
  const l = (lang || 'python').toLowerCase();
  let code = escapeHtml(rawCode);
  if (l === 'text' || l === 'plain') return code;

  const tokens = [];
  const mask = (cls, text) => {
    tokens.push(`<span class="${cls}">${text}</span>`);
    return `\u0001T${tokens.length - 1}\u0001`;
  };

  // Triple-quoted Python strings / docstrings
  if (l === 'python' || l === 'py') {
    code = code.replace(/&quot;&quot;&quot;[\s\S]*?&quot;&quot;&quot;/g, m => mask('tok-str', m));
    code = code.replace(/'''[\s\S]*?'''/g, m => mask('tok-str', m));
  }

  // Comments
  if (l === 'python' || l === 'py' || l === 'bash' || l === 'sh' || l === 'yaml' || l === 'yml') {
    code = code.replace(/#[^\n]*/g, m => mask('tok-cmt', m));
  } else if (l === 'sql') {
    code = code.replace(/--[^\n]*/g, m => mask('tok-cmt', m));
  } else {
    code = code.replace(/\/\*[\s\S]*?\*\//g, m => mask('tok-cmt', m));
    code = code.replace(/\/\/[^\n]*/g, m => mask('tok-cmt', m));
  }

  // Strings
  code = code.replace(/&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;/g, m => mask('tok-str', m));
  code = code.replace(/'(?:\\.|[^'\n])*?'/g, m => mask('tok-str', m));

  // Python decorators
  if (l === 'python' || l === 'py') {
    code = code.replace(/@[A-Za-z_][A-Za-z0-9_.]*/g, m => mask('tok-ann', m));
  }

  // YAML keys
  if (l === 'yaml' || l === 'yml') {
    code = code.replace(/^(\s*[a-zA-Z0-9_.-]+)(:)/gm, (_, k, c) => mask('tok-fn', k) + c);
  }

  // Keywords
  const kwRegex = LANG_KEYWORDS[l];
  if (kwRegex) {
    code = code.replace(kwRegex, m => mask('tok-kw', m));
  }

  // Common Python/PyTorch built-ins & classes
  if (l === 'python' || l === 'py') {
    code = code.replace(/\b(torch|nn|F|np|pd|Tensor|Module|Linear|MultiheadAttention|DataLoader|Dataset|AdamW|FastMCP|BaseModel|Field|Dict|List|Optional|Any|int|float|str|bool|len|range|enumerate|zip|print|sum|max|min)\b/g, m => mask('tok-type', m));
  }

  // Numbers
  code = code.replace(/\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b/g, m => mask('tok-num', m));

  code = code.replace(/\u0001T(\d+)\u0001/g, (_, i) => tokens[Number(i)]);
  return code;
}

export function renderCodeBlock(code, lang = 'python', title = '') {
  const id = 'code-' + Math.random().toString(36).slice(2, 9);
  return `
    <div class="code-block">
      <div class="code-header">
        <div class="code-header-left">
          <span class="code-lang-tag">${escapeHtml(lang || 'code')}</span>
          ${title ? `<span>${escapeHtml(title)}</span>` : ''}
        </div>
        <button class="btn-copy" data-copy-target="${id}">复制代码</button>
      </div>
      <pre class="code-pre" id="${id}"><code>${highlightCode(code, lang)}</code></pre>
    </div>
  `;
}

export function renderBlock(block) {
  if (!block || !block.type) return '';
  const bodyText = block.content ?? block.text ?? block.code ?? '';

  switch (block.type) {
    case 'text':
      return `<div class="prose">${renderParagraphs(bodyText)}</div>`;

    case 'code':
      return renderCodeBlock(block.content ?? block.code ?? '', block.lang || block.language || 'python', block.title || block.filename || '');

    case 'callout': {
      const variant = block.variant || block.style || block.kind || 'info';
      const defaultTitles = {
        enterprise: '🚀 生产工程实践',
        warning: '⚠️ 常见误区与避坑',
        danger: '🚨 生产级风险警示',
        book: '📚 权威延伸阅读',
        paper: '📄 核心里程碑论文',
        tip: '💡 直觉理解与学习心法',
        info: 'ℹ️ 核心原理拆解',
      };
      const title = block.title || defaultTitles[variant] || '要点提示';
      return `
        <div class="callout callout-${escapeHtml(variant)}">
          <div class="callout-title">${renderInline(title)}</div>
          <div class="callout-body prose">${renderParagraphs(bodyText)}</div>
        </div>
      `;
    }

    case 'diagram': {
      const diag = block.content ?? block.diagram ?? block.code ?? '';
      return `
        <div class="diagram-box">
          ${block.title ? `<div class="diagram-title">📐 ${escapeHtml(block.title)}</div>` : ''}
          <pre class="diagram-pre">${escapeHtml(diag)}</pre>
        </div>
      `;
    }

    case 'table': {
      const headers = block.headers || block.columns || [];
      const rows = block.rows || [];
      return `
        <div class="table-wrap">
          ${block.title ? `<div class="table-caption">📊 ${escapeHtml(block.title)}</div>` : ''}
          <table class="data-table">
            <thead><tr>${headers.map(h => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>
            <tbody>
              ${rows.map(r => `<tr>${r.map(cell => `<td>${renderInline(cell)}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    case 'list': {
      const tag = block.ordered ? 'ol' : 'ul';
      const items = (block.items || []).map(item => {
        if (typeof item === 'string') return `<li>${renderInline(item)}</li>`;
        const t = item.title ? `<strong>${renderInline(item.title)}</strong>：` : '';
        const d = renderInline(item.desc || item.description || item.content || '');
        return `<li>${t}${d}</li>`;
      }).join('');
      return `
        <div class="styled-list-wrap">
          ${block.title ? `<div class="styled-list-title">${renderInline(block.title)}</div>` : ''}
          <${tag} class="styled-list">${items}</${tag}>
        </div>
      `;
    }

    case 'qa': {
      const items = block.items || (block.q || block.question ? [{ q: block.q || block.question, a: block.a || block.answer }] : []);
      return `
        <div class="qa-list">
          ${items.map(it => `
            <details class="qa-item">
              <summary>💬 ${renderInline(it.q || it.question || '')}</summary>
              <div class="qa-answer prose">${renderParagraphs(it.a || it.answer || '')}</div>
            </details>
          `).join('')}
        </div>
      `;
    }

    case 'lab-link': {
      const labId = block.labId || 'grad-descent';
      const desc = block.desc || block.description || '亲手调参并观察模型内部机制';
      return `
        <div class="lab-cta-card">
          <div class="lab-cta-info">
            <h4>🔬 ${escapeHtml(block.title || 'AI 交互可视化实验室')}</h4>
            <p>${escapeHtml(desc)}</p>
          </div>
          <a class="btn btn-primary btn-sm" href="#/labs/${escapeHtml(labId)}">立即动手实验 →</a>
        </div>
      `;
    }

    default:
      return `<div class="prose">${renderParagraphs(bodyText)}</div>`;
  }
}

export function bindCopyButtons(root = document) {
  root.querySelectorAll('.btn-copy').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      const text = target.innerText;
      navigator.clipboard?.writeText(text).then(() => {
        const old = btn.textContent;
        btn.textContent = '已复制 ✓';
        setTimeout(() => { btn.textContent = old; }, 1500);
      }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        btn.textContent = '已复制 ✓';
        setTimeout(() => { btn.textContent = '复制代码'; }, 1500);
      });
    });
  });
}
