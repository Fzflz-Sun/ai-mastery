// Rich Content Renderer + Bulletproof Single-Pass Syntax Highlighter (AI Mastery)

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Lightweight zero-dependency LaTeX math renderer (works 100% offline & in China, handles fractions/sub/sup/Greek/symbols)
const LATEX_SYMBOLS = {
  '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ', '\\Delta': 'Δ',
  '\\varepsilon': 'ε', '\\epsilon': 'ε', '\\zeta': 'ζ', '\\eta': 'η', '\\theta': 'θ',
  '\\lambda': 'λ', '\\mu': 'μ', '\\pi': 'π', '\\rho': 'ρ', '\\sigma': 'σ', '\\Sigma': 'Σ',
  '\\tau': 'τ', '\\phi': 'φ', '\\omega': 'ω', '\\Omega': 'Ω', '\\infty': '∞',
  '\\partial': '∂', '\\nabla': '∇', '\\sum': '∑', '\\prod': '∏', '\\int': '∫',
  '\\times': '×', '\\cdot': '·', '\\pm': '±', '\\mp': '∓', '\\div': '÷',
  '\\le': '≤', '\\leq': '≤', '\\ge': '≥', '\\geq': '≥', '\\neq': '≠', '\\ne': '≠',
  '\\approx': '≈', '\\equiv': '≡', '\\sim': '∼', '\\ll': '≪', '\\gg': '≫',
  '\\in': '∈', '\\notin': '∉', '\\subset': '⊂', '\\subseteq': '⊆', '\\mid': '∣',
  '\\to': '→', '\\rightarrow': '→', '\\leftarrow': '←', '\\Rightarrow': '⇒', '\\iff': '⇔',
  '\\dots': '…', '\\ldots': '…', '\\cdots': '⋯', '\\forall': '∀', '\\exists': '∃',
  '\\{': '{', '\\}': '}', '\\,': ' ', '\\;': ' ', '\\!': '', '\\quad': '  ', '\\left': '', '\\right': ''
};

function parseLatexExpr(raw) {
  let s = raw.trim();
  // Blackboard bold & calligraphic
  s = s.replace(/\\mathbb\{([A-Za-z])\}/g, (_, ch) => ({ R: 'ℝ', N: 'ℕ', Z: 'ℤ', E: '𝔼', P: 'ℙ' }[ch] || ch));
  s = s.replace(/\\mathcal\{([A-Za-z])\}/g, (_, ch) => ({ N: '𝒩', O: '𝒪', L: 'ℒ', D: '𝒟' }[ch] || ch));
  s = s.replace(/\\(?:text|mathrm|operatorname|mathbf|boldsymbol)\{([^{}]*)\}/g, '<span class="m-txt">$1</span>');
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');

  // Replace \frac{a}{b} (support up to 2 levels of nested braces)
  for (let pass = 0; pass < 3; pass++) {
    s = s.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g,
      '<span class="m-frac"><span class="m-num">$1</span><span class="m-den">$2</span></span>');
  }

  // Known LaTeX commands (longest first so \leq matches before \le)
  const keys = Object.keys(LATEX_SYMBOLS).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    s = s.split(k).join(LATEX_SYMBOLS[k]);
  }
  // Common math functions
  s = s.replace(/\\(log|exp|min|max|arg|sin|cos|tanh|softmax|mean|std|var)\b/g, '<span class="m-txt">$1</span>');

  // Superscripts and subscripts
  for (let pass = 0; pass < 2; pass++) {
    s = s.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>');
    s = s.replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>');
  }
  s = s.replace(/\^([A-Za-z0-9α-ωΔ+-])/g, '<sup>$1</sup>');
  s = s.replace(/_([A-Za-z0-9α-ωΔ+-])/g, '<sub>$1</sub>');

  // Clean stray grouping braces
  s = s.replace(/\{([^{}]*)\}/g, '$1');
  return s;
}

export function renderInline(text = '') {
  let s = escapeHtml(text);
  const protectedChunks = [];
  const hold = html => {
    protectedChunks.push(html);
    return `\uE000${protectedChunks.length - 1}\uE001`;
  };

  // 1. Inline code spans first
  s = s.replace(/`([^`]+)`/g, (_, inner) => hold(`<code class="inline-code">${inner}</code>`));
  // 2. Display math $$...$$
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => hold(`<div class="math-display">${parseLatexExpr(expr)}</div>`));
  // 3. Inline math $...$ (avoid matching currency like $40,000 ... $4,000)
  s = s.replace(/\$(?!\d[\d,]*(?:\s|$|[^\w\\^_=<>+\-*/()]))([^$\n\u4e00-\u9fa5]{1,120}?)\$/g, (full, expr) => {
    // Reject if clearly just plain money amount or trailing space
    if (/^\s|\s$/.test(expr) || /^\d[\d,.]*$/.test(expr)) return full;
    return hold(`<span class="math-inline">${parseLatexExpr(expr)}</span>`);
  });

  // 4. Markdown links, bold, italic
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1 ↗</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');

  // 5. Restore protected chunks
  s = s.replace(/\uE000(\d+)\uE001/g, (_, i) => protectedChunks[Number(i)]);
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

// Single-pass token-based syntax highlighter: scans left-to-right once, zero placeholders, impossible to corrupt text
const KEYWORDS_MAP = {
  python: 'False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|self',
  py: 'False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|self',
  bash: 'if|then|else|fi|for|do|done|while|pip|uv|python|python3|vllm|git|curl|docker|nvidia-smi|export|huggingface-cli|pytest|uvicorn|mcp',
  sh: 'if|then|else|fi|for|do|done|while|pip|uv|python|python3|vllm|git|curl|docker|nvidia-smi|export|huggingface-cli|pytest|uvicorn|mcp',
  sql: 'SELECT|FROM|WHERE|CREATE|INDEX|USING|ORDER|BY|LIMIT|WITH|JOIN|ON|AS|VECTOR|INSERT|INTO|VALUES|UPDATE|SET|DELETE|AND|OR|NOT|IN|GROUP|HAVING|DESC|ASC|DISTINCT|EXPLAIN|ANALYZE',
  javascript: 'const|let|var|function|return|if|else|for|while|async|await|import|export|default|try|catch|finally|throw|true|false|null|undefined',
  js: 'const|let|var|function|return|if|else|for|while|async|await|import|export|default|try|catch|finally|throw|true|false|null|undefined',
  json: 'true|false|null'
};

const PY_BUILTINS = 'torch|nn|F|np|pd|Tensor|Module|Linear|MultiheadAttention|DataLoader|Dataset|AdamW|FastMCP|BaseModel|Field|Dict|List|Optional|Any|int|float|str|bool|len|range|enumerate|zip|print|sum|max|min|sorted|set|dict|list|tuple|Exception|RuntimeError|ValueError';

function buildLangRegex(l) {
  const parts = [];
  const groups = [];

  // 1. Triple-quoted Python strings / docstrings first
  if (l === 'python' || l === 'py') {
    parts.push("(&quot;&quot;&quot;[\\s\\S]*?&quot;&quot;&quot;|'''[\\s\\S]*?''')");
    groups.push('tok-str');
  }

  // 2. Comments
  if (l === 'python' || l === 'py' || l === 'bash' || l === 'sh' || l === 'yaml' || l === 'yml') {
    parts.push('(#[^\\n]*)');
  } else if (l === 'sql') {
    parts.push('(\\/\\*[\\s\\S]*?\\*\\/|--[^\\n]*)');
  } else {
    parts.push('(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*)');
  }
  groups.push('tok-cmt');

  // 3. Quoted Strings
  parts.push("(&quot;(?:\\\\.|[^&\\n]|&(?!quot;))*?&quot;|'(?:\\\\.|[^'\\n])*?')");
  groups.push('tok-str');

  // 4. Pass-through HTML entities
  parts.push('(&(?:amp|lt|gt|quot);)');
  groups.push(null);

  // 5. Python decorators
  if (l === 'python' || l === 'py') {
    parts.push('(@[A-Za-z_][A-Za-z0-9_.]*)');
    groups.push('tok-ann');
  }

  // 6. YAML keys
  if (l === 'yaml' || l === 'yml') {
    parts.push('^([ \\t]*[A-Za-z0-9_.-]+)(?=\\s*:)');
    groups.push('tok-fn');
  }

  // 7. Keywords
  if (KEYWORDS_MAP[l]) {
    parts.push(`\\b(${KEYWORDS_MAP[l]})\\b`);
    groups.push('tok-kw');
  }

  // 8. Python built-ins / common AI types
  if (l === 'python' || l === 'py') {
    parts.push(`\\b(${PY_BUILTINS})\\b`);
    groups.push('tok-type');
  }

  // 9. Numbers
  parts.push('\\b(\\d+(?:\\.\\d+)?(?:e-?\\d+)?)\\b');
  groups.push('tok-num');

  const flags = l === 'sql' ? 'gim' : 'gm';
  return { regex: new RegExp(parts.join('|'), flags), groups };
}

const REGEX_CACHE = new Map();

export function highlightCode(rawCode = '', lang = 'python') {
  const l = (lang || 'python').toLowerCase();
  const code = escapeHtml(rawCode);
  if (l === 'text' || l === 'plain' || l === 'markdown' || l === 'md') return code;

  let entry = REGEX_CACHE.get(l);
  if (!entry) {
    entry = buildLangRegex(l);
    REGEX_CACHE.set(l, entry);
  }
  const { regex, groups } = entry;
  regex.lastIndex = 0;

  return code.replace(regex, (...args) => {
    const fullMatch = args[0];
    for (let i = 0; i < groups.length; i++) {
      if (args[i + 1] !== undefined) {
        const cls = groups[i];
        return cls ? `<span class="${cls}">${fullMatch}</span>` : fullMatch;
      }
    }
    return fullMatch;
  });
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
