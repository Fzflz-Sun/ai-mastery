// AI Mastery — Main SPA Controller (0-to-Frontier Tutorials + Roadmap + Resource Radar + Quiz + Labs + Dark Mode)
import catalog from './data/catalog.js';
import { escapeHtml, renderInline, renderBlock, bindCopyButtons } from './renderer.js?v=2';
import { renderExerciseCard, bindExerciseInteractions, renderExerciseArena, loadQuizState, getQuizStats } from './quiz-engine.js';
import { renderLabsView } from './labs.js';
import { NotesManager } from './notes.js?v=3';

const COMPLETED_KEY = 'aimastery_completed_chapters_v1';
const THEME_KEY = 'aimastery_theme';

let currentCleanup = null;
let collapsedModules = new Set();

const chapterTitleLookup = new Map(catalog.allChapters.map(c => [c.id, c.title]));
chapterTitleLookup.set('__roadmap__', '学习方法论与职业路线');
chapterTitleLookup.set('__resources__', '全球权威 AI 网站与前沿雷达');

let notesManager = null;

function loadCompleted() {
  try { return new Set(JSON.parse(localStorage.getItem(COMPLETED_KEY) || '[]')); } catch { return new Set(); }
}
function saveCompleted(set) {
  try { localStorage.setItem(COMPLETED_KEY, JSON.stringify([...set])); } catch {}
}

function showToast(msg) {
  const c = document.getElementById('toast-container');
  if (!c) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function initTheme() {
  document.getElementById('btn-theme')?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    showToast(next === 'dark' ? '🌙 已切换至深色模式' : '☀️ 已切换至浅色模式');
    if (location.hash.startsWith('#/labs')) handleRoute();
  });
}

function updateProgressUI() {
  const completed = loadCompleted();
  const qStats = getQuizStats(catalog.allExercises);
  const totalItems = catalog.allChapters.length + catalog.allExercises.length;
  const doneItems = completed.size + qStats.correct;
  const pct = totalItems ? Math.round((doneItems / totalItems) * 100) : 0;

  const headerText = document.getElementById('header-progress-text');
  if (headerText) headerText.textContent = `${pct}%`;

  const navEx = document.getElementById('nav-ex-count');
  if (navEx) navEx.textContent = String(catalog.allExercises.length);

  const statsEl = document.getElementById('sidebar-stats');
  if (statsEl) {
    statsEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;">
        <span>教程 ${completed.size}/${catalog.allChapters.length}</span>
        <span>题库 ${qStats.correct}/${qStats.total}</span>
      </div>
      <div class="sidebar-bar"><div class="sidebar-bar-fill" style="width:${pct}%;"></div></div>
    `;
  }
}

function renderSidebar(activeChapterId = null, filterQuery = '') {
  const tree = document.getElementById('sidebar-tree');
  if (!tree) return;
  const completed = loadCompleted();
  const q = filterQuery.trim().toLowerCase();

  tree.innerHTML = catalog.modules.map(mod => {
    const chapters = (mod.chapters || []).filter(ch => {
      if (!q) return true;
      return `${mod.title} ${ch.title} ${(ch.tags || []).join(' ')} ${ch.summary || ''}`.toLowerCase().includes(q);
    });
    if (q && chapters.length === 0) return '';

    const isCollapsed = !q && collapsedModules.has(mod.id);
    const doneInMod = (mod.chapters || []).filter(c => completed.has(c.id)).length;

    return `
      <div class="mod-group ${isCollapsed ? 'collapsed' : ''}" data-mod="${mod.id}">
        <button type="button" class="mod-header" data-toggle-mod="${mod.id}">
          <span class="mod-header-left">
            <span>${mod.icon || '🤖'}</span>
            <span class="mod-header-title" title="${escapeHtml(mod.title)}">P${mod.number}. ${escapeHtml(mod.title)}</span>
          </span>
          <span style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
            <span style="font-size:0.72rem;color:var(--text-muted);">${doneInMod}/${mod.chapters.length}</span>
            <span class="mod-chevron">▼</span>
          </span>
        </button>
        <ul class="mod-chapters">
          ${chapters.map(ch => `
            <li>
              <a href="#/chapter/${escapeHtml(ch.id)}" class="chap-link ${ch.id === activeChapterId ? 'active' : ''}">
                <span>${escapeHtml(ch.title)}</span>
                ${completed.has(ch.id) ? '<span class="chap-check" title="已掌握">✓</span>' : ''}
              </a>
            </li>
          `).join('')}
        </ul>
      </div>
    `;
  }).join('');

  tree.querySelectorAll('[data-toggle-mod]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleMod;
      if (collapsedModules.has(id)) collapsedModules.delete(id);
      else collapsedModules.add(id);
      btn.closest('.mod-group')?.classList.toggle('collapsed');
    });
  });
  tree.querySelectorAll('.chap-link').forEach(a => a.addEventListener('click', closeMobileSidebar));
}

function setNavActive(viewName) {
  document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
}
function setShellLayout(mode) {
  const shell = document.getElementById('app-shell');
  shell.classList.toggle('wide-mode', mode === 'wide');
}

/* ==========================================================================
   Views
   ========================================================================== */
function renderHomeView(main) {
  setNavActive('tutorial');
  setShellLayout('wide');
  renderSidebar(null, document.getElementById('sidebar-filter')?.value || '');

  const completed = loadCompleted();
  const qStats = getQuizStats(catalog.allExercises);
  const firstChap = catalog.allChapters[0]?.id || '';
  const totalSites = catalog.resourceCategories.reduce((a, c) => a + c.sites.length, 0);

  main.innerHTML = `
    <div class="article-wrap" style="max-width:1020px;">
      <section class="hero-card">
        <div class="hero-badge">🤖 2026 权威体系 · 从 0 基础起步 · 直通工业界实战与前沿自驱追踪</div>
        <h1>从零基础到 AI 工程师与前沿研究者：系统化学习路线、权威导航与实战项目平台</h1>
        <p>整合 Stanford CS229/CS336、Karpathy Zero to Hero、Hugging Face 官方课程、Chip Huyen《AI Engineering》、Anthropic 工程指南与最新论文脉络。教你<strong>从 0 怎么学</strong>、<strong>去哪学什么</strong>、用 <strong>${qStats.projectsTotal} 个简历级项目实现</strong> 练就真正能工作的工程实力、并<strong>永久自主跟上最前沿</strong>。</p>
        <div class="hero-actions">
          <a href="#/chapter/${escapeHtml(firstChap)}" class="btn btn-primary">🚀 从 Phase 0 开始系统学习</a>
          <a href="#/exercises" class="btn btn-secondary">🏗️ AI 实战项目工坊 (${qStats.projectsTotal}项目 + ${catalog.allExercises.length - qStats.projectsTotal}题)</a>
          <a href="#/roadmap" class="btn btn-secondary">🗺️ 学习方法论与职业路线</a>
          <a href="#/resources" class="btn btn-secondary">📡 权威网站雷达 (${totalSites}+站)</a>
          <a href="#/labs/grad-descent" class="btn btn-ghost">🔬 AI 交互实验室</a>
        </div>
      </section>

      <div class="stats-grid">
        <div class="stat-card"><div class="stat-val">8 Phases</div><div class="stat-label">从 0 基础到推理部署的渐进阶梯</div></div>
        <div class="stat-card"><div class="stat-val">${catalog.allChapters.length}</div><div class="stat-label">篇由浅入深硬核教程（完成 ${completed.size}）</div></div>
        <div class="stat-card"><div class="stat-val">${qStats.projectsTotal} 项目</div><div class="stat-label">简历级端到端 AI 项目实现（通关 ${qStats.projectsDone}）</div></div>
        <div class="stat-card"><div class="stat-val">${catalog.allExercises.length}</div><div class="stat-label">全站项目+代码+排障实战（掌握 ${qStats.correct}）</div></div>
      </div>

      <h2 style="margin:0 0 8px;font-size:1.3rem;">🪜 8 大阶段学习全景（从 0 基础一路通关到胜任工作）</h2>
      <div class="module-grid">
        ${catalog.modules.map(mod => {
          const done = mod.chapters.filter(c => completed.has(c.id)).length;
          const firstId = mod.chapters[0]?.id || '';
          return `
            <div class="module-card" data-goto-chapter="${escapeHtml(firstId)}">
              <div class="module-card-top">
                <span class="module-icon-badge">${mod.icon}</span>
                <span class="module-level">Phase ${mod.number} · ${escapeHtml(mod.level)}</span>
              </div>
              <h3>${escapeHtml(mod.title)}</h3>
              <p>${escapeHtml(mod.subtitle)}</p>
              <div class="module-card-meta">
                <span>📖 ${mod.chapters.length} 篇深度章节 (完成 ${done})</span>
                <span>🧪 ${mod.exercises.length} 道实战题</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  main.querySelectorAll('[data-goto-chapter]').forEach(card => {
    card.addEventListener('click', () => { location.hash = `#/chapter/${card.dataset.gotoChapter}`; });
  });
}

function renderChapterView(main, chapterId) {
  const idx = catalog.allChapters.findIndex(c => c.id === chapterId);
  if (idx === -1) return renderHomeView(main);

  const chapter = catalog.allChapters[idx];
  const prevChap = idx > 0 ? catalog.allChapters[idx - 1] : null;
  const nextChap = idx < catalog.allChapters.length - 1 ? catalog.allChapters[idx + 1] : null;
  const mod = catalog.modules.find(m => m.id === chapter.moduleId);
  const completed = loadCompleted();
  const isDone = completed.has(chapter.id);

  collapsedModules.delete(chapter.moduleId);
  setNavActive('tutorial');
  setShellLayout('normal');
  renderSidebar(chapter.id, document.getElementById('sidebar-filter')?.value || '');

  const chapterExercises = catalog.allExercises.filter(e => e.chapterId === chapter.id);
  const quizState = loadQuizState();
  const exerciseMap = new Map(chapterExercises.map(e => [e.id, e]));

  main.innerHTML = `
    <article class="article-wrap">
      <div class="breadcrumb">
        <a href="#/">首页</a> <span>/</span>
        <span>${mod?.icon || ''} Phase ${mod?.number}: ${escapeHtml(mod?.title || '')}</span> <span>/</span>
        <span>${escapeHtml(chapter.title)}</span>
      </div>

      <header class="article-header">
        <h1>${escapeHtml(chapter.title)}</h1>
        ${chapter.summary ? `<p class="article-summary">${renderInline(chapter.summary)}</p>` : ''}
        <div class="meta-row">
          <span class="tag tag-diff-${escapeHtml(chapter.difficulty || '入门')}">难度：${escapeHtml(chapter.difficulty || '入门')}</span>
          ${chapter.readTime ? `<span class="tag">⏱️ 预计精读 ${escapeHtml(chapter.readTime)}</span>` : ''}
          <span class="tag">🧪 本章配套 ${chapterExercises.length} 题</span>
          ${(chapter.tags || []).map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
        </div>
        ${(chapter.books && chapter.books.length) ? `
          <div class="book-refs">
            ${chapter.books.map(b => `<span class="book-badge">📚 ${escapeHtml(b)}</span>`).join('')}
          </div>
        ` : ''}
        ${chapter.enterpriseContext ? `
          <div class="enterprise-banner">
            <strong>🎯 为什么学这章（工业界关联）：</strong> ${renderInline(chapter.enterpriseContext)}
          </div>
        ` : ''}
      </header>

      <div class="lesson-body">
        ${(chapter.sections || []).map((sec, sIdx) => {
          const secId = sec.id || `sec-${sIdx + 1}`;
          const heading = sec.heading || sec.title || `第 ${sIdx + 1} 节`;
          return `
            <section class="lesson-section" id="${escapeHtml(secId)}">
              <h2>${escapeHtml(heading)}</h2>
              ${(sec.blocks || []).map(b => renderBlock(b)).join('')}
            </section>
          `;
        }).join('')}
      </div>

      <div class="chapter-complete-bar">
        <div>
          <strong>${isDone ? '🎉 已标记掌握本章知识！' : '吃透本章核心直觉与代码了吗？'}</strong>
          <div style="font-size:0.83rem;color:var(--text-muted);">立即刷完下方 ${chapterExercises.length} 道配套实战练习，确保从"看懂"真正变成"会用"。</div>
        </div>
        <button id="btn-toggle-complete" class="btn ${isDone ? 'btn-success' : 'btn-primary'}">
          ${isDone ? '✓ 已标记掌握（点击取消）' : '✓ 标记本章为已掌握'}
        </button>
      </div>

      ${chapterExercises.length ? `
        <section class="embedded-exercises" id="chapter-exercises">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
            <h2 style="margin:0;font-size:1.35rem;">🧪 本章配套实战练习 (${chapterExercises.length} 题)</h2>
            <a href="#/exercises" class="btn btn-ghost btn-sm">前往全站题库与错题本 →</a>
          </div>
          ${chapterExercises.map((ex, i) => renderExerciseCard(ex, i + 1, '', quizState[ex.id])).join('')}
        </section>
      ` : ''}

      <nav class="chapter-nav-footer">
        ${prevChap ? `
          <a href="#/chapter/${escapeHtml(prevChap.id)}" class="chapter-nav-card">
            <span class="nav-dir">← 上一章</span>
            <span class="nav-chap-title">${escapeHtml(prevChap.title)}</span>
          </a>
        ` : '<div></div>'}
        ${nextChap ? `
          <a href="#/chapter/${escapeHtml(nextChap.id)}" class="chapter-nav-card next">
            <span class="nav-dir">下一章 →</span>
            <span class="nav-chap-title">${escapeHtml(nextChap.title)}</span>
          </a>
        ` : '<div></div>'}
      </nav>
    </article>
  `;

  bindCopyButtons(main);
  bindExerciseInteractions(main, exerciseMap, updateProgressUI);

  document.getElementById('btn-toggle-complete')?.addEventListener('click', () => {
    const curSet = loadCompleted();
    if (curSet.has(chapter.id)) { curSet.delete(chapter.id); showToast('已取消完成标记'); }
    else { curSet.add(chapter.id); showToast('🎉 已标记掌握本章！继续进阶！'); }
    saveCompleted(curSet);
    updateProgressUI();
    renderChapterView(main, chapter.id);
  });

  renderTOC(chapter, chapterExercises.length);
  notesManager?.applyChapterHighlights(chapter.id, main);
}

function renderTOC(chapter, exCount) {
  const list = document.getElementById('toc-list');
  const actions = document.getElementById('toc-actions');
  if (!list) return;

  const items = (chapter.sections || []).map((sec, idx) => ({
    id: sec.id || `sec-${idx + 1}`,
    text: sec.heading || sec.title || `第 ${idx + 1} 节`
  }));
  if (exCount > 0) items.push({ id: 'chapter-exercises', text: `🧪 本章练习 (${exCount}题)` });

  list.innerHTML = items.map((it, i) => `
    <li><a href="javascript:void(0)" class="toc-link ${i === 0 ? 'active' : ''}" data-toc-id="${escapeHtml(it.id)}">${escapeHtml(it.text)}</a></li>
  `).join('');

  list.querySelectorAll('.toc-link').forEach(a => {
    a.addEventListener('click', () => document.getElementById(a.dataset.tocId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  });

  if (actions) {
    actions.innerHTML = `
      <button type="button" class="btn btn-secondary btn-sm" id="toc-open-notes">📒 查看本章笔记</button>
      <a href="#/resources" class="btn btn-ghost btn-sm">📡 查权威网站雷达</a>
      <a href="#/labs/grad-descent" class="btn btn-ghost btn-sm">🔬 打开 AI 实验室</a>
      <div style="font-size:0.74rem;color:var(--text-muted);line-height:1.5;margin-top:4px;">💡 选中正文任意文字，即可 5 色笔高亮、写想法、贴图或手绘草图</div>
    `;
    actions.querySelector('#toc-open-notes')?.addEventListener('click', () => notesManager?.openDrawer());
  }

  const onScroll = () => {
    let activeId = items[0]?.id;
    for (const it of items) {
      const el = document.getElementById(it.id);
      if (el && el.getBoundingClientRect().top <= 120) activeId = it.id;
    }
    list.querySelectorAll('.toc-link').forEach(a => a.classList.toggle('active', a.dataset.tocId === activeId));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  currentCleanup = () => window.removeEventListener('scroll', onScroll);
}

function renderRoadmapView(main) {
  setNavActive('roadmap');
  setShellLayout('wide');
  renderSidebar(null, document.getElementById('sidebar-filter')?.value || '');

  main.innerHTML = `
    <div class="article-wrap" style="max-width:1000px;">
      <h1 style="margin:0 0 8px;font-size:1.75rem;">🗺️ AI 从 0 到就业与前沿自驱：完整学习路线与方法论</h1>
      <p style="margin:0 0 22px;color:var(--text-secondary);">AI 领域发展极快，靠零散刷短视频永远学不会。这里为你梳理 4 大真实岗位方向、可执行的时间表、论文阅读法与权威书单。</p>

      <h2 style="font-size:1.3rem;margin:0 0 12px;">🎯 选定你的目标岗位与对应学习路径</h2>
      <div class="track-grid">
        ${catalog.careerTracks.map(t => `
          <div class="track-card">
            <h4>${escapeHtml(t.role)}</h4>
            <p><strong>前置要求：</strong>${escapeHtml(t.prereq)}</p>
            <p><strong>主攻路径：</strong><code>${escapeHtml(t.focus)}</code></p>
            <p style="margin-bottom:0;"><strong>简历级必做项目：</strong>${escapeHtml(t.projects)}</p>
          </div>
        `).join('')}
      </div>

      <h2 style="font-size:1.3rem;margin:26px 0 12px;">⏱️ 保持永久前沿敏锐度的每周追踪 SOP</h2>
      <div class="table-wrap" style="margin-bottom:26px;">
        <table class="data-table">
          <thead><tr><th>频率节奏</th><th>高信噪比执行动作（拒绝焦虑，拒绝营销号）</th></tr></thead>
          <tbody>
            ${catalog.frontierSop.map(s => `
              <tr>
                <td><strong>${escapeHtml(s.cadence)}</strong></td>
                <td>${escapeHtml(s.actions)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <h2 style="font-size:1.3rem;margin:26px 0 12px;">📚 2025–2026 全球公认 AI 权威必读书单</h2>
      <div class="resource-grid">
        ${catalog.booklist.map(b => `
          <div class="resource-card">
            <span class="tag" style="width:fit-content;background:var(--purple-soft);color:var(--purple);border-color:transparent;">${escapeHtml(b.stage)}</span>
            <h4>${escapeHtml(b.title)}</h4>
            <div style="font-size:0.8rem;color:var(--accent);font-weight:600;">作者：${escapeHtml(b.author)}</div>
            <p class="resource-desc">${escapeHtml(b.desc)}</p>
          </div>
        `).join('')}
      </div>

      <div class="callout callout-tip">
        <div class="callout-title">💡 零基础学 AI 避坑黄金三原则</div>
        <div class="callout-body">
          <p><strong>1. 不要在纯数学书里死磕半年才写第一行代码</strong>：先用 3Blue1Brown 拿几何直觉，立刻用 NumPy/PyTorch 跑代码，不懂推导再按需回查。</p>
          <p><strong>2. 不要只停留在调 API 写玩具 Demo</strong>：真正决定薪资上限的是 <strong>Evals 评估体系、数据清洗质量、RAG 检索精度、Context/Agent 容错与推理成本计算</strong>。</p>
          <p><strong>3. 一手源大于一切二手解读</strong>：养成看官方文档、Anthropic/OpenAI 工程博客、Karpathy/Raschka 源码和 Hugging Face Daily Papers 的习惯。</p>
        </div>
      </div>
    </div>
  `;
}

function renderResourcesView(main) {
  setNavActive('resources');
  setShellLayout('wide');
  renderSidebar(null, document.getElementById('sidebar-filter')?.value || '');

  let activeCat = 'all';

  function draw() {
    const cats = activeCat === 'all'
      ? catalog.resourceCategories
      : catalog.resourceCategories.filter(c => c.id === activeCat);

    main.innerHTML = `
      <div class="article-wrap" style="max-width:1020px;">
        <h1 style="margin:0 0 8px;font-size:1.75rem;">📡 全球权威 AI 学习网站与前沿追踪导航</h1>
        <p style="margin:0 0 18px;color:var(--text-secondary);">精准回答「<strong>去哪些网站、学哪些信息、怎么高效利用</strong>」——全部精选真实权威一手站点，按学习目的分类。</p>

        <div class="labs-tabs" style="margin-bottom:22px;">
          <button class="lab-tab-btn ${activeCat === 'all' ? 'active' : ''}" data-cat="all">🌐 全部权威站点</button>
          ${catalog.resourceCategories.map(c => `
            <button class="lab-tab-btn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">${escapeHtml(c.name.split(' ')[0])} ${escapeHtml(c.name.slice(2, 12))}…</button>
          `).join('')}
        </div>

        ${cats.map(cat => `
          <section style="margin-bottom:28px;">
            <h2 style="font-size:1.25rem;margin:0 0 6px;">${escapeHtml(cat.name)}</h2>
            <p style="margin:0 0 12px;color:var(--text-muted);font-size:0.88rem;">${escapeHtml(cat.desc)}</p>
            <div class="resource-grid">
              ${cat.sites.map(site => `
                <div class="resource-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span class="tag" style="background:var(--accent-soft);color:var(--accent-text);border-color:transparent;">${escapeHtml(site.tag)}</span>
                    <a href="${escapeHtml(site.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">访问官网 ↗</a>
                  </div>
                  <h4><a href="${escapeHtml(site.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(site.name)}</a></h4>
                  <div class="resource-url">${escapeHtml(site.url)}</div>
                  <p class="resource-desc"><strong>学什么：</strong>${escapeHtml(site.what)}</p>
                  <div class="resource-howto"><strong>🧭 高效用法：</strong>${escapeHtml(site.howto)}</div>
                </div>
              `).join('')}
            </div>
          </section>
        `).join('')}
      </div>
    `;

    main.querySelectorAll('[data-cat]').forEach(btn => {
      btn.onclick = () => { activeCat = btn.dataset.cat; draw(); };
    });
  }

  draw();
}

/* ==========================================================================
   Global Search Modal (Chapters + Exercises + Authoritative Websites)
   ========================================================================== */
function initSearchModal() {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('global-search-input');
  const resultsEl = document.getElementById('global-search-results');

  let activeIdx = 0;
  let currentMatches = [];

  const open = () => {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    input.value = '';
    renderMatches('');
    setTimeout(() => input.focus(), 30);
  };
  const close = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };

  function renderMatches(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      currentMatches = [];
      resultsEl.innerHTML = `<div class="search-empty-hint">搜索全部 ${catalog.allChapters.length} 篇教程、${catalog.allExercises.length}+ 练习题与权威 AI 网站。试试：<code>Attention</code>、<code>PyTorch</code>、<code>RAG</code>、<code>MCP</code>、<code>GRPO</code>、<code>vLLM</code>、<code>CS336</code>…</div>`;
      return;
    }

    const chapHits = catalog.allChapters.filter(ch => {
      const secText = (ch.sections || []).map(s => `${s.heading || s.title || ''} ${(s.blocks || []).map(b => b.content || b.text || '').join(' ')}`).join(' ');
      return `${ch.title} ${ch.summary || ''} ${(ch.tags || []).join(' ')} ${secText}`.toLowerCase().includes(q);
    }).slice(0, 7).map(ch => ({
      kind: '📖 教程', title: ch.title, sub: `Phase ${ch.moduleNumber} · ${ch.moduleTitle}`, href: `#/chapter/${ch.id}`
    }));

    const siteHits = catalog.resourceCategories.flatMap(c => c.sites).filter(s =>
      `${s.name} ${s.what} ${s.howto} ${s.url}`.toLowerCase().includes(q)
    ).slice(0, 4).map(s => ({
      kind: '📡 权威网站', title: s.name, sub: `${s.url} — ${s.what.slice(0, 50)}`, external: s.url
    }));

    const exHits = catalog.allExercises.filter(ex =>
      `${ex.question} ${(ex.tags || []).join(' ')} ${ex.explanation || ''}`.toLowerCase().includes(q)
    ).slice(0, 5).map(ex => ({
      kind: '🧪 习题', title: ex.question.slice(0, 70) + (ex.question.length > 70 ? '…' : ''),
      sub: `${ex.difficulty} · ${ex.moduleTitle}`, href: `#/chapter/${ex.chapterId}#card-${ex.id}`
    }));

    currentMatches = [...chapHits, ...siteHits, ...exHits];
    activeIdx = 0;

    if (!currentMatches.length) {
      resultsEl.innerHTML = `<div class="search-empty-hint">未找到与「${escapeHtml(query)}」匹配的内容。</div>`;
      return;
    }

    resultsEl.innerHTML = currentMatches.map((m, i) => `
      <div class="search-result-item ${i === 0 ? 'active' : ''}" data-res-idx="${i}">
        <div class="search-res-top"><span class="tag">${m.kind}</span><span>${escapeHtml(m.title)}</span></div>
        <div class="search-res-sub">${escapeHtml(m.sub)}</div>
      </div>
    `).join('');

    resultsEl.querySelectorAll('.search-result-item').forEach(el => {
      el.addEventListener('click', () => {
        const m = currentMatches[Number(el.dataset.resIdx)];
        if (m) { close(); navigateMatch(m); }
      });
    });
  }

  function navigateMatch(m) {
    if (m.external) { window.open(m.external, '_blank', 'noopener,noreferrer'); return; }
    const parts = m.href.split('#card-');
    location.hash = parts[0];
    if (parts[1]) setTimeout(() => document.getElementById(`card-${parts[1]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
  }

  document.getElementById('btn-search')?.addEventListener('click', open);
  document.getElementById('btn-close-search')?.addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });

  input.addEventListener('input', e => renderMatches(e.target.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown' && currentMatches.length) { e.preventDefault(); activeIdx = (activeIdx + 1) % currentMatches.length; highlight(); }
    else if (e.key === 'ArrowUp' && currentMatches.length) { e.preventDefault(); activeIdx = (activeIdx - 1 + currentMatches.length) % currentMatches.length; highlight(); }
    else if (e.key === 'Enter' && currentMatches[activeIdx]) { e.preventDefault(); const m = currentMatches[activeIdx]; close(); navigateMatch(m); }
  });

  function highlight() {
    resultsEl.querySelectorAll('.search-result-item').forEach((el, i) => {
      el.classList.toggle('active', i === activeIdx);
      if (i === activeIdx) el.scrollIntoView({ block: 'nearest' });
    });
  }

  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      modal.classList.contains('open') ? close() : open();
    }
  });
}

function closeMobileSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-backdrop')?.classList.remove('open');
}

function initNavigation() {
  document.getElementById('btn-menu')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
    document.getElementById('sidebar-backdrop')?.classList.toggle('open');
  });
  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const v = tab.dataset.view;
      if (v === 'tutorial') location.hash = '#/';
      else if (v === 'roadmap') location.hash = '#/roadmap';
      else if (v === 'resources') location.hash = '#/resources';
      else if (v === 'exercises') location.hash = '#/exercises';
      else if (v === 'labs') location.hash = '#/labs/grad-descent';
    });
  });

  document.getElementById('progress-chip')?.addEventListener('click', () => { location.hash = '#/exercises'; });
  document.getElementById('sidebar-filter')?.addEventListener('input', e => {
    const hash = location.hash || '#/';
    const activeChap = hash.startsWith('#/chapter/') ? hash.replace('#/chapter/', '').split('#')[0] : null;
    renderSidebar(activeChap, e.target.value);
  });
}

function handleRoute() {
  if (currentCleanup) { currentCleanup(); currentCleanup = null; }
  const main = document.getElementById('main-content');
  const route = (location.hash || '#/').replace(/^#/, '');

  if (route.startsWith('/chapter/')) renderChapterView(main, route.replace('/chapter/', '').split('#')[0]);
  else if (route.startsWith('/roadmap')) {
    renderRoadmapView(main);
    notesManager?.applyChapterHighlights('__roadmap__', main);
  } else if (route.startsWith('/resources')) {
    renderResourcesView(main);
    notesManager?.applyChapterHighlights('__resources__', main);
  } else if (route.startsWith('/exercises')) {
    notesManager?.clearChapterContext();
    setNavActive('exercises'); setShellLayout('wide');
    renderSidebar(null, document.getElementById('sidebar-filter')?.value || '');
    currentCleanup = renderExerciseArena(main, catalog, updateProgressUI);
  } else if (route.startsWith('/labs')) {
    notesManager?.clearChapterContext();
    setNavActive('labs'); setShellLayout('wide');
    renderSidebar(null, document.getElementById('sidebar-filter')?.value || '');
    renderLabsView(main, route.split('/')[2] || 'grad-descent');
  } else {
    notesManager?.clearChapterContext();
    renderHomeView(main);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

notesManager = new NotesManager({
  siteKey: 'aimastery',
  getChapterTitle: id => chapterTitleLookup.get(id) || id,
  onToast: showToast
});
notesManager.init();
initTheme();
initNavigation();
initSearchModal();
updateProgressUI();
window.addEventListener('hashchange', handleRoute);
handleRoute();
