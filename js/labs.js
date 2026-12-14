// 5 Interactive AI Visual Labs (Light & Dark Theme Aware)
import { escapeHtml } from './renderer.js?v=2';

const LABS = [
  { id: 'grad-descent', icon: '📉', title: '梯度下降与优化器实验室' },
  { id: 'self-attention', icon: '🧠', title: 'Transformer Self-Attention 演示器' },
  { id: 'llm-sampling', icon: '🎲', title: 'LLM 采样 (Temp/Top-K/Top-P)' },
  { id: 'rag-agent-trace', icon: '🤖', title: 'RAG + MCP Agent 执行链路模拟' },
  { id: 'vram-calc', icon: '🖥️', title: 'LLM GPU 显存与吞吐估算器' },
];

export function renderLabsView(container, activeLabId = 'grad-descent') {
  const currentId = LABS.some(l => l.id === activeLabId) ? activeLabId : 'grad-descent';

  container.innerHTML = `
    <div class="article-wrap" style="max-width:1000px;">
      <div style="margin-bottom:18px;">
        <h1 style="margin:0 0 6px;font-size:1.7rem;">🔬 AI 核心原理交互可视化实验室</h1>
        <p style="margin:0;color:var(--text-muted);font-size:0.92rem;">亲手调参感受学习率震荡、透视 Self-Attention 权重分配、体验解码采样分布、追踪 RAG/MCP 链路与精算 GPU 显存。</p>
      </div>
      <div class="labs-tabs">
        ${LABS.map(l => `
          <button class="lab-tab-btn ${l.id === currentId ? 'active' : ''}" data-lab="${l.id}">
            ${l.icon} ${escapeHtml(l.title)}
          </button>
        `).join('')}
      </div>
      <div class="lab-stage" id="lab-stage"></div>
    </div>
  `;

  container.querySelectorAll('.lab-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => { location.hash = `#/labs/${btn.dataset.lab}`; });
  });

  const stage = container.querySelector('#lab-stage');
  if (currentId === 'grad-descent') mountGradDescentLab(stage);
  else if (currentId === 'self-attention') mountAttentionLab(stage);
  else if (currentId === 'llm-sampling') mountSamplingLab(stage);
  else if (currentId === 'rag-agent-trace') mountRagAgentLab(stage);
  else if (currentId === 'vram-calc') mountVramCalcLab(stage);
}

/* ==========================================================================
   Lab 1: Gradient Descent & Optimizer (SGD vs Momentum vs Adam)
   ========================================================================== */
function mountGradDescentLab(stage) {
  // Non-convex 1D loss: L(w) = 0.08*w^4 - 0.55*w^2 + 0.18*w + 2.2
  const loss = w => 0.08 * w ** 4 - 0.55 * w ** 2 + 0.18 * w + 2.2;
  const grad = w => 0.32 * w ** 3 - 1.1 * w + 0.18;

  const state = { lr: 0.15, opt: 'adam', w: 2.9, v: 0, m: 0, s: 0, t: 0, path: [2.9] };

  function stepOnce() {
    const g = grad(state.w);
    state.t++;
    if (state.opt === 'sgd') {
      state.w -= state.lr * g;
    } else if (state.opt === 'momentum') {
      state.v = 0.85 * state.v + state.lr * g;
      state.w -= state.v;
    } else {
      const b1 = 0.9, b2 = 0.999, eps = 1e-8;
      state.m = b1 * state.m + (1 - b1) * g;
      state.s = b2 * state.s + (1 - b2) * g * g;
      const mh = state.m / (1 - Math.pow(b1, state.t));
      const sh = state.s / (1 - Math.pow(b2, state.t));
      state.w -= state.lr * mh / (Math.sqrt(sh) + eps);
    }
    state.w = Math.max(-3.6, Math.min(3.6, state.w));
    state.path.push(state.w);
    if (state.path.length > 50) state.path.shift();
    render();
  }

  function draw(canvas) {
    if (!canvas) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const dpr = window.devicePixelRatio || 1;
    const cw = canvas.clientWidth, ch = 260;
    canvas.width = cw * dpr; canvas.height = ch * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cw, ch);

    const xToPx = w => 36 + ((w + 3.5) / 7.0) * (cw - 72);
    const yToPx = y => ch - 28 - ((y - 0.6) / 4.2) * (ch - 52);

    // Axis
    ctx.strokeStyle = isDark ? '#26324d' : '#dbe3ee';
    ctx.lineWidth = 1;
    for (let y = 1; y <= 4; y++) {
      const py = yToPx(y);
      ctx.beginPath(); ctx.moveTo(30, py); ctx.lineTo(cw - 24, py); ctx.stroke();
    }

    // Loss curve
    ctx.strokeStyle = isDark ? '#818cf8' : '#4f46e5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const w = -3.4 + (6.8 * i) / 200;
      const px = xToPx(w), py = yToPx(loss(w));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Path
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    state.path.forEach((w, i) => {
      const px = xToPx(w), py = yToPx(loss(w));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Current ball
    const bx = xToPx(state.w), by = yToPx(loss(state.w));
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

    // Labels
    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
    ctx.font = '11px monospace';
    ctx.fillText('局部极小值 (右侧凹坑)', xToPx(1.2), yToPx(1.1));
    ctx.fillText('全局最小值 (左侧更深凹坑)', xToPx(-2.6), yToPx(0.8));
  }

  function render() {
    const curL = loss(state.w);
    const curG = grad(state.w);
    stage.innerHTML = `
      <h3 style="margin:0 0 6px;">📉 梯度下降、学习率与优化器 (SGD / Momentum / Adam) 动态实验室</h3>
      <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">观察不同优化器和学习率（Learning Rate）如何在非凸损失曲面 <code>L(w)</code> 上寻找最小值：试试将 LR 调大看震荡发散，或用 Momentum 冲出局部极小值！</p>
      <div class="lab-controls">
        <select id="gd-opt" class="filter-select">
          <option value="sgd" ${state.opt === 'sgd' ? 'selected' : ''}>SGD (纯一阶梯度)</option>
          <option value="momentum" ${state.opt === 'momentum' ? 'selected' : ''}>SGD + Momentum (惯性动量 β=0.85)</option>
          <option value="adam" ${state.opt === 'adam' ? 'selected' : ''}>Adam (一阶动量 + 二阶自适应步长)</option>
        </select>
        <div class="slider-group">
          <label><span>学习率 LR</span><span>${state.lr.toFixed(2)}</span></label>
          <input type="range" id="gd-lr" min="0.02" max="1.1" step="0.02" value="${state.lr}" />
        </div>
        <button class="btn btn-primary btn-sm" id="gd-step">单步更新 (1 Step)</button>
        <button class="btn btn-secondary btn-sm" id="gd-step5">连续迭代 5 步</button>
        <button class="btn btn-ghost btn-sm" id="gd-reset">重置起点 (w=2.9)</button>
      </div>
      <canvas id="gd-canvas" class="lab-canvas"></canvas>
      <div class="callout callout-info" style="margin-top:12px;">
        <div class="callout-title">Step #${state.t} 参数监控：w = ${state.w.toFixed(4)} | Loss = ${curL.toFixed(4)} | 梯度 ∂L/∂w = ${curG.toFixed(4)}</div>
        <div class="callout-body"><p>${Math.abs(curG) < 0.05 ? '🎯 梯度接近 0，已收敛至驻点（注意检查是否停在右侧局部极小值，还是到达左侧更低全局最小值！）。' : curL > 4.2 ? '⚠️ 损失剧烈反弹！学习率过高导致步子迈太大，产生梯度爆炸/震荡。' : '梯度为正时向左移动（减小 w），梯度为负时向右移动（增大 w）。'}</p></div>
      </div>
    `;
    draw(stage.querySelector('#gd-canvas'));
    stage.querySelector('#gd-opt').onchange = e => { state.opt = e.target.value; render(); };
    stage.querySelector('#gd-lr').oninput = e => { state.lr = parseFloat(e.target.value); render(); };
    stage.querySelector('#gd-step').onclick = stepOnce;
    stage.querySelector('#gd-step5').onclick = () => { for (let i = 0; i < 5; i++) stepOnce(); };
    stage.querySelector('#gd-reset').onclick = () => mountGradDescentLab(stage);
  }
  render();
}

/* ==========================================================================
   Lab 2: Transformer Self-Attention Weight Visualizer
   ========================================================================== */
function mountAttentionLab(stage) {
  const PRESETS = {
    pronoun: {
      name: '指代消歧（经典 Transformer 例子）',
      tokens: ['The', 'animal', 'didn\'t', 'cross', 'the', 'street', 'because', 'it', 'was', 'tired'],
      // Hand-crafted realistic Q/K attention score matrix (row=query, col=key)
      focus: 7,
      weightsFor: q => {
        if (q === 7) return [0.02, 0.56, 0.03, 0.04, 0.02, 0.09, 0.05, 0.07, 0.03, 0.09];
        if (q === 9) return [0.02, 0.34, 0.03, 0.05, 0.01, 0.04, 0.06, 0.35, 0.05, 0.05];
        if (q === 3) return [0.03, 0.28, 0.14, 0.12, 0.03, 0.30, 0.02, 0.03, 0.02, 0.03];
        return Array.from({ length: 10 }, (_, j) => j === q ? 0.42 : Math.abs(j - q) === 1 ? 0.18 : 0.03);
      },
      explain: '当 Query 词是 "it" 时，因为句尾是 "tired"，Self-Attention 的高权重会自动聚焦到 "animal" (0.56) 而非 "street" (0.09)！这就是上下文动态语义表示的魔法。'
    },
    causal: {
      name: 'GPT Decoder 因果掩码 (Causal Mask)',
      tokens: ['用户', '问', 'Transformer', '为什么', '快', '？'],
      focus: 4,
      causal: true,
      weightsFor: q => {
        const raw = [0.12, 0.10, 0.48, 0.18, 0.12, 0.0];
        const masked = raw.map((v, j) => j <= q ? (j === q ? 0.24 : v + 0.05) : 0);
        const s = masked.reduce((a, b) => a + b, 0) || 1;
        return masked.map(v => v / s);
      },
      explain: '自回归大语言模型（GPT / Llama / DeepSeek）在计算 Softmax(QKᵀ/√dₖ + Mask) 时，把未来位置 (j > i) 设为 -∞，经过 Softmax 后权重严格为 0，确保预测下一个 Token 时不会"偷看未来"！'
    }
  };

  let curPreset = 'pronoun';
  let qIdx = PRESETS[curPreset].focus;

  function render() {
    const p = PRESETS[curPreset];
    const wRaw = p.weightsFor(qIdx);
    const sum = wRaw.reduce((a, b) => a + b, 0);
    const probs = wRaw.map(v => v / sum);

    stage.innerHTML = `
      <h3 style="margin:0 0 6px;">🧠 Transformer Self-Attention 权重交互演示器</h3>
      <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">公式：<code>Attention(Q,K,V) = Softmax(Q·Kᵀ / √dₖ + Mask) · V</code>。点击任意词作为当前 <strong>Query</strong>，观察它对所有 <strong>Key</strong> 词的注意力分配！</p>

      <div class="lab-controls">
        ${Object.entries(PRESETS).map(([k, v]) => `
          <button class="btn ${k === curPreset ? 'btn-primary' : 'btn-secondary'} btn-sm" data-preset="${k}">${escapeHtml(v.name)}</button>
        `).join('')}
      </div>

      <div class="lab-panel" style="margin-bottom:14px;">
        <h4>1. 选择 Query Token（当前焦点词：<code>${escapeHtml(p.tokens[qIdx])}</code>）</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${p.tokens.map((tok, i) => `
            <button class="attn-token-btn ${i === qIdx ? 'active' : ''}" data-q="${i}">${escapeHtml(tok)}</button>
          `).join('')}
        </div>
      </div>

      <div class="lab-panel">
        <h4>2. 对每个 Key Token 的注意力权重分布（和为 100%）</h4>
        ${p.tokens.map((tok, i) => {
          const pct = (probs[i] * 100).toFixed(1);
          const masked = p.causal && i > qIdx;
          return `
            <div class="prob-row ${masked ? 'masked' : ''}">
              <span>${escapeHtml(tok)} ${masked ? '(Mask)' : ''}</span>
              <div class="prob-bar-bg"><div class="prob-bar-fill" style="width:${pct}%"></div></div>
              <span>${masked ? '0.0% (-∞)' : pct + '%'}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div class="callout callout-tip" style="margin-top:14px;">
        <div class="callout-title">💡 直觉洞察</div>
        <div class="callout-body"><p>${escapeHtml(p.explain)}</p></div>
      </div>
    `;

    stage.querySelectorAll('[data-preset]').forEach(b => {
      b.onclick = () => { curPreset = b.dataset.preset; qIdx = PRESETS[curPreset].focus; render(); };
    });
    stage.querySelectorAll('[data-q]').forEach(b => {
      b.onclick = () => { qIdx = Number(b.dataset.q); render(); };
    });
  }
  render();
}

/* ==========================================================================
   Lab 3: LLM Decoding Sampling (Temperature / Top-K / Top-P)
   ========================================================================== */
function mountSamplingLab(stage) {
  const TOKENS = [
    { tok: 'Transformer', logit: 4.8 },
    { tok: '深度学习', logit: 4.1 },
    { tok: '注意力', logit: 3.5 },
    { tok: '神经网络', logit: 2.8 },
    { tok: '向量', logit: 2.0 },
    { tok: '算法', logit: 1.4 },
    { tok: '香蕉', logit: -0.6 },
    { tok: '宇宙飞船', logit: -1.3 }
  ];

  const state = { temp: 0.8, topK: 5, topP: 0.9, sampled: null };

  function compute() {
    const t = Math.max(0.05, state.temp);
    const scaled = TOKENS.map(x => ({ ...x, z: x.logit / t }));
    const maxZ = Math.max(...scaled.map(x => x.z));
    const exps = scaled.map(x => ({ ...x, e: Math.exp(x.z - maxZ) }));
    const sumE = exps.reduce((a, b) => a + b.e, 0);
    const sorted = exps.map(x => ({ ...x, rawP: x.e / sumE })).sort((a, b) => b.rawP - a.rawP);

    // Apply Top-K then Top-P
    let cum = 0;
    const filtered = sorted.map((x, idx) => {
      const passK = idx < state.topK;
      const passP = idx === 0 || cum < state.topP;
      if (passK && passP) cum += x.rawP;
      return { ...x, kept: passK && passP };
    });

    const keptSum = filtered.filter(x => x.kept).reduce((a, b) => a + b.rawP, 0) || 1;
    return filtered.map(x => ({ ...x, finalP: x.kept ? x.rawP / keptSum : 0 }));
  }

  function render() {
    const dist = compute();
    const entropy = -dist.reduce((acc, x) => x.finalP > 0 ? acc + x.finalP * Math.log2(x.finalP) : acc, 0);

    stage.innerHTML = `
      <h3 style="margin:0 0 6px;">🎲 LLM 解码采样实验室：Temperature / Top-K / Top-P</h3>
      <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">假设提示词是 <code>"大语言模型的核心架构是 ____"</code>。拖动下方滑块，实时观察 Softmax 概率分布的陡峭/平缓变化与截断机制！</p>

      <div class="lab-controls">
        <div class="slider-group">
          <label><span>Temperature 温度</span><span>${state.temp.toFixed(2)}</span></label>
          <input type="range" id="sp-temp" min="0.1" max="2.0" step="0.05" value="${state.temp}" />
        </div>
        <div class="slider-group">
          <label><span>Top-K 保留候选数</span><span>${state.topK}</span></label>
          <input type="range" id="sp-k" min="1" max="8" step="1" value="${state.topK}" />
        </div>
        <div class="slider-group">
          <label><span>Top-P (Nucleus)</span><span>${state.topP.toFixed(2)}</span></label>
          <input type="range" id="sp-p" min="0.1" max="1.0" step="0.05" value="${state.topP}" />
        </div>
        <button class="btn btn-primary btn-sm" id="sp-sample">🎯 采样下一个 Token</button>
      </div>

      ${state.sampled ? `<div class="callout callout-tip"><div class="callout-title">本次随机采样输出 Token：<code>${escapeHtml(state.sampled)}</code></div></div>` : ''}

      <div class="lab-panel">
        <h4>重归一化后的候选词最终概率分布（分布熵 Entropy = ${entropy.toFixed(2)} bits）</h4>
        ${dist.map(d => `
          <div class="prob-row ${d.kept ? '' : 'masked'}">
            <span>${escapeHtml(d.tok)}</span>
            <div class="prob-bar-bg"><div class="prob-bar-fill" style="width:${(d.finalP * 100).toFixed(1)}%"></div></div>
            <span>${d.kept ? (d.finalP * 100).toFixed(1) + '%' : '被截断'}</span>
          </div>
        `).join('')}
      </div>

      <div class="callout callout-enterprise" style="margin-top:12px;">
        <div class="callout-title">🚀 工程调参法则</div>
        <div class="callout-body"><p>代码生成、SQL 生成、RAG 事实抽取、JSON 结构化输出建议 <strong>Temperature = 0 ~ 0.2</strong>（低熵确定性高）；创意写作与头脑风暴设 <strong>0.7 ~ 1.0 + Top-P 0.9</strong>（注意 Temperature 超过 1.5 时"香蕉/宇宙飞船"等低 logit 垃圾词概率剧增，产生严重胡言乱语！）。</p></div>
      </div>
    `;

    stage.querySelector('#sp-temp').oninput = e => { state.temp = parseFloat(e.target.value); render(); };
    stage.querySelector('#sp-k').oninput = e => { state.topK = parseInt(e.target.value, 10); render(); };
    stage.querySelector('#sp-p').oninput = e => { state.topP = parseFloat(e.target.value); render(); };
    stage.querySelector('#sp-sample').onclick = () => {
      const r = Math.random();
      let acc = 0;
      for (const d of dist) {
        acc += d.finalP;
        if (r <= acc) { state.sampled = d.tok; break; }
      }
      render();
    };
  }
  render();
}

/* ==========================================================================
   Lab 4: Enterprise RAG Hybrid Search + MCP Agent Trace Simulator
   ========================================================================== */
function mountRagAgentLab(stage) {
  const state = { hybrid: true, rerank: true, mcpVerify: true, guardrail: true };

  function render() {
    const steps = [
      {
        title: '1. Query 理解与改写 (Query Rewrite)',
        detail: '用户问：「订单 #ORD-9921 为什么还没退款？我们的 2026 退款政策是几天？」 → 拆分为 [知识库政策检索] + [实时订单系统查询]',
        ok: true
      },
      {
        title: `2. 知识库检索（${state.hybrid ? 'Dense 向量 + BM25 关键词混合检索 + RRF 融合' : '仅纯向量检索 — 风险：精确单号/条款编号召回差！'}）`,
        detail: state.hybrid
          ? '✓ 精准召回《2026 售后退款 SLA v3.2》条款段落（相似度 0.91 + BM25 精确命中 "2026 退款政策"）'
          : '⚠️ 纯向量把旧版《2023 退款 FAQ》排到了第 1 位（语义相近但年份关键词丢失！）',
        ok: state.hybrid
      },
      {
        title: `3. 精排重排（${state.rerank ? 'Cross-Encoder Reranker Top-20 → Top-3' : '跳过 Rerank — 直接塞入 Top-15 噪声块'}）`,
        detail: state.rerank
          ? '✓ 将真正回答「退款到账时效为 1~3 个工作日」的段落提到 #1，上下文 Token 压缩 75%，消除 Lost-in-the-Middle！'
          : '⚠️ 无关条款撑爆上下文，LLM 注意力被稀释且首字延迟 TTFT 飙升 3 倍！',
        ok: state.rerank
      },
      {
        title: `4. MCP Tool Call（${state.mcpVerify ? '通过 MCP Server 调用只读工具 get_order_refund_status("ORD-9921")' : '未接工具 — 让 LLM 凭空瞎猜订单状态！'}）`,
        detail: state.mcpVerify
          ? '✓ MCP Server 返回结构化 JSON：{"status":"BANK_PROCESSING","initiated_at":"2026-12-12","eta_days":2}'
          : '🚨 严重幻觉！模型在没有任何实时订单数据的情况下编造了「您的退款已失败，请重新申请」。',
        ok: state.mcpVerify
      },
      {
        title: `5. 输出护栏与忠实度检验（${state.guardrail ? 'PII 脱敏 + Citation 溯源校验开启' : '裸奔输出 — 存在 Prompt 注入与越权泄露风险'}）`,
        detail: state.guardrail
          ? '✓ 验证回复每一项事实均来自检索片段与 MCP 返回值，自动隐藏银行卡号中间位，附带出处链接。'
          : '⚠️ 缺少输出护栏，若知识库文档中藏有间接 Prompt Injection，Agent 可能被劫持调用危险接口！',
        ok: state.guardrail
      }
    ];

    const score = [state.hybrid, state.rerank, state.mcpVerify, state.guardrail].filter(Boolean).length * 25;

    stage.innerHTML = `
      <h3 style="margin:0 0 6px;">🤖 企业级 RAG + MCP Agent 执行链路与故障诊断模拟器</h3>
      <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">尝试开关生产架构中的 4 个关键工程组件，实时观察去掉某环节后会引发什么真实线上故障（幻觉、召回失败、延迟飙升、安全漏洞）。</p>

      <div class="lab-controls">
        <button class="btn ${state.hybrid ? 'btn-primary' : 'btn-secondary'} btn-sm" id="t-hyb">${state.hybrid ? '✓' : '✗'} 混合检索 (Dense+BM25)</button>
        <button class="btn ${state.rerank ? 'btn-primary' : 'btn-secondary'} btn-sm" id="t-rer">${state.rerank ? '✓' : '✗'} Cross-Encoder Rerank</button>
        <button class="btn ${state.mcpVerify ? 'btn-primary' : 'btn-secondary'} btn-sm" id="t-mcp">${state.mcpVerify ? '✓' : '✗'} MCP 实时工具调用</button>
        <button class="btn ${state.guardrail ? 'btn-primary' : 'btn-secondary'} btn-sm" id="t-grd">${state.guardrail ? '✓' : '✗'} Guardrails & Eval 校验</button>
        <span style="margin-left:auto;font-weight:800;color:${score === 100 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)'};">生产可靠度：${score} / 100</span>
      </div>

      <div>
        ${steps.map(s => `
          <div class="pipeline-step ${s.ok ? 'active' : 'warn'}">
            <div style="font-weight:700;margin-bottom:4px;">${escapeHtml(s.title)}</div>
            <div style="color:var(--text-secondary);">${escapeHtml(s.detail)}</div>
          </div>
        `).join('')}
      </div>
    `;

    stage.querySelector('#t-hyb').onclick = () => { state.hybrid = !state.hybrid; render(); };
    stage.querySelector('#t-rer').onclick = () => { state.rerank = !state.rerank; render(); };
    stage.querySelector('#t-mcp').onclick = () => { state.mcpVerify = !state.mcpVerify; render(); };
    stage.querySelector('#t-grd').onclick = () => { state.guardrail = !state.guardrail; render(); };
  }
  render();
}

/* ==========================================================================
   Lab 5: GPU VRAM & Inference Sizing Calculator
   ========================================================================== */
function mountVramCalcLab(stage) {
  const state = { paramsB: 32, precision: 'fp8', ctxLen: 8192, batch: 16, gqaRatio: 4 };

  const BYTES = { fp16: 2, fp8: 1, int4: 0.55 };

  function render() {
    const bpp = BYTES[state.precision];
    const weightGB = state.paramsB * bpp;
    // Approximate KV Cache for modern GQA model: layers * 2 * (hidden/gqa) * seq * batch * 2 bytes
    const approxLayers = state.paramsB <= 10 ? 32 : state.paramsB <= 40 ? 64 : 80;
    const approxKvDim = (state.paramsB <= 10 ? 4096 : state.paramsB <= 40 ? 5120 : 8192) / state.gqaRatio;
    const kvBytesPerTok = approxLayers * 2 * approxKvDim * (state.precision === 'fp8' ? 1 : 2);
    const kvGB = (kvBytesPerTok * state.ctxLen * state.batch) / (1024 ** 3);
    const overheadGB = Math.max(1.5, weightGB * 0.12);
    const totalGB = weightGB + kvGB + overheadGB;

    let gpuRec = '1× RTX 4090 / 5090 (24GB-32GB)';
    if (totalGB > 22 && totalGB <= 44) gpuRec = '1× L40S / A100 48GB 或 2× 24GB 张量并行 (TP=2)';
    else if (totalGB > 44 && totalGB <= 76) gpuRec = '1× A100 / H100 / H200 (80GB)';
    else if (totalGB > 76 && totalGB <= 150) gpuRec = '2× H100 80GB (TP=2) 或 1× H200 (141GB)';
    else if (totalGB > 150) gpuRec = `${Math.ceil(totalGB / 72)}× H100/H200 80GB 多卡并行 (vLLM/SGLang TP/PP)`;

    stage.innerHTML = `
      <h3 style="margin:0 0 6px;">🖥️ LLM 推理显存 (Weights + KV Cache) 与 GPU 选型估算器</h3>
      <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">大模型线上部署最常踩的坑就是「只算了模型权重，忘了长上下文 + 高并发下的 <strong>KV Cache 显存爆炸</strong>」。调节参数直接看显存拆解！</p>

      <div class="lab-controls">
        <div class="slider-group">
          <label><span>模型参数量</span><span>${state.paramsB}B</span></label>
          <input type="range" id="vc-p" min="7" max="72" step="1" value="${state.paramsB}" />
        </div>
        <select id="vc-prec" class="filter-select">
          <option value="fp16" ${state.precision === 'fp16' ? 'selected' : ''}>BF16 / FP16 (2 Bytes/param)</option>
          <option value="fp8" ${state.precision === 'fp8' ? 'selected' : ''}>FP8 量化 (1 Byte/param, H100原生加速)</option>
          <option value="int4" ${state.precision === 'int4' ? 'selected' : ''}>INT4 AWQ/GPTQ (~0.55 Byte/param)</option>
        </select>
        <div class="slider-group">
          <label><span>上下文长度 Context</span><span>${state.ctxLen.toLocaleString()} tok</span></label>
          <input type="range" id="vc-ctx" min="2048" max="65536" step="2048" value="${state.ctxLen}" />
        </div>
        <div class="slider-group">
          <label><span>并发请求数 Batch</span><span>${state.batch}</span></label>
          <input type="range" id="vc-bat" min="1" max="64" step="1" value="${state.batch}" />
        </div>
        <select id="vc-gqa" class="filter-select">
          <option value="1" ${state.gqaRatio === 1 ? 'selected' : ''}>传统 MHA (KV无压缩)</option>
          <option value="4" ${state.gqaRatio === 4 ? 'selected' : ''}>GQA 4:1 (KV 显存减至 1/4)</option>
          <option value="8" ${state.gqaRatio === 8 ? 'selected' : ''}>GQA 8:1 / MLA 极致压缩</option>
        </select>
      </div>

      <div class="stats-grid" style="margin-top:14px;">
        <div class="stat-card"><div class="stat-val">${weightGB.toFixed(1)} GB</div><div class="stat-label">模型权重显存</div></div>
        <div class="stat-card"><div class="stat-val" style="color:var(--cyan);">${kvGB.toFixed(1)} GB</div><div class="stat-label">并发 KV Cache 显存</div></div>
        <div class="stat-card"><div class="stat-val" style="color:var(--amber);">${overheadGB.toFixed(1)} GB</div><div class="stat-label">激活值与 CUDA Runtime 开销</div></div>
        <div class="stat-card"><div class="stat-val" style="color:var(--green);">${totalGB.toFixed(1)} GB</div><div class="stat-label">预估总显存需求</div></div>
      </div>

      <div class="callout callout-enterprise">
        <div class="callout-title">💡 推荐生产 GPU 与推理框架方案：${escapeHtml(gpuRec)}</div>
        <div class="callout-body"><p>工程建议：使用 <strong>vLLM</strong> 或 <strong>SGLang</strong> 开启 <code>PagedAttention</code> + <code>Continuous Batching</code> + <code>Prefix Caching</code>（多轮对话与系统提示词复用 KV Cache 可再省 50%+ 算力）。对比切回「传统 MHA」即可直观感受 GQA/MLA 为长文本推理节省了多少张昂贵的 H100！</p></div>
      </div>
    `;

    stage.querySelector('#vc-p').oninput = e => { state.paramsB = parseInt(e.target.value, 10); render(); };
    stage.querySelector('#vc-prec').onchange = e => { state.precision = e.target.value; render(); };
    stage.querySelector('#vc-ctx').oninput = e => { state.ctxLen = parseInt(e.target.value, 10); render(); };
    stage.querySelector('#vc-bat').oninput = e => { state.batch = parseInt(e.target.value, 10); render(); };
    stage.querySelector('#vc-gqa').onchange = e => { state.gqaRatio = parseInt(e.target.value, 10); render(); };
  }
  render();
}
