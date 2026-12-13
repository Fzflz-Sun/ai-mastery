// Master Catalog for AI Mastery — 8 Phases (0 to Frontier) + Curated Authoritative Websites + Frontier Tracking SOP + Career Tracks
import phase0 from './phase0-roadmap.js';
import phase1 from './phase1-python-math.js';
import phase2 from './phase2-classical-ml.js';
import phase3 from './phase3-deep-learning.js';
import phase4 from './phase4-llm-internals.js';
import phase5 from './phase5-rag-context-eval.js';
import phase6 from './phase6-agents-mcp.js';
import phase7 from './phase7-finetune-infer.js';
import projectExercises from './projects-workshop.js';

export const MODULES = [phase0, phase1, phase2, phase3, phase4, phase5, phase6, phase7];

export const ALL_CHAPTERS = MODULES.flatMap(m =>
  (m.chapters || []).map(ch => ({ ...ch, moduleId: m.id, moduleTitle: m.title, moduleNumber: m.number }))
);

const modTitleMap = new Map(MODULES.map(m => [m.id, m.title]));
const enrichedProjects = (projectExercises || []).map(p => ({
  ...p,
  type: 'project',
  moduleTitle: modTitleMap.get(p.moduleId) || 'AI 综合项目实战'
}));

export const ALL_EXERCISES = [
  ...enrichedProjects,
  ...MODULES.flatMap(m =>
    (m.exercises || []).map(ex => ({ ...ex, moduleId: m.id, moduleTitle: m.title }))
  )
];

// Curated Authoritative AI Learning & Frontier-Tracking Websites (Verified 2025-2026 Ecosystem)
export const RESOURCE_CATEGORIES = [
  {
    id: 'foundations',
    name: '📐 零基础数学、Python 与机器学习基石',
    desc: '不啃枯燥证明，用几何可视化与代码优先建立扎实第一性原理。',
    sites: [
      {
        name: '3Blue1Brown (线性代数、微积分与深度学习本质)',
        url: 'https://www.3blue1brown.com/topics/neural-networks',
        tag: '零基础神作',
        what: '线性代数本质、微积分本质、反向传播与 Transformer 注意力机制可视化动画。',
        howto: '每学一个数学概念前先花 15 分钟看对应动画建立几何直觉，再回来敲 NumPy 代码验证。'
      },
      {
        name: '动手学深度学习 (Dive into Deep Learning / d2l.ai)',
        url: 'https://zh.d2l.ai/',
        tag: '中文免费圣经',
        what: '李沐等编写，PyTorch 交互式代码 + 数学推导无缝融合，覆盖 MLP、CNN、RNN、Attention、优化算法。',
        howto: '不要只看网页！务必把每章 Jupyter Notebook 下载下来亲手改超参数并完成课后练习。'
      },
      {
        name: 'fast.ai — Practical Deep Learning for Coders',
        url: 'https://course.fast.ai/',
        tag: '自顶向下实战',
        what: 'Jeremy Howard 讲授，第一课就让你训练出真实可用模型，再层层剥开底层源码。',
        howto: '特别适合容易在数学公式里劝退的程序员，配合 Kaggle 免费 GPU 边跑边学。'
      },
      {
        name: 'Stanford CS229 (Machine Learning) & CS231n (CV)',
        url: 'https://cs229.stanford.edu/',
        tag: '斯坦福经典',
        what: '吴恩达 (Andrew Ng) 经典讲义，系统梳理监督学习、泛化理论、偏差方差权衡与优化。',
        howto: '作为工具书查阅推导细节，配合本站 Phase 2 练习巩固评估指标与正则化。'
      }
    ]
  },
  {
    id: 'llm-courses',
    name: '🧠 Transformer、LLM 从零构建与 Agent 权威课程',
    desc: '全球公认含金量最高的免费开源大模型与 Agent 课程体系（2025–2026）。',
    sites: [
      {
        name: 'Andrej Karpathy — Neural Networks: Zero to Hero',
        url: 'https://karpathy.ai/zero-to-hero.html',
        tag: '必看封神课',
        what: '从零手写 micrograd 自动微分引擎、BPE 分词器，一直到从零复现 GPT-2 (nanoGPT / llm.c)。',
        howto: '务必跟着视频逐行手敲！敲完 micrograd 和 nanoGPT，你对大模型的所有神秘感都会彻底消失。'
      },
      {
        name: 'Stanford CS336: Language Modeling from Scratch',
        url: 'https://stanford-cs336.github.io/spring2025/',
        tag: 'LLM 底层天花板',
        what: 'Percy Liang & Tatsunori Hashimoto 开设：BPE、Transformer、GPU/Triton 算子、Scaling Laws、数据工程与后训练对齐全栈硬核课程。',
        howto: '具备 PyTorch 基础后精读课件与作业，直接对标一线大模型实验室 Pre-training/Post-training 工程师能力。'
      },
      {
        name: 'Hugging Face Learn (LLM / Agents / MCP / Context Courses)',
        url: 'https://huggingface.co/learn',
        tag: '免费工程全栈',
        what: '官方免费系列：LLM Course、AI Agents Course、Model Context Protocol (MCP) Course 与 Context Engineering 课程。',
        howto: '边学边做自带的 Colab/Space 实战单元测试，完成后还能拿开源证书并把项目挂到 HF Spaces 作为简历作品。'
      },
      {
        name: 'DeepLearning.AI Short Courses',
        url: 'https://www.deeplearning.ai/short-courses/',
        tag: '1~2小时速通实战',
        what: '吴恩达联合 Anthropic、OpenAI、LangChain、vLLM 等官方团队出品的短课（RAG、Eval、MCP、Agentic Workflows、Fine-tuning）。',
        howto: '每当出现新工具或新协议（如 MCP/Agent Skills），先来这里花 1.5 小时跑通官方 Notebook。'
      }
    ]
  },
  {
    id: 'frontier-papers',
    name: '📡 论文精读与每日追踪前沿雷达（永不过时）',
    desc: '学会使用这些站点后，即使到了 2027/2028 年，你也能第一时间独立判断哪些是真突破、哪些是营销炒作。',
    sites: [
      {
        name: 'Hugging Face Daily Papers',
        url: 'https://huggingface.co/papers',
        tag: '每日必刷 #1',
        what: '由全球 AI 研究者（AK 等）与社区每日投票筛选出的高价值新论文，直接附带开源代码与模型权重链接。',
        howto: '每天花 10 分钟扫一遍标题与摘要；每周挑 1 篇社区高赞 + 带开源代码的论文精读。'
      },
      {
        name: 'alphaXiv',
        url: 'https://www.alphaxiv.org/',
        tag: '论文社区讨论',
        what: '在 arXiv 原文之上叠加了顶级研究者与作者本人的公开讨论区、结构化总结和代码关联。',
        howto: '把任何 `arxiv.org/abs/...` 改成 `alphaxiv.org/abs/...`，直接看同行对实验缺陷和复现坑点的真实点评！'
      },
      {
        name: 'arXiv (cs.CL / cs.LG / cs.AI)',
        url: 'https://arxiv.org/list/cs.CL/recent',
        tag: '一手论文源头',
        what: '全球 99% AI 突破性论文的第一发布地（cs.CL 自然语言/LLM，cs.LG 机器学习，cs.AI 智能体/推理）。',
        howto: '不要盲目通读每日几百篇！结合关键词 RSS 或权威机构/作者追踪（DeepSeek、Qwen、Anthropic、Google DeepMind、Meta FAIR）。'
      },
      {
        name: 'Connected Papers & Semantic Scholar',
        url: 'https://www.connectedpapers.com/',
        tag: '论文脉络图谱',
        what: '输入一篇核心论文（如 Attention Is All You Need / FlashAttention / DeepSeek-R1），自动生成前置奠基与后续演进图谱。',
        howto: '切入陌生细分方向（如推理加速、多模态 DiT、长上下文）时，用它 5 分钟摸清该领域 10 篇必读论文。'
      }
    ]
  },
  {
    id: 'engineering-blogs',
    name: '✍️ 顶级实验室博客与大神专栏（工程含金量最高）',
    desc: '比新闻自媒体高 10 个量级的一手深度技术长文，直接揭示工业界真实解法。',
    sites: [
      {
        name: 'Anthropic Engineering & Research Blog',
        url: 'https://www.anthropic.com/engineering',
        tag: 'Agent/Context 圣经',
        what: '《Building Effective Agents》《Contextual Retrieval》《Effective Context Engineering for AI Agents》等工业界风向标文章。',
        howto: '每篇工程博文都值得逐段精读并整理成自己的架构检查清单（Checklist）。'
      },
      {
        name: 'Lil\'Log (Lilian Weng 博客)',
        url: 'https://lilianweng.github.io/',
        tag: '综述级神文',
        what: '前 OpenAI 安全与研究 VP 撰写的超硬核技术长综述：LLM Powered Autonomous Agents、Hallucination、Diffusion、Reward Hacking。',
        howto: '每篇文章相当于该专题的迷你教材，参考文献极其权威，适合周末系统精读。'
      },
      {
        name: 'Ahead of AI (Sebastian Raschka)',
        url: 'https://magazine.sebastianraschka.com/',
        tag: '架构深度拆解',
        what: '《Build a LLM From Scratch》作者定期拆解最新开源架构（DeepSeek/Qwen/Llama/MoE/Reasoning Models/RLVR）的图表与代码差异。',
        howto: '订阅其月度/双周深度综述，一篇顶十篇新闻，帮你彻底看懂新模型到底改了哪几行代码。'
      },
      {
        name: 'Chip Huyen Blog & Simon Willison\'s Weblog',
        url: 'https://huyenchip.com/blog/',
        tag: 'AI 工程与实测',
        what: 'Chip Huyen 深耕生产 AI 系统/评估/MLOps；Simon Willison (simonwillison.net) 每日跟踪最新模型、MCP、本地推理与工具实测。',
        howto: '关注这两位能让你紧贴真实生产落地，不被纯学术论文里的玩具基准误导。'
      },
      {
        name: 'Google DeepMind & OpenAI Research Blogs',
        url: 'https://deepmind.google/discover/blog/',
        tag: '前沿实验室一手',
        what: 'Gemini、AlphaFold/AlphaProof、Test-Time Compute、多模态与推理模型的技术报告与系统卡 (System Card)。',
        howto: '重点阅读技术报告（Technical Report）中的评测方法、失败案例与训练数据配比章节。'
      }
    ]
  },
  {
    id: 'ecosystem-benchmarks',
    name: '🛠️ 开源生态、客观评测榜与实战平台',
    desc: '选型模型、下载权重、查真实推理速度/价格、刷实战与竞赛的必备工具箱。',
    sites: [
      {
        name: 'Hugging Face Hub (Models / Datasets / Spaces)',
        url: 'https://huggingface.co/models',
        tag: 'AI 界的 GitHub',
        what: '全球最大的开源权重、训练/评测数据集与在线 Demo 托管平台，支持按架构、参数量、许可证筛选。',
        howto: '学会看 Model Card 里的 `config.json`（层数、head_dim、GQA/MoE 结构）与开源协议（Apache 2.0 vs 商用限制）。'
      },
      {
        name: 'Model Context Protocol (MCP) 官方文档',
        url: 'https://modelcontextprotocol.io/',
        tag: 'Agent 连接标准',
        what: 'MCP 协议规范、Python/TypeScript SDK 与官方 Server 示例库，AI Agent 对接数据库/API 的通用标准。',
        howto: '直接照着 Quickstart 动手写一个连接本地 SQLite/PostgreSQL 或企业 REST API 的 MCP Server。'
      },
      {
        name: 'Chatbot Arena (LMArena) & Artificial Analysis',
        url: 'https://artificialanalysis.ai/',
        tag: '客观选型雷达',
        what: 'LMArena 提供盲测人类偏好排行；Artificial Analysis 提供各模型真实智商分、TTFT 首字延迟、吞吐 (tok/s) 与百万 Token 成本对比。',
        howto: '做企业模型选型与成本测算前先查 Artificial Analysis，拒绝听信单方营销跑分！'
      },
      {
        name: 'PyTorch Docs / vLLM Docs / Kaggle',
        url: 'https://docs.vllm.ai/',
        tag: '工程实战三件套',
        what: 'PyTorch 官方教程打底层；vLLM/SGLang 文档学高并发部署；Kaggle 提供免费 GPU 与经典 ML/LLM 竞赛数据集。',
        howto: '动手在 Kaggle 免费 T4/P100 GPU 上跑通一次 QLoRA 微调与 vLLM 压测，抵得上看 20 篇理论文章。'
      }
    ]
  }
];

export const FRONTIER_SOP = [
  { cadence: '每天 15 分钟（信息输入）', actions: '刷一遍 Hugging Face Daily Papers Top 5 + Simon Willison / GitHub Trending AI，只记下「解决了什么痛点」与「有没有开源权重/代码」，绝不陷入信息焦虑。' },
  { cadence: '每周 2 小时（深度消化）', actions: '选 1 篇高价值论文（用 alphaXiv 看同行评议）或 1 篇深度工程博文（Anthropic/Raschka/Lil\'Log），用「三遍论文阅读法」拆解并在笔记中手绘架构图。' },
  { cadence: '每两周 1 个微项目（代码验证）', actions: '把学到的新技术亲手落地成可运行的 GitHub Mini-Repo（如手写 Hybrid RAG + RAGAS 评估、写一个业务 MCP Server、用 Unsloth 在 Colab 上微调 7B 模型并部署到 vLLM）。' },
  { cadence: '每月复盘（输出倒逼输入）', actions: '在博客/GitHub 写一篇带实验数据与踩坑记录的技术复盘，对照 Artificial Analysis / LMArena 更新自己的技术栈选型判断。' }
];

export const CAREER_TRACKS = [
  {
    role: '🎯 方向 1：AI 应用 / Agent 工程师（最易转行、需求最旺）',
    prereq: '任意后端/前端开发基础或零基础学完 Phase 0~1',
    focus: 'Phase 0 → Phase 1 → Phase 4(概念) → Phase 5(Prompt/Context/RAG/Eval) → Phase 6(Agents/MCP) → Phase 7(部署成本)',
    projects: '1) 带混合检索+Rerank+RAGAS自动化评估的企业知识库；2) 基于 MCP 协议对接真实数据库/工单系统且具备沙箱审批的多步 Agent。'
  },
  {
    role: '🧠 方向 2：LLM 算法 / 微调后训练工程师',
    prereq: '扎实的 Python/PyTorch、线性代数与概率统计',
    focus: '全阶段 Phase 0~7 深度吃透 + Stanford CS336 + Karpathy Zero to Hero + 精读 SFT/DPO/GRPO 论文',
    projects: '1) 从零 PyTorch 实现带 RoPE+GQA+SwiGLU 的 Mini-LLM 并预训练；2) 针对垂直领域构建高质量合成数据 + QLoRA/DPO/GRPO 对齐并量化评测提升。'
  },
  {
    role: '⚡ 方向 3：MLSys / AI 推理与基础设施工程师',
    prereq: '扎实系统编程（Python/C++/CUDA/Linux/K8s/网络）',
    focus: 'Phase 3~4(Attention/KV Cache/MoE) + Phase 7(vLLM/SGLang/量化/投机解码/Triton算子)',
    projects: '1) 基于 vLLM/SGLang 搭建支持 Prefix Caching 与 FP8 量化的高并发推理集群并输出吞吐/P99/显存压测报告；2) 用 Triton 实现 Fused Softmax / FlashAttention 简化版。'
  },
  {
    role: '📊 方向 4：经典机器学习 / 数据科学家',
    prereq: 'Python + NumPy/Pandas + 统计学 + SQL',
    focus: 'Phase 1 → Phase 2(GBDT/特征工程/因果与评估) → Phase 3(深度表示) → Phase 5(LLM辅助数据管线)',
    projects: '1) 端到端表格风控/推荐系统（特征防穿越 + LightGBM/XGBoost + SHAP 可解释性 + 线上漂移监控）；2) Kaggle 银牌级实战沉淀。'
  }
];

export const AI_BOOKLIST = [
  { title: 'AI Engineering: Building Applications with Foundation Models (2025)', author: 'Chip Huyen', stage: 'AI 工程首选圣经', desc: '现代 AI 应用工程师必读：系统讲透基础模型能力边界、评估体系 (Evals)、RAG、Context、Agent、微调取舍与生产延迟成本优化。' },
  { title: 'Hands-On Large Language Models (2024/2025)', author: 'Jay Alammar & Maarten Grootendorst', stage: '直觉+实战桥梁', desc: '300+ 张精美全彩图解，配完整 Python 代码，把 Embedding、聚类、微调、RAG 与多模态讲得极其通透。' },
  { title: 'Build a Large Language Model (From Scratch)', author: 'Sebastian Raschka', stage: '源码第一性原理', desc: '逐行用 PyTorch 从 0 搭建 GPT 架构、加载权重并完成指令微调，彻底击碎大模型的黑盒感。' },
  { title: 'Build a Reasoning Model (From Scratch) / RLHF Book', author: 'Sebastian Raschka / Nathan Lambert', stage: '后训练与推理前沿', desc: '深入拆解 PPO、DPO、GRPO/RLVR 与 Test-Time Compute 推理模型训练的核心代码与奖励建模坑点。' },
  { title: '动手学深度学习 (Dive into Deep Learning)', author: 'Aston Zhang, Zachary Lipton, 李沐 等', stage: '深度学习免费教材', desc: '兼顾数学严谨性与 PyTorch 可运行代码，零基础打牢神经网络基本功的最佳中文教材。' },
  { title: 'Deep Learning (花书)', author: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', stage: '理论参考辞典', desc: '深度学习理论基石，建议作为数学概念与正则化/优化理论的案头辞典按需查阅，不必从第一页死磕到最后。' }
];

export default {
  modules: MODULES,
  allChapters: ALL_CHAPTERS,
  allExercises: ALL_EXERCISES,
  resourceCategories: RESOURCE_CATEGORIES,
  frontierSop: FRONTIER_SOP,
  careerTracks: CAREER_TRACKS,
  booklist: AI_BOOKLIST
};
