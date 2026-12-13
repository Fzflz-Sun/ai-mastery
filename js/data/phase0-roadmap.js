export default {
  id: 'phase0',
  number: '00',
  title: 'AI 全局学习路线、科学方法论与前沿信息雷达',
  subtitle: '零基础怎么学 AI 才能真正去工作？去哪些权威网站学什么？如何永久自主追踪最前沿？',
  icon: '🧭',
  level: '全局起航',
  estimatedHours: 6,
  books: [
    { title: 'AI Engineering (2025)', author: 'Chip Huyen', chapters: 'Ch.1 Foundation Models Overview' },
    { title: 'How to Read a Paper', author: 'S. Keshav', chapters: 'Three-Pass Paper Reading Method' }
  ],
  chapters: [
    {
      id: 'ai-career-roadmap',
      title: '1. 2026 AI 全景地图与从 0 到工作的学习路线规划',
      difficulty: '入门',
      readTime: '25 分钟',
      summary: '厘清现代 AI 7 层完整技术栈与 4 大真实招聘岗位边界，规划 6 个月求职与 12 个月进阶路线，避开 90% 新手踩过的致命深坑。',
      tags: ['职业规划', 'AI 技术栈', '6个月求职路线', '作品集设计', '避坑指南'],
      books: ['《AI Engineering (2025)》Ch.1', '《Designing Machine Learning Systems》Ch.1'],
      enterpriseContext: '2026 年企业对 AI 人才的需求已经从“会调 API 写 Demo”全面转向“能交付高可靠、低延迟、可量化评估（Evals）的生产级系统”；缺乏路线图的新手极易在理论焦虑与套壳玩具之间虚耗半年。',
      sections: [
        {
          id: 'sec-ai-stack-2026',
          heading: '一、现代 AI 完整技术栈全景图（2026 版）',
          blocks: [
            {
              type: 'text',
              content: '很多人学 AI 的第一步就错了：把“学 AI”狭义等同于“背微积分公式”或“背 Prompt 话术”。事实上，现代工业界 AI 是一个**由下至上分层解耦、各层均可独立创造商业价值**的工程体系。正如 Chip Huyen 在《AI Engineering》第一章指出的核心范式迁移：过去十年是**以模型为中心（从零训练专用模型）**，而基础模型（Foundation Models）成熟之后，绝大多数企业转向了**以系统与适配为中心（利用预训练模型构建、评估与编排可靠系统）**。\n\n在动手学任何具体工具之前，你必须先在脑海中建立下面这张 **7 层现代 AI 全景架构图**，明确每一层解决什么问题、你打算先攻克哪几层才能最快拿到第一个 Offer。'
            },
            {
              type: 'diagram',
              title: '图 0-1：2026 现代 AI 7 层技术栈与岗位切入点全景地图',
              content: `+===================================================================================+
| Layer 6: 后训练、推理优化与多模态 (Post-Training / Inference / Multimodal)          |
|   SFT / LoRA / DPO / GRPO(RLVR) · vLLM / SGLang / KV Cache / 量化 · VLM / 语音视频 |
+-----------------------------------------------------------------------------------+
| Layer 5: 智能体、工具调用与协议层 (Agents, Tool Use & MCP)                          |
|   Workflow vs Agent · ReAct / Plan-Execute · MCP 协议 · 沙箱执行 · 长程记忆        |
+-----------------------------------------------------------------------------------+
| Layer 4: 上下文工程、检索与评估体系 (RAG, Context Engineering & Evals)  <-- 应用岗核心 |
|   Hybrid Search(BM25+Vector) · Rerank · Context 压缩 · LLM-as-a-Judge · 可观测性   |
+-----------------------------------------------------------------------------------+
| Layer 3: Transformer 与大模型核心原理 (Transformer & LLM Internals)     <-- 算法岗分水岭 |
|   Tokenizer(BPE) · Self-Attention / GQA / RoPE · Pre-training · Scaling Laws      |
+-----------------------------------------------------------------------------------+
| Layer 2: 深度学习与 PyTorch 实战 (Deep Learning & PyTorch)                         |
|   Autograd 自动微分 · MLP / CNN / ResNet · 优化器(AdamW) · 正则化 · GPU 张量计算   |
+-----------------------------------------------------------------------------------+
| Layer 1: 经典机器学习与数据科学 (Classical ML & Tabular)                           |
|   监督/无监督学习 · 特征工程 · GBDT(XGBoost/LightGBM) · 交叉验证 · 偏差-方差权衡   |
+-----------------------------------------------------------------------------------+
| Layer 0: 数学直觉与软件工程底座 (Math Intuition, Python & Systems)                 |
|   Python/Type Hints/Async · Git/Linux/Docker · 线代(矩阵/点积)/微积分(梯度)/概率论 |
+===================================================================================+

  [岗位快速定位]
  · AI 应用 / Agent 工程师  ==> 夯实 Layer 0 + 掌握 Layer 3 原理 + 精通 Layer 4 & 5
  · 大模型算法 / 后训练工程师 ==> 全栈打通 Layer 0 ~ 3 + 深度专精 Layer 6 (训练与对齐)
  · MLSys / 推理系统工程师  ==> 强工程 Layer 0(C++/CUDA) + Layer 3 内存模型 + Layer 6 (推理)
  · 数据科学家 / 经典 ML 岗  ==> 精通 Layer 0 + Layer 1 + 业务实验(A/B Test) + 基础 Layer 2`
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🏢 企业实战视角：为什么不必学完所有 7 层才找工作？',
              content: '没有任何一家公司要求应届生或转行者同时精通 CUDA 算子手写（Layer 6）、GRPO 强化学习理论（Layer 6）和企业级 MCP Agent 编排（Layer 5）。**求职的本质是先垂直打穿某一个岗位对应的核心栈（如 AI 应用工程师打穿 0→3→4→5），拿到入场券并在真实业务数据与算力环境中向底层延伸。**'
            }
          ]
        },
        {
          id: 'sec-four-ai-roles',
          heading: '二、四大真实 AI 岗位深度拆解：你适合哪条赛道？',
          blocks: [
            {
              type: 'text',
              content: '招聘软件上“AI 工程师”这个头衔往往混杂了 4 种截然不同的工种。如果你拿“手推 SVM 对偶问题”去面 AI 应用工程师，或拿“只会拼 LangChain 链条”去面后训练算法岗，都会精准踩雷。下表基于 2025-2026 年硅谷与国内一线大厂/AI Native 创业公司的真实 JD，横向拆解 4 类主流岗位：'
            },
            {
              type: 'table',
              title: '表 0-1：2026 工业界四大主流 AI 岗位全景对比',
              headers: ['维度', 'AI 应用 / Agent 工程师', '大模型算法 / 后训练工程师', 'MLSys / 推理引擎工程师', '数据科学家 / 传统 ML 工程师'],
              rows: [
                [
                  '核心产出',
                  'RAG 知识引擎、Coding/业务 Agent、MCP 工具集成、端到端 Evals 与高可用后端服务',
                  '预训练/SFT/DPO/GRPO 配方、高质量合成数据管线、Reasoning 模型能力跃升、技术报告',
                  '吞吐(Tokens/s)与延迟(TTFT/TPOT)极限优化、vLLM/SGLang 调度、算子融合、量化部署',
                  '推荐/搜索/风控/广告 CTR 模型、因果推断、A/B 实验平台、业务指标归因与预测'
                ],
                [
                  '必备核心栈',
                  'Python/TS 强后端工程、LLM API、Hybrid RAG、Context Engineering、Evals、MCP、Docker/异步并发',
                  'PyTorch、Transformer 源码级改造、DeepSpeed/FSDP/Megatron、RLHF/GRPO、数据清洗与配比',
                  'C++/CUDA/Triton、PyTorch 底层、PagedAttention/KV Cache、GPU 体系结构、NCCL 分布式通信',
                  'SQL、Pandas/Polars、Scikit-learn、XGBoost/LightGBM、统计学/假设检验、特征工程'
                ],
                [
                  '数学与硬件门槛',
                  '数学中等（懂向量几何、概率直觉、评估统计）；无需自有昂贵算力集群',
                  '数学高（矩阵微积分、信息论、RL 策略梯度）；需熟悉多机多卡 GPU 集群训练',
                  '底层系统要求极高（计算机体系结构、内存带宽 Roofline 模型、并行计算）',
                  '概率统计与实验设计要求高；通常单机多核或 Spark 集群即可胜任'
                ],
                [
                  '高频面试考察',
                  '系统设计（RAG 幻觉治理、Agent 死循环防线）、Eval 指标设计、Prompt/Context 调优、并发/缓存/成本核算',
                  '手写 Multi-Head Attention/RoPE/LoRA、梯度消失与显存估算、DPO vs PPO/GRPO 推导、论文消融分析',
                  '手写 CUDA/Triton Kernel、Prefill vs Decode 算力/访存瓶颈分析、KV Cache 显存计算、TP/PP/EP 并行',
                  'SQL 复杂窗口函数、树模型分裂原理、样本不平衡、A/B Test 辛普森悖论与 SRM 排查'
                ],
                [
                  '0 基础/转行友好度',
                  '★★★★★（最快落地，有后端/全栈/产品工程背景者 4-6 个月可达到上岗标准）',
                  '★★☆☆☆（学历与论文/顶会/大厂实习权重较高，通常需 12 个月+ 系统攻坚）',
                  '★★☆☆☆（极其看重 C++/OS/分布式底子，传统后端/HPC/编译背景转入优势极大）',
                  '★★★★☆（社招看重业务指标敏感度与金融/电商/增长领域经验，市场长期稳定）'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'tip',
              title: '💡 选型黄金法则：先看你的“存量杠杆”',
              content: '如果你已有 **Web 后端 / 全栈 / 软件工程** 基础，首选 **AI 应用与 Agent 工程师**，工程化与系统设计就是你的降维打击武器；如果你有 **C++ / Linux 内核 / 数据库存储引擎** 背景，**MLSys / 推理优化工程师** 是含金量极高且内卷度远低于算法岗的稀缺蓝海；如果你是 **在校研究生或数学/物理背景** 且热爱探索智能边界，全力冲刺 **大模型后训练与算法岗**。'
            }
          ]
        },
        {
          id: 'sec-6m-12m-plan',
          heading: '三、6 个月求职路线 vs 12 个月深度进阶路线 & 简历作品集清单',
          blocks: [
            {
              type: 'text',
              content: '宏大的愿望如果不落到“每周投入 15-20 小时、每个月交付一个可验证里程碑”，就会沦为收藏夹里的吃灰书单。下面给出两条经过真实转行者与在校生验证的时间表：一条聚焦 **6 个月拿下 AI 应用/Agent 工程师 Offer**，另一条聚焦 **12 个月打通大模型底层算法与推理系统**。'
            },
            {
              type: 'table',
              title: '表 0-2：路线 A — 6 个月 Job-Ready AI 应用/Agent 工程师冲刺计划（每周 18 小时）',
              headers: ['阶段', '核心学习模块', '必须亲手写完的硬核交付物（Deliverables）', '通关检验标准'],
              rows: [
                [
                  '第 1 个月\n工程与 ML 地基',
                  'Python 异步与类型注解、NumPy/Pandas、线性代数/梯度直觉、Scikit-learn 经典 ML',
                  '不调高级封装，用纯 NumPy 手写线性回归/逻辑回归梯度下降，并用 LightGBM 完成 1 个端到端表格分类任务（含交叉验证与特征分析）',
                  '能用代码解释过拟合、精确率/召回率权衡与数据泄露'
                ],
                [
                  '第 2 个月\n深度学习与 Transformer',
                  'PyTorch Autograd、MLP/ResNet、手写 BPE Tokenizer 与 Mini-GPT（nanoGPT）',
                  '从零手写一个 200 行可训练的字符级 Transformer，记录 Loss 曲线、Attention 权重热力图与显存变化',
                  '白板能讲清 Self-Attention、KV Cache、RoPE 与温度采样原理'
                ],
                [
                  '第 3 个月\n生产级 RAG 与上下文工程',
                  '文档切分策略、Embedding + BM25 混合检索、Reranker、Citation 溯源、结构化输出',
                  '搭建垂直领域知识库 RAG（含 Hybrid Search + Rerank + 引文高亮 + 语义缓存），构建 100 条黄金测试集并输出 Recall@5 与 Faithfulness 分数',
                  '能用数据证明每一项优化（如加 Rerank）带来多少准确率提升与多少 ms 延迟代价'
                ],
                [
                  '第 4 个月\nAgent、MCP 与 Evals 体系',
                  'Workflow vs Autonomous Agent、Tool Calling、MCP Server/Client 开发、LLM-as-a-Judge、Tracing 监控',
                  '开发 1 个接入真实工具（SQL/Git/代码沙箱）的 MCP Agent，具备失败重试、步数熔断、人工确认（HITL）与全链路 Eval 回归脚本',
                  '修改一次 System Prompt 后，能一键跑完自动化评测集发现回退（Regression）'
                ],
                [
                  '第 5 个月\n轻量化微调与推理部署',
                  'Hugging Face 生态、QLoRA 微调小模型（7B/8B）、vLLM 本地/云端部署、模型路由（大/小模型混搭降本）',
                  '构造 2000 条高质量垂类指令数据，用 QLoRA 微调 Qwen/Llama-8B 替代昂贵的闭源大模型完成特定提取任务，对比微调前后的 F1、延迟与成本',
                  '能算清每百万 Token 成本、TTFT/TPOT 指标，并在面试中说出何时不该微调'
                ],
                [
                  '第 6 个月\n旗舰作品集与面试冲刺',
                  '打磨 2 个端到端开源代表作、撰写深度架构与消融博客、系统设计模拟面试与算法刷题',
                  '上线可在线体验的旗舰系统 + GitHub 完整 README（架构图、压测数据、Eval 报告、成本估算）+ 30 场高强度技术面试复盘',
                  '面对面试官针对生产事故（幻觉、超时、成本失控、提示注入）的 5 轮追问对答如流'
                ]
              ]
            },
            {
              type: 'table',
              title: '表 0-3：路线 B — 12 个月 LLM 算法 / 后训练 / MLSys 进阶计划（在 6 个月基础上延伸）',
              headers: ['阶段', '核心主攻方向', '硬核复现与开源产出', '目标岗位'],
              rows: [
                [
                  '第 7-8 个月\n从零预训练与 Scaling',
                  '完整跟完 Stanford CS336：手写高效 BPE、RoPE、SwiGLU、RMSNorm、AdamW、数据去重（MinHash）与分布式 DDP/FSDP',
                  '在单机多卡或租用云卡上从零预训练一个 100M~300M 语言模型，绘制真实 Scaling Law 曲线与吞吐 MFU 分析报告',
                  '大模型基础架构 / 预训练方向'
                ],
                [
                  '第 9-10 个月\n后训练对齐与推理模型',
                  'SFT 数据配比、偏好对齐（DPO/SimPO）、可验证奖励强化学习（GRPO/RLVR）、合成数据过滤与防 Reward Hacking',
                  '基于开源 3B/7B 模型在数学/代码子集上复现 GRPO 训练流程，记录输出长度演进、准确率提升与 KL 散度稳定性曲线',
                  'LLM Post-Training / 算法工程师'
                ],
                [
                  '第 11-12 个月\n推理加速或顶会精读',
                  '方向一（MLSys）：手写 Triton FlashAttention 简化版、深入阅读 vLLM/SGLang 调度源码与 AWQ/FP8 量化；方向二（Research）：精读 30 篇前沿论文并尝试开源社区 PR/微创新实验',
                  '向 vLLM / SGLang / Hugging Face Transformers / Open-R1 等知名项目提交高质量 PR，或发布完整的 Benchmark 评测与复现仓库',
                  'MLSys 工程师 / AI Research Engineer'
                ]
              ]
            },
            {
              type: 'text',
              content: '为什么 95% 的转行者简历石沉大海？因为简历上写满了“使用 LangChain + OpenAI API 搭建了个人知识库聊天机器人”。在面试官眼里，这只是 **15 分钟就能跑通的官方 Quickstart 玩具**。真正能让面试官眼前一亮的“简历级项目”，必须同时具备**真实痛点、量化 Eval 闭环、工程容错与成本账本**：'
            },
            {
              type: 'list',
              ordered: false,
              title: '简历级 AI 作品集核对清单（Portfolio Checklist）',
              items: [
                '**拒绝玩具对比**：不要只写“实现了 RAG 问答”，要写“针对 5,000 份含跨页表格的 PDF 财报，构建 BM25 + 向量混合检索与 Cross-Encoder 重排管道，在 200 条人工核验测试集上将检索 Recall@5 从 61% 提升至 89%，幻觉率从 18% 降至 3.2%”。',
                '**必须自带自动化评测集（Golden Eval Set）**：仓库中必须包含 `evals/` 目录，展示每次改 Prompt、换切片长度或切小模型时的定量对比表（准确率、P95 延迟、单次调用成本）。',
                '**显式的失败模式与护栏设计**：展示你如何处理 LLM 输出非法 JSON（Structured Output + 重试）、工具调用陷入死循环（Max Steps + 超时熔断）、提示词注入（Prompt Injection 防护）和上下文超长溢出（滑动摘要压缩）。',
                '**真实可观测性与成本监控**：接入 Langfuse / OpenTelemetry 等 Trace 记录，明确给出单请求 Prompt Caching 命中前后的 Token 费用对比和并发压测结果。',
                '**一份讲人话的架构决策记录（ADR）**：在 README 中写明“为什么最终选择了确定性 Workflow + 轻量工具调用，而不是盲目上 5 个自治 Multi-Agent？”，这是高级工程师的标志性思维。'
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '玩具 Demo vs 生产级 AI 工程的核心分水岭：最小自动化 Eval 回归骨架',
              content: `from dataclasses import dataclass
import json, time

@dataclass
class EvalCase:
    query: str
    expected_doc_id: str
    must_contain: list[str]

def run_eval_suite(pipeline_fn, dataset_path: str) -> dict:
    """每一次改动 Prompt、切分策略或模型后，必须先跑通回归测试再合并代码。"""
    cases = [EvalCase(**json.loads(line)) for line in open(dataset_path, encoding="utf-8")]
    hits, faithful, latencies_ms, total_cost_usd = 0, 0, [], 0.0

    for case in cases:
        t0 = time.perf_counter()
        result = pipeline_fn(case.query)  # 返回 answer, retrieved_ids, cost_usd
        latencies_ms.append((time.perf_counter() - t0) * 1000)
        total_cost_usd += result["cost_usd"]

        if case.expected_doc_id in result["retrieved_ids"][:5]:
            hits += 1
        if all(kw.lower() in result["answer"].lower() for kw in case.must_contain):
            faithful += 1

    latencies_ms.sort()
    p95 = latencies_ms[int(0.95 * len(latencies_ms)) - 1]
    return {
        "n_cases": len(cases),
        "recall_at_5": round(hits / len(cases), 4),
        "keyword_pass_rate": round(faithful / len(cases), 4),
        "p95_latency_ms": round(p95, 1),
        "avg_cost_usd": round(total_cost_usd / len(cases), 5),
    }`
            }
          ]
        },
        {
          id: 'sec-top5-beginner-traps',
          heading: '四、劝退 90% 新手的 5 大致命陷阱与反脆弱策略',
          blocks: [
            {
              type: 'text',
              content: '学 AI 最怕的不是笨，而是**用极其勤奋的姿态沿着错误的方向狂奔**。以下 5 个陷阱几乎每年都在吞噬数十万初学者的热情与时间：'
            },
            {
              type: 'table',
              title: '表 0-4：AI 初学者五大高频陷阱与破解处方',
              headers: ['致命陷阱', '典型症状', '为什么会毁掉你的进度？', '科学破解处方'],
              rows: [
                [
                  '陷阱 1：\n数学完美主义泥潭',
                  '立誓“不把微积分、线代、概率论、凸优化四本厚书啃完，绝不写一行 PyTorch 代码”',
                  '缺乏问题上下文的纯数学记忆极快遗忘，3 个月后仍未跑通一个模型，最终自我怀疑放弃',
                  '采用“按需补数学（Just-in-Time Math）”：先写代码跑通网络，遇到反向传播卡壳再去补链式法则，遇到 Attention 卡壳再去补点积几何'
                ],
                [
                  '陷阱 2：\n只会写套壳 Toy Wrapper',
                  '只会调 `client.chat.completions.create()` 加个 Gradio 界面，底层 Token、KV Cache、异步流式、错误恢复一概不知',
                  '零技术护城河，AI 编程助手 30 秒就能生成同款代码，面试一旦深入底层与线上故障即刻露馅',
                  '强制做“去黑盒”练习：每个核心概念既要用高层工具做项目，也要亲手用纯 Python/PyTorch 复现一遍简化版核心逻辑'
                ],
                [
                  '陷阱 3：\n追逐热点自媒体焦虑',
                  '每天刷 2 小时“炸裂！某模型彻底杀死某某”“3 分钟学会最新 Agent 框架”，收藏 500 篇却一篇没落地',
                  '信息信噪比极低，追热点只会让你陷入 FOMO（错失焦虑），而 80% 的网红套壳框架半年内就无人维护',
                  '切断营销号，只盯不变的底层原理（Transformer、检索、评估、系统设计）与极少数一手源头（见第 3 章信息雷达）'
                ],
                [
                  '陷阱 4：\n彻底忽视 Evals（凭感觉开发）',
                  '改完 Prompt 后手动问 3 个问题，“感觉回答挺像那么回事”，直接上线',
                  '大模型具有随机性与跷跷板效应（修好 Case A 破坏了 Case B），没有自动化 Eval 就不可能迭代出生产级系统',
                  '把 Eval 视为 AI 时代的单元测试：项目第 1 周就先建立 50~100 条覆盖边界与难例的评测集，驱动后续所有优化'
                ],
                [
                  '陷阱 5：\n盲目迷信大算力微调',
                  '业务问答答错几条知识，第一反应不是查检索召回与上下文格式，而是直接租卡跑 LoRA 微调',
                  '微调擅长改变“输出风格、格式规范与特定工具调用模式”，极不擅长注入频繁变动的事实知识，反而容易导致灾难性遗忘与高昂维护成本',
                  '牢记演进阶梯：**Prompt/Context 工程 → 混合检索 RAG → 自动化 Evals 定位瓶颈 → 确属能力/延迟瓶颈再做数据蒸馏或 LoRA 微调**'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'danger',
              title: '⚠️ 面试红线警告：永远不要在简历上写你讲不清底层原理的框架',
              content: '如果你在简历写了“精通某 Agent 框架”，但面试官让你白板不用任何框架、仅用原生 `while` 循环 + JSON Schema 写出一个带工具调用和最大步数保护的 ReAct 循环却写不出来，这场面试基本会直接结束。**框架是加速器，原生协议与底层代码能力才是立身之本。**'
            },
            {
              type: 'qa',
              items: [
                {
                  q: '问：我没有 985/硕士学历，也没有高端显卡（只有一台 MacBook 或普通笔记本），现在学 AI 还来得及找工作吗？',
                  a: '完全来得及，但必须选对赛道。**不要拿普通电脑去和顶会博士卷“从零预训练基础模型”**，而应切入工程杠杆最高的 **AI 应用 / Agent / 上下文与评估工程** 赛道。MacBook + 几美元的 API 额度 + 开源小模型（Ollama / MLX）+ 按小时租用的云端 GPU（单次 QLoRA 实验通常只需几块钱人民币）已经足以完成 100% 的学习与高质量作品集打造。企业极度稀缺“懂软件工程、懂业务落地、会写严谨 Evals”的实战型 AI 工程师，这类岗位最看重 GitHub 硬核项目与线上系统排障能力。'
                },
                {
                  q: '问：2026 年 AI 编程工具（如 Claude Code、Cursor）写代码越来越强，学编程和 AI 底层原理还有意义吗？',
                  a: '不仅有意义，而且**价值比过去更高，只是重心发生了转移**。AI 正在快速消灭“死记硬背 API 语法、手写样板代码”的价值，却让**系统架构设计、错误诊断（Debug）、性能与成本约束、评估指标定义、审查 AI 生成代码中的隐蔽幻觉与安全漏洞**变得空前值钱。只有真正理解底层原理（如注意力复杂度、内存墙、并发锁、检索召回失败模式）的工程师，才能把 AI 编程助手指挥成一支高效工程团队，而不是盲目合并一堆跑不通的垃圾代码。'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'ai-learning-methodology',
      title: '2. 高效学习 AI 的科学方法论与三遍论文精读法',
      difficulty: '入门',
      readTime: '22 分钟',
      summary: '掌握“自顶向下 + 自底向上”双引擎学习法、Code-First 刻意练习、S. Keshav 三遍论文精读法，以及专业级拆解 Hugging Face Model Card 与 config.json 的实战硬技能。',
      tags: ['双引擎学习法', '三遍论文法', 'Code-First', 'Model Card', 'config.json'],
      books: ['《How to Read a Paper》S. Keshav', '《AI Engineering (2025)》Ch.1 & Ch.3'],
      enterpriseContext: 'AI 领域每周诞生数百篇论文与数十个开源模型权重；不会高效剥开黑盒、不会在 10 分钟内筛出真金论文、不会识破刷榜宣传的工程师，很容易把时间浪费在过时教程或注水模型上。',
      sections: [
        {
          id: 'sec-dual-engine',
          heading: '一、双引擎学习法：自顶向下建立直觉 + 自底向上剥开黑盒',
          blocks: [
            {
              type: 'text',
              content: '传统大学教育采用纯**自底向上（Bottom-Up）**模式：大一学高数、线代，大二学概率、信号，大三才见到第一个神经网络。这种模式在工业自学场景下阵亡率高达 80%，因为大脑在缺乏“全局目标与即时正反馈”的情况下极难保持动力。\n\n反之，纯**自顶向下（Top-Down）**（只会调高层库、从不深究原理）又会让你停留在“调包侠”层面，一旦线上模型发散、显存爆炸或检索失效，你完全束手无策。顶级 AI 实践者（如 Jeremy Howard 与 Andrej Karpathy）共同推崇的是**双引擎螺旋上升法**：先用自顶向下快速跑通端到端系统获得全局地图，再立刻用自底向上把黑盒拆成 200 行透明代码。'
            },
            {
              type: 'diagram',
              title: '图 0-2：AI 深度学习的双引擎螺旋闭环（Top-Down × Bottom-Up）',
              content: `                  [ 引擎 A：自顶向下 (Top-Down · fast.ai / API 实战) ]
                  先用高层工具在 2 天内做出能跑的端到端系统，建立直觉与正反馈
                        (例：调 API 做出混合检索 RAG / 用 Trainer 跑通分类模型)
                                            │
                                            ▼
                        在真实数据中撞到“黑盒痛点”并产生精准疑问
                   (为什么长文本注意力变慢？为什么 Loss 突然 NaN？为什么检索召回低？)
                                            │
                                            ▼
                  [ 引擎 B：自底向上 (Bottom-Up · Karpathy / Raschka 拆解) ]
                  关掉高级框架，用最小纯 Python / PyTorch 手写核心组件彻底穿透黑盒
                  (例：手写 micrograd 自动微分 / 手写 nanoGPT Attention / 手写 BM25+Cosine)
                                            │
                                            ▼
                        带着底层透视眼回到生产工程：架构调优与独立排障
                           (懂原理 -> 选对架构 -> 精准排查线上 Bug -> 开启下一圈螺旋)`
            },
            {
              type: 'table',
              title: '表 0-5：如何把“双引擎”落实到具体学习主题',
              headers: ['学习主题', '第一步：Top-Down（建立全局体感）', '第二步：Bottom-Up（彻底拆掉黑盒）'],
              rows: [
                ['深度学习基础', '用 `fast.ai` 或 PyTorch 高层 API 在 30 分钟内微调一个图像分类器并上线推理', '跟着 Karpathy `micrograd`，用 100 行纯 Python 从零手写标量自动微分与反向传播'],
                ['Transformer / LLM', '用 Hugging Face `transformers` 加载 Qwen/Llama-8B，体验流式生成与温度/Top-P 采样', '跟着 `nanoGPT` 或 Sebastian Raschka，从零手写 BPE、Causal Self-Attention、KV Cache 与训练循环'],
                ['RAG 检索增强', '用现成向量库搭建知识库问答，亲自观察哪些长难句查不准', '不用任何 RAG 框架，手写切片器、纯 NumPy 余弦相似度、BM25 与 RRF 倒数排名融合'],
                ['AI Agent 智能体', '接入 MCP Server 体验工具调用、多步规划与执行轨迹', '仅用原生 HTTP / SDK 的 `while` 循环手写 ReAct 状态机、工具注册表与错误回退机制']
              ]
            }
          ]
        },
        {
          id: 'sec-code-first-feynman',
          heading: '二、Code-First 刻意练习与费曼实验笔记法',
          blocks: [
            {
              type: 'text',
              content: '认知心理学中有一个著名的**能力错觉（Illusion of Competence）**：你在 B 站或 YouTube 上以 1.5 倍速看完 10 小时 Transformer 精讲，点头称赞“太清晰了我懂了”，但一旦合上视频面对空白编辑器，连 Query/Key/Value 的张量维度变化都写不出来。\n\n破解能力错觉的唯一方法，是把学习动作从“被动观看”彻底改为 **Code-First 四步刻意练习循环**：\n1. **Run（跑通基准）**：把参考代码在本地跑起来，记录初始 Loss、指标与耗时。\n2. **Break（故意破坏）**：像科学家做消融实验一样**故意弄坏它**——把学习率放大 100 倍看看梯度怎么爆炸？删掉 `LayerNorm` 或残差连接看看深层网络如何退化？去掉 Attention 的缩放因子 `1/sqrt(d_k)` 看看 Softmax 如何饱和？\n3. **Inspect（张量透视）**：在关键每一行断言 Tensor 的 `shape`、`dtype` 和数值分布（mean/std/max），在脑中形成清晰的张量流动动画。\n4. **Rebuild & Feynman（空白重写 + 费曼输出）**：关掉参考代码从空文件独立复现，并写一篇带真实实验截图与消融表格的技术笔记，用大白话讲给“三个月前的自己”听。'
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Code-First 刻意练习模板：张量维度断言 + 受控消融实验记录',
              content: `import math
import torch
import torch.nn.functional as F

def scaled_dot_product_attention_demo(
    q: torch.Tensor, k: torch.Tensor, v: torch.Tensor, use_scale: bool = True
) -> tuple[torch.Tensor, torch.Tensor]:
    """
    通过 Break 实验亲眼验证 Attention 缩放因子 1/sqrt(d_k) 的必要性：
    当 use_scale=False 且 d_k 较大时，logits 方差增大导致 Softmax 梯度趋近于 0。
    """
    B, H, T, D = q.shape
    assert k.shape == (B, H, T, D) and v.shape == (B, H, T, D), "Q/K/V 维度必须严格对齐"

    # (B, H, T, D) @ (B, H, D, T) -> (B, H, T, T)
    scores = q @ k.transpose(-2, -1)
    if use_scale:
        scores = scores / math.sqrt(D)

    # 因果掩码：禁止当前位置偷看未来 Token
    mask = torch.triu(torch.ones(T, T, device=q.device, dtype=torch.bool), diagonal=1)
    scores = scores.masked_fill(mask, float("-inf"))

    attn_weights = F.softmax(scores, dim=-1)
    out = attn_weights @ v  # (B, H, T, D)
    assert out.shape == (B, H, T, D)
    return out, attn_weights

# 对比实验：观察 d_k=128 时去掉缩放因子的 Softmax 熵坍缩（几乎退化为 one-hot）
torch.manual_seed(42)
q = torch.randn(1, 1, 16, 128)
k = torch.randn(1, 1, 16, 128)
v = torch.randn(1, 1, 16, 128)

_, w_scaled = scaled_dot_product_attention_demo(q, k, v, use_scale=True)
_, w_unscaled = scaled_dot_product_attention_demo(q, k, v, use_scale=False)
print(f"With scale    - 最大注意力权重均值: {w_scaled.max(dim=-1).values.mean():.4f}")
print(f"Without scale - 最大注意力权重均值: {w_unscaled.max(dim=-1).values.mean():.4f}  # 明显饱和")`
            },
            {
              type: 'callout',
              variant: 'tip',
              title: '🧪 科学实验黄金铁律：每次只改一个变量（Control Variables）',
              content: '无论是跑深度学习训练还是调 RAG/Agent 系统，新手最常犯的错就是“一次同时改了切分长度、换了 Embedding 模型、又重写了 System Prompt”，结果指标涨了也不知道是谁的功劳、跌了也不知道该回滚哪一项。**像做化学实验一样记录每次单变量实验表（Experiment Log），是你跨入专业 AI 工程师行列的标志。**'
            }
          ]
        },
        {
          id: 'sec-three-pass-paper',
          heading: '三、S. Keshav 三遍论文精读法：像研究员一样高效筛选与吃透 AI 论文',
          blocks: [
            {
              type: 'text',
              content: '滑铁卢大学教授 S. Keshav 在经典指南《How to Read a Paper》中提出了享誉计算机学术界与工业界的**三遍论文精读法（Three-Pass Approach）**。它的核心洞见极具反直觉力量：**绝对不要把一篇论文从第一页第一行按顺序逐字读到最后一页！** 你应该用极低成本的第一遍过滤掉 80% 不值得精读的论文，把宝贵精力留给真正改写行业范式的 5% 奠基工作。'
            },
            {
              type: 'table',
              title: '表 0-6：三遍论文精读法在现代 LLM / AI 论文上的标准执行手册',
              headers: ['遍数', '耗时预算', '精确阅读动作（该看什么 / 该跳过什么）', '核心目标与止损决策'],
              rows: [
                [
                  '第一遍\n（Pass 1）\n鸟瞰与粗筛',
                  '5 ~ 10 分钟',
                  '1. 精读 Title、Abstract、Introduction 首尾段\n2. 只扫各级小标题（Section Headings），忽略正文\n3. 盯紧 Figure 1（总架构图）与 Table 1（主实验表）\n4. 读 Conclusion 与 Limitations\n5. 扫一眼 References 认出熟悉的前置工作',
                  '回答 **5C 问题**：\n· Category（属于预训练/对齐/推理/Agent 哪类？）\n· Context（建立在哪些前置论文之上？）\n· Correctness（假设是否合理、对比是否公平？）\n· Contributions（核心创新点一句话是什么？）\n· Clarity（写得是否清晰？）\n👉 **决策：淘汰 80% 低价值/非相关论文！**'
                ],
                [
                  '第二遍\n（Pass 2）\n抓方法与实验',
                  '45 ~ 60 分钟',
                  '1. 仔细研读 Method 章节与核心公式，但**跳过冗长的数学定理证明**\n2. 逐个核对所有图表坐标轴、误差棒与 Baseline 设置\n3. **重点精读消融实验（Ablation Study）**：拿掉作者的每个模块后指标降了多少？真正的增益到底来自新架构还是更多高质量数据？\n4. 标出未读过的关键参考文献并做边注疑问',
                  '达到**“能向同事在 5 分钟内白板复述清楚”**的程度：讲清这篇论文解决了什么痛点、核心机制如何运作、实验证据有多强、局限性在哪里。\n👉 **决策：工程应用类论文到此即可收手（覆盖 95% 需求）。**'
                ],
                [
                  '第三遍\n（Pass 3）\n虚拟重现与批判',
                  '4 ~ 8 小时',
                  '1. **虚拟重现（Virtually Re-implement）**：假设自己是作者，在完全相同的前提假设下，从头推导每一步公式与工程取舍\n2. 挑战作者的每一个隐含假设（算力成本、超参敏感度、数据泄漏风险、长尾失效场景）\n3. 结合官方开源仓库（如 GitHub）读懂核心 200 行实现，甚至在玩具数据上亲手复现关键模块',
                  '彻底内化为自己的武器库：能一眼发现论文未明说的工程暗坑（如训练不稳定性、隐藏显存开销），并能据此设计改进方案或落地到自家生产系统。'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'book',
              title: '📚 实战演练：如何用三遍法阅读《DeepSeek-R1》或《LoRA》论文？',
              content: '以阅读 *DeepSeek-R1* 为例：\n- **Pass 1（10 分钟）**：从摘要和图 1 秒懂核心发现——不经 SFT 纯靠可验证奖励的强化学习（R1-Zero + GRPO）就能涌现自我反思（Aha Moment），但存在可读性差/语言混杂问题；通过少量冷启动数据 + 多阶段 RL（R1）达到顶尖推理能力，且蒸馏到 7B/32B 小模型效果惊艳。\n- **Pass 2（1 小时）**：精读 GRPO 组相对优势公式（为何省去了昂贵的 Critic 模型）、奖励函数设计（准确性奖励 + 格式奖励，特意避免神经过程奖励模型 PRM 以防 Reward Hacking），以及第 4 章中作者坦诚记录的“失败尝试”（MCTS 与 PRM 为何没跑通——顶级论文的失败经验往往比成功配方更值钱！）。\n- **Pass 3（半天）**：对照开源的 GRPO 训练代码，推算每步采样 `G=16` 条长推理链时的显存与 Rollout 耗时瓶颈，并在小型数学子集上亲手验证格式奖励曲线。'
            }
          ]
        },
        {
          id: 'sec-model-card-audit',
          heading: '四、专业级技能：看穿 Hugging Face Model Card 与 `config.json`',
          blocks: [
            {
              type: 'text',
              content: '每天都有新模型在社交媒体高喊“开源最强、吊打闭源旗舰”。作为理性 AI 工程师，你的第一反应绝不应该是转发惊叹，而是立刻点开它的 Hugging Face 仓库，打开 `Files and versions` 里的 **`config.json`** 与 **Model Card**，在 3 分钟内完成架构体检、显存核算与真实性审计。'
            },
            {
              type: 'code',
              lang: 'json',
              title: '实战解剖：一份典型的现代 8B 大模型 config.json（如 Llama-3 / Qwen 架构风格）',
              content: `{
  "architectures": ["LlamaForCausalLM"],
  "hidden_size": 4096,               // 模型隐层维度 d_model
  "num_hidden_layers": 32,           // Transformer Decoder 层数 L
  "num_attention_heads": 32,         // Query 头数 H_q -> 单头维度 head_dim = 4096 / 32 = 128
  "num_key_value_heads": 8,          // KV 头数 H_kv -> GQA 分组查询注意力！KV Cache 直接压缩 32/8 = 4 倍
  "intermediate_size": 14336,        // SwiGLU FFN 中间维度（含 gate/up/down 三个投影矩阵，约 3.5 * d_model）
  "max_position_embeddings": 131072, // 支持最大上下文窗口 128K Token
  "rope_theta": 500000.0,            // RoPE 基频从传统 10000 提升至 500000，支撑超长上下文外推
  "rms_norm_eps": 1e-05,             // 使用更高效的 RMSNorm 替代传统 LayerNorm
  "vocab_size": 128256,              // 大词表（128K）显著提升中文/代码压缩率，减少生成 Token 数
  "tie_word_embeddings": false,      // 输入 Embedding 与输出 LM Head 不共享权重（额外占 ~0.52B 参数）
  "torch_dtype": "bfloat16"          // 原生推理/训练精度 BF16（每参数占 2 字节）
}`
            },
            {
              type: 'list',
              ordered: false,
              title: '拿到 config.json 后的 3 个必备心算公式',
              items: [
                '**模型权重显存估算**：`权重显存 (GB) ≈ 参数量(B) × 每参数字节数`。例如 8B 模型：FP16/BF16（2 字节）约占 **16 GB**；INT8（1 字节）约 **8 GB**；INT4/AWQ/GPTQ（0.5 字节）约 **4 GB**（生产部署需额外留 20%~30% 给激活值与 KV Cache）。',
                '**GQA KV Cache 压缩比**：`Compression Ratio = num_attention_heads / num_key_value_heads`。上例 `32 / 8 = 4x`，意味着同等显存下你能支撑 4 倍并发请求或 4 倍上下文长度！',
                '**单 Token 全层 KV Cache 显存**：`2 (K和V) × num_hidden_layers × num_key_value_heads × head_dim × bytes_per_elem`。代入上例 BF16：`2 × 32 × 8 × 128 × 2 Bytes = 131,072 Bytes = 128 KB / Token`。处理 1 条 32K 上下文对话仅 KV Cache 就要吃掉 `32768 × 128 KB = 4 GB` 显存！'
              ]
            },
            {
              type: 'table',
              title: '表 0-7：识破模型发布“刷榜营销”的 5 大防骗审查清单',
              headers: ['审查维度', '常见注水/刷榜套路', '专业工程师的核查动作'],
              rows: [
                [
                  '数据污染\n(Data Contamination)',
                  '把 GSM8K、HumanEval、MMLU 等公开测试集或其改写题混入预训练/微调数据，导致榜单分数虚高但泛化极差',
                  '重点看发布时间**晚于模型知识截止日期**的动态防污染榜单（如 LiveCodeBench、AIME 最新年份题、SWE-bench Verified），以及独立第三方盲测'
                ],
                [
                  '评测协议不对等\n(Apples-to-Oranges)',
                  '自家模型用 5-shot + CoT + 采样 64 次多数投票（Maj@64），对比竞品却只贴对方的 0-shot Pass@1 分数',
                  '紧盯表格底部的极小字脚注（Footnotes），确认所有对比模型是否采用完全一致的 Prompt 模板、Sampling 温度、最大输出长度与评测框架'
                ],
                [
                  '推理耗时与成本隐藏',
                  '宣称小模型推理分反超旗舰模型，却隐瞒了它平均吐出 15,000 个隐藏思考 Token、耗时 90 秒才能答出一道简单题',
                  '查阅独立基准（如 Artificial Analysis）的“质量 vs 延迟（TTFT/端到端耗时） vs 总 Token 费用”帕累托图，而非只看单一准确率'
                ],
                [
                  'Base vs Instruct 混谈',
                  '只给出预训练基座（Base）的 Few-shot 补全分，却不交代指令遵循、拒答率、多轮对话与 JSON 工具调用稳定性',
                  '核查 Model Card 中是否区分了 Base 与 Instruct/Chat 权重，并用你自己的 **50 条业务私有黄金评测集** 跑一遍真实盲测'
                ],
                [
                  '开源协议商业陷阱\n(License Risk)',
                  '仓库挂着“Open Source”名号，实际协议却是 `CC-BY-NC`（禁止商用）或带有严格 MAU 限制/竞品输出禁用条款的自定义协议',
                  '上生产前必须检查仓库 `LICENSE` 文件：优先确认是否为标准 **Apache-2.0 / MIT**；若为 Llama / Gemma 等定制协议，务必让法务/负责人核对月活与衍生训练限制'
                ]
              ]
            },
            {
              type: 'qa',
              items: [
                {
                  q: '问：读英文原版论文速度太慢、公式看不懂，能直接扔给大模型帮我总结吗？',
                  a: '可以作为 **Pass 1 的辅助加速器**，但绝对不能完全外包思考。正确的“人机协同读论文”工作流是：自己先花 5 分钟看懂 Title、Abstract 与图 1，再让 AI 针对你不熟的背景术语、符号表（Notation）或特定公式的物理直觉做解释；但**主实验表、消融实验的公平性审查，以及核心代码的走读必须亲眼核对原文**，因为 LLM 总结论文时经常会平滑掉作者刻意隐藏的局限性与实验瑕疵。'
                },
                {
                  q: '问：为什么要强调手算 KV Cache 和显存，不能直接部署报错了再换大卡吗？',
                  a: '在生产容量规划和面试系统设计中，**“估算（Back-of-the-Envelope Calculation）”是架构师的基本功**。比如老板问你“一张 80GB H100 跑 70B INT4 模型，能同时扛住多少个 16K 上下文的并发用户？”，如果你能用 `config.json` 的 GQA 参数在 30 秒内算出权重占 35GB、剩余 45GB 给 KV Cache 除以单条 16K 序列显存得出精确并发上限，你就直接把模糊的玄学变成了严谨的工程决策。'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'ai-frontier-resources',
      title: '3. 全球权威 AI 学习网站地图与自主追踪最前沿 SOP',
      difficulty: '入门',
      readTime: '20 分钟',
      summary: '一份精准到“学什么知识去哪个网站、怎么用、产出什么”的全球权威站点地图，外加日 15 分钟 / 周 2 小时 / 双周实践的永久前沿追踪 SOP 与自动化脚本。',
      tags: ['权威学习网站', '信息降噪', '前沿雷达', 'arXiv API', '追踪 SOP'],
      books: ['《AI Engineering (2025)》Ch.1', '《How to Read a Paper》S. Keshav'],
      enterpriseContext: '技术半年一迭代，任何静态教程终有过时的一天；真正让你在 2027、2028 年依然立于不败之地的，不是背下今天的某款框架 API，而是拥有直连全球一手源头的信息雷达与极高信噪比的持续学习 SOP。',
      sections: [
        {
          id: 'sec-signal-noise-pyramid',
          heading: '一、建立信息免疫系统：AI 信息信噪比金字塔',
          blocks: [
            {
              type: 'text',
              content: 'AI 领域最可怕的不是信息太少，而是**低质噪音把你彻底淹没**。每当一家大厂发一篇技术报告，24 小时内社交媒体上就会涌现上万篇二手搬运、情绪焦虑贴与“彻底颠覆人类”的标题党。如果你的信息食谱停留在金字塔底层，你每天越努力刷手机，认知反而越碎片化、越焦虑。\n\n顶级 AI 工程师的信息架构遵循严格的**信噪比金字塔（Signal-to-Noise Pyramid）**：把 80% 的时间集中在 **Level 1 一手源头** 与 **Level 2 顶级专家策展**，彻底戒断 Level 3 营销噪音。'
            },
            {
              type: 'diagram',
              title: '图 0-3：AI 信息信噪比金字塔（Signal-to-Noise Pyramid）',
              content: `                              /\\
                             /  \\         Level 1：一手原创源头（最高信噪比 · 必看）
                            / L1 \\        · arXiv 原始论文 / 官方开源代码 / Model Card
                           /______\\       · 顶尖实验室工程博客 (Anthropic Engineering 等)
                          /        \\      · 独立透明评测基准 (Artificial Analysis) & 协议标准 (MCP)
                         /    L2    \\     Level 2：一线大师策展与深度精读（高效率 · 常看）
                        /____________\\    · Hugging Face Daily Papers / alphaXiv 同行评议
                       /              \\   · Sebastian Raschka / Lilian Weng / Chip Huyen 深度长文
                      /       L3       \\  Level 3：二手快讯、营销 PR 与情绪标题党（极低信噪比 · 戒断）
                     /__________________\\ · “炸裂！一夜变天！”自媒体 / 无代码实测的榜单吹捧 / 贩卖焦虑卖课号`
            }
          ]
        },
        {
          id: 'sec-authoritative-site-atlas',
          heading: '二、全球权威 AI 学习网站精确地图：去哪学什么？怎么用？',
          blocks: [
            {
              type: 'text',
              content: '不要再把几十个网址堆在书签夹里吃灰了。下面按你的学习阶段与工程需求，将全球最权威、经受过时间检验的免费/开放核心站点划分为 **4 大战区**，明确告诉你**何时打开哪个网站、具体看哪部分、以及学完该产出什么**。'
            },
            {
              type: 'table',
              title: '表 0-8：战区一 — 数学直觉与机器学习/深度学习基石（Foundations）',
              headers: ['权威站点（可点击）', '解决什么核心痛点', '精确使用方法与避坑提示', '推荐学习产出'],
              rows: [
                [
                  '[3Blue1Brown](https://www.3blue1brown.com/)',
                  '彻底打通线性代数、微积分、神经网络、反向传播与 Transformer 注意力的**几何视觉直觉**',
                  '按顺序刷完《线性代数的本质》《微积分的本质》《深度学习（含 GPT/Attention 专题）》播放列表；只看直觉不死记公式，每集配合暂停手画示意图',
                  '用 1 页画图笔记向朋友讲清“矩阵乘法=空间变换”和“Attention=上下文动态路由”'
                ],
                [
                  '[动手学深度学习 d2l.ai](https://zh.d2l.ai/)',
                  '中文世界最权威的**公式 + PyTorch 代码一一对应**的深度学习现代教材（李沐等著）',
                  '不要通读全书当字典！精选精读：预备知识、多层感知机、现代卷积网络（ResNet）、注意力机制与 Transformer 章节，每一节务必敲完“从零开始实现”代码块',
                  '在本地跑通所有核心章节 Notebook，并完成每章末尾 1-2 道改动超参的练习题'
                ],
                [
                  '[fast.ai](https://course.fast.ai/)',
                  'Jeremy Howard 亲授，**自顶向下（Top-Down）**建立深度学习工程直觉与调参手感的神课',
                  '跟完 *Practical Deep Learning for Coders* 前半部分，重点学习作者如何看验证集误差、找 Learning Rate、做数据增强和快速验证业务假设',
                  '用真实公开或自采数据集，3 天内训练并上线 1 个可交互的端到端小型模型 Demo'
                ],
                [
                  '[Stanford CS229](https://cs229.stanford.edu/)',
                  '传统机器学习数学推导与统计学习理论天花板（回归、GLM、SVM、偏差-方差、集成学习）',
                  '不建议零基础第一周死啃！建议在会用 Scikit-learn 之后，把它的官方 Lecture Notes 当作**按需查阅的数学原理字典**，重点吃透正则化、交叉验证与偏差-方差分解',
                  '推导并手写 Logistic Regression / Softmax 交叉熵梯度，彻底明白传统 ML 的数学根基'
                ]
              ]
            },
            {
              type: 'table',
              title: '表 0-9：战区二 — 大模型底层、微调、智能体与工程实战核心课（LLM & Agents）',
              headers: ['权威站点（可点击）', '解决什么核心痛点', '精确使用方法与避坑提示', '推荐学习产出'],
              rows: [
                [
                  '[Karpathy Zero to Hero](https://karpathy.ai/zero-to-hero.html)',
                  '从零手写自动微分、语言模型、BPE 分词器到 GPT-2，**彻底粉碎对大模型的神秘感**',
                  '全系列免费且含金量极高！务必按 `micrograd -> makemore -> Let\'s build GPT -> Tokenizer` 顺序一行行跟着敲，不要倍速干看',
                  '自己 GitHub 仓库里拥有一套完全读懂并带中文注释的 `micrograd` 与 `nanoGPT` 复现代码'
                ],
                [
                  '[Stanford CS336](https://stanford-cs336.github.io/spring2025/)',
                  '**工业界大模型从零构建天花板（Language Modeling from Scratch）**：覆盖系统并行、GPU 内存分析、数据清洗、Scaling Laws 与后训练对齐',
                  '直接看课程主页公开的 Lectures 与 Assignments（作业极具实战价值：从手写 BPE、Transformer、Optimizer 到多卡优化与数据过滤），是冲击算法/MLSys 岗的杀手锏',
                  '完成 Assignment 1（基础模型+训练循环）与系统 Profiling 报告，直接可作为高含金量技术博客'
                ],
                [
                  '[Hugging Face Learn (LLM/Agents/MCP/Context)](https://huggingface.co/learn)',
                  '一站式免费互动实战课程，紧跟社区最新标准：涵盖 **LLM Course、AI Agents Course、MCP Course** 及微调/评估生态',
                  '按需切入：夯实生态刷 *LLM Course*，冲刺应用与工具协议重点刷 *Agents Course* 与 *MCP Course*，顺手完成官方实战单元与评测任务',
                  '独立发布 1 个开源 MCP Server 或评估完善的 Agent 应用到 Hugging Face Spaces'
                ],
                [
                  '[DeepLearning.AI](https://www.deeplearning.ai/short-courses/)',
                  '吴恩达与 Anthropic、OpenAI、LangChain 等一线团队联合推出的 **1-2 小时前沿专题短课**',
                  '不要贪多全刷！专门用于**周末快速摸底某个新细分领域**（如 Evals、Context Engineering、MCP、Reasoning、Agent Memory），用内置 Jupyter 直接跑实验',
                  '把 1 门短课的核心模式抽离出来，脱离教学框架用纯 Python 重构进自己的主项目'
                ]
              ]
            },
            {
              type: 'table',
              title: '表 0-10：战区三 — 全球前沿论文雷达与知识脉络图谱（Frontier Papers）',
              headers: ['权威站点（可点击）', '解决什么核心痛点', '精确使用方法与避坑提示', '推荐学习产出'],
              rows: [
                [
                  '[Hugging Face Daily Papers](https://huggingface.co/papers)',
                  '每日 AI 社区高信号论文策展：把海量预印本过滤成**每天最值得看的 5-10 篇**，并一键直达开源权重、数据集与 Demo',
                  '每天早上花 10 分钟扫一遍前一天高赞榜单，只点开有开源代码/权重或直接相关方向的论文做 Pass 1（5 分钟粗筛）',
                  '每周精选 1-2 篇高价值论文加入待精读清单，淘汰其余 90%'
                ],
                [
                  '[alphaXiv](https://www.alphaxiv.org/)',
                  '在 arXiv 论文上叠加**公开同行评议、作者亲自答疑与高赞技术讨论**，帮你瞬间看穿论文隐蔽槽点',
                  '神级技巧：看到任何 `arxiv.org/abs/xxxx` 链接，直接把地址栏里的 `arxiv` 改成 `alphaxiv` 回车，就能直接看到全球研究者的尖锐点评与复现反馈',
                  '阅读论文 Pass 2 前先看一遍 alphaXiv 社区讨论，快速定位最受争议的实验表格'
                ],
                [
                  '[arXiv cs.CL/cs.LG](https://arxiv.org/list/cs.CL/recent)',
                  '大模型/NLP（`cs.CL`）与机器学习（[arXiv cs.LG](https://arxiv.org/list/cs.LG/recent)）的一手预印本原产地，0 延迟接触最前沿原始论文',
                  '不要肉眼硬刷几百条列表！用关键词过滤或编写下方提供的 arXiv API Python 脚本，按关注主题自动生成每周高相关摘要',
                  '搭建自己的自动化论文关键词监控脚本，精准捕获细分领域（如 GRPO、KV Cache、Agent Eval）新作'
                ],
                [
                  '[Connected Papers](https://www.connectedpapers.com/)',
                  '快速摸清一个陌生子领域的**前世今生**：输入 1 篇论文，秒级画出视觉化引文相似图谱',
                  '进入新方向（如 Speculative Decoding 或 GraphRAG）时，放入 1 篇经典代表作，立刻点击 **Prior Works（必读奠基前作）** 与 **Derivative Works（最新演进综述）**',
                  '30 分钟内梳理出该子领域 5-8 篇核心里程碑论文阅读顺序，告别盲人摸象'
                ]
              ]
            },
            {
              type: 'table',
              title: '表 0-11：战区四 — 顶级实战工程博客、客观基准与开放协议（Blogs, Benchmarks & Specs）',
              headers: ['权威站点（可点击）', '解决什么核心痛点', '精确使用方法与避坑提示', '推荐学习产出'],
              rows: [
                [
                  '[Anthropic Engineering](https://www.anthropic.com/engineering)',
                  '**工业界 Agent 与上下文工程的黄金标准文档**（如 *Building Effective Agents*、*Effective Context Engineering*、*Multi-Agent Research System*）',
                  '篇篇都是凝聚了大规模生产血泪教训的硬核长文，建议每出必精读，尤其关注它如何用极简架构打败过度复杂的框架',
                  '把文章中的 Workflow 模式（Routing/Evaluator-Optimizer）与 Context 压缩技巧直接落进自己的代码库'
                ],
                [
                  '[Lil\'Log](https://lilianweng.github.io/)',
                  'OpenAI 前研究副总裁 Lilian Weng 的**教科书级专题深度综述**（覆盖 LLM Powered Agents、Hallucination、Reward Hacking、Thinking LLMs、Diffusion）',
                  '每当你需要系统性扫盲一个核心专题，先来 Lil\'Log 搜一下有没有对应综述；文末的 References 本身就是顶级书单',
                  '结合综述画出专题知识树，并挑出其中 2 篇最核心的原始论文做 Pass 2 精读'
                ],
                [
                  '[Ahead of AI (Raschka)](https://magazine.sebastianraschka.com/)',
                  'Sebastian Raschka 撰写的**大模型架构解剖、开源权重横向对比与推理模型演进深析**',
                  '重点关注他的《Big LLM Architecture Comparison》等长文，极其擅长把复杂的架构差异（MoE、GQA、MLA、Sliding Window）拆解成一目了然的对照图',
                  '建立自己持续更新的“主流开源模型架构演进对比表”'
                ],
                [
                  '[Chip Huyen](https://huyenchip.com/blog/)',
                  '**AI Engineering 系统设计、数据工程、RAG、Evals 与生产级 MLOps** 的顶级实战思考',
                  '结合《AI Engineering》原书阅读她的长篇技术随笔（如 *Building A Generative AI Platform*、*Agents*），培养端到端系统架构师视角',
                  '对照她的生产平台参考架构，给自己的简历作品集补齐网关、缓存、护栏与评估模块'
                ],
                [
                  '[Artificial Analysis](https://artificialanalysis.ai/)',
                  '全球最权威的独立第三方大模型性能雷达：**智能质量分、吞吐速度（Tokens/s）、首字延迟（TTFT）与价格的帕累托前沿**',
                  '技术选型前必查！不要听信任何厂商单方面海报，直接按“性价比（Price vs Intelligence）”与“低延迟实时交互（TTFT）”筛选最适合当前业务场景的模型',
                  '为你的项目制定一份有数据支撑的“大小模型路由与成本预算选型报告”'
                ],
                [
                  '[MCP Docs](https://modelcontextprotocol.io/)',
                  '**Model Context Protocol（模型上下文协议）** 官方规范文档，正在成为 AI 连接外部工具、数据库与本地环境的“USB-C 统一接口”',
                  '精读 Architecture（Host / Client / Server、Resources / Tools / Prompts 三原语）与 Python/TypeScript SDK 快速上手指南',
                  '亲手编写并调试 1 个可复用、带权限校验的自定义 MCP Server（如对接企业内部文档或 SQL 查询）'
                ]
              ]
            }
          ]
        },
        {
          id: 'sec-frontier-sop',
          heading: '三、永久自主追踪最前沿 SOP（2027+ 依然有效）与自动化雷达脚本',
          blocks: [
            {
              type: 'text',
              content: '拥有了权威站点地图，还需要一套**低摩擦、反焦虑、可坚持十年**的节奏机制。以下是一套在硅谷与国内顶尖 AI 团队广泛实践的 **“日 15 分钟 · 周 2 小时 · 双周微实战”前沿追踪 SOP**。严格按节奏执行，你既不会被日常工作淹没，也绝不会错过真正改变行业走向的范式转移。'
            },
            {
              type: 'table',
              title: '表 0-12：反焦虑 AI 前沿持续追踪标准作业程序（SOP）',
              headers: ['周期与时长', '固定动作清单', '覆盖信源', '明确禁止事项（防 FOMO）'],
              rows: [
                [
                  '每日 Daily\n（15 分钟）\n轻量雷达扫描',
                  '1. 扫一遍 HF Daily Papers 标题与高赞 Top 5（5 分钟）\n2. 挑 1 篇最相关论文做 Pass 1 粗筛或看 alphaXiv 热评（7 分钟）\n3. 将极少数真正值得深读的链接丢进“周末待读池”（3 分钟）',
                  'Hugging Face Daily Papers + alphaXiv + 自建聚合脚本',
                  '❌ 严禁在工作日碎片时间陷入 2 小时漫无目的刷社媒；\n❌ 严禁看到新框架就立刻放下手头任务去重装环境'
                ],
                [
                  '每周 Weekly\n（2 小时）\n深度消化与沉淀',
                  '1. 从“周末待读池”中只选 **1 篇重磅论文** 做 Pass 2（60 分钟）或精读 **1 篇长篇权威工程博客**（如 Anthropic / Raschka / Lil\'Log）\n2. 检查一次 Artificial Analysis 是否有颠覆性性价比新模型发布（15 分钟）\n3. 输出 **1 篇 500 字费曼复盘卡片**：它解决了什么老问题？有没有水分？对我当前系统有什么启发？（45 分钟）',
                  'Anthropic Engineering / Ahead of AI / Lil\'Log / Chip Huyen / Artificial Analysis',
                  '❌ 严禁只收藏不总结；\n❌ 严禁同时开 5 个浏览器标签页半途而废'
                ],
                [
                  '双周 Bi-weekly\n（半天 3-4 小时）\n真刀真枪微实验',
                  '1. 从过去两周最令人兴奋的 1 项新技术中（如新量化格式、新 MCP 工具、新 Context 压缩技巧或新开源小模型），搭建一个 **不超过 150 行代码的最小验证 PoC**\n2. 用你自己的私有微型 Eval 集实测对比：它真的比你现有方案更准、更快或更便宜吗？\n3. 记录结论：值得引入生产 / 暂不成熟继续观望',
                  'GitHub 官方源码 / Model Card / 自有 Eval 评测脚本',
                  '❌ 严禁仅凭别人评测截图下结论，任何技术不经自己机器跑通评测，一律不算掌握'
                ]
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '动手构建零噪音个人前沿雷达：纯标准库拉取 HF Daily Papers & arXiv API',
              content: `import json
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

def fetch_hf_hot_papers(min_upvotes: int = 25, keywords: tuple[str, ...] = ("agent", "reasoning", "context", "kv")) -> list[dict]:
    """拉取 Hugging Face Daily Papers 公开接口，按社区赞数与关注领域过滤高信号论文。"""
    url = "https://huggingface.co/api/daily_papers"
    req = urllib.request.Request(url, headers={"User-Agent": "AI-Frontier-Radar/1.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        items = json.loads(resp.read().decode("utf-8"))

    matched = []
    for item in items:
        paper = item.get("paper", {})
        upvotes = paper.get("upvotes", 0)
        title = paper.get("title", "")
        summary = paper.get("summary", "")
        text = f"{title} {summary}".lower()

        if upvotes >= min_upvotes and any(kw in text for kw in keywords):
            arxiv_id = paper.get("id", "")
            matched.append({
                "title": title,
                "upvotes": upvotes,
                "alphaxiv_url": f"https://www.alphaxiv.org/abs/{arxiv_id}",
                "hf_url": f"https://huggingface.co/papers/{arxiv_id}",
            })
    return sorted(matched, key=lambda x: x["upvotes"], reverse=True)

def fetch_arxiv_recent(category: str = "cs.CL", query: str = "context engineering", max_results: int = 5) -> list[dict]:
    """直接查询 arXiv 官方 Atom XML API，获取一手最新预印本。"""
    search_query = f'cat:{category} AND all:"{query}"'
    params = urllib.parse.urlencode({
        "search_query": search_query,
        "start": 0,
        "max_results": max_results,
        "sortBy": "submittedDate",
        "sortOrder": "descending",
    })
    url = f"https://export.arxiv.org/api/query?{params}"
    with urllib.request.urlopen(url, timeout=15) as resp:
        root = ET.fromstring(resp.read())

    ns = {"atom": "http://www.w3.org/2005/Atom"}
    results = []
    for entry in root.findall("atom:entry", ns):
        arxiv_url = entry.find("atom:id", ns).text.strip()
        results.append({
            "title": " ".join(entry.find("atom:title", ns).text.split()),
            "published": entry.find("atom:published", ns).text[:10],
            "alphaxiv_url": arxiv_url.replace("arxiv.org", "www.alphaxiv.org"),
        })
    return results

if __name__ == "__main__":
    print("=== 今日高信号 HF 论文 ===")
    for p in fetch_hf_hot_papers()[:5]:
        print(f"[👍 {p['upvotes']}] {p['title']}\\n  -> {p['alphaxiv_url']}")`
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🏢 架构师心法：用“半衰期”决定你该把时间花在哪里',
              content: '把所有 AI 知识按**知识半衰期（Half-Life）**分类：\n- **长半衰期知识（10 年+ 不过时）**：线性代数/概率统计直觉、梯度下降、信息检索（BM25/向量）、评估统计学、分布式与内存层次结构、软件工程解耦设计——**花 70% 的深度时间打牢！**\n- **中半衰期知识（2-5 年有效）**：Transformer 核心变体（GQA/RoPE/MoE）、RL 后训练范式、Context Engineering、MCP 协议标准——**花 20% 的时间穿透原理！**\n- **短半衰期知识（3-6 个月即变）**：某个特定框架的链式语法糖、某个版本模型的玄学 Prompt 咒语——**只花 10% 的时间即查即用，绝不死记硬背！**'
            },
            {
              type: 'qa',
              items: [
                {
                  q: '问：如何判断周末爆火的一个新 AI 开源框架，是“必须马上学的下一代标准”，还是“三个月后无人问津的过气炒作”？',
                  a: '使用**四维冷静过滤法**：（1）**看抽象本质**：它解决的是一个长期存在的底层硬问题（如 KV Cache 碎片化、跨工具通信标准化），还是仅仅把原生 API 包装得更花哨？（2）**看核心代码量与 Issue 区**：真正优秀的工具往往接口极简、源码清晰；如果它用 50 层抽象包裹一个 `while` 循环且 Issue 里全是无法 Debug 的堆栈抱怨，果断绕行；（3）**看 2 周冷却效应**：90% 的营销热点过两周就会销声匿迹，真正改变生态的工具（如 PyTorch、vLLM、MCP）两周后社区讨论只会更深入；（4）**跑 1 小时最小 PoC**：在隔离分支上用自家业务评测集跑一遍，指标没提升绝不引入主线。'
                },
                {
                  q: '问：面对那么多顶级英文网站（CS336、Anthropic Engineering、arXiv），英语阅读吃力怎么办？',
                  a: '这是每个中国技术人都能在 2 个月内跨过的门槛。核心诀窍是**“沉浸式双语过渡 + 专有名词去恐惧”**：计算机英文论文与工程博客的语法极其简单且句式高度重复，真正卡住你的只是大约 300 个高频专业词汇（如 Ablation、Distillation、Contamination、Latency、Throughput、Hallucination）。使用沉浸式双语对照阅读器先保持阅读流畅度，同时**强制自己保留所有核心英文术语原词**（不要强行背诵五花八门的中文意译），坚持按 SOP 读完 15 篇一手英文长文后，你会惊喜地发现自己已经能够无障碍直读全球第一手技术源头。'
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ai-ex-p0-01',
      chapterId: 'ai-career-roadmap',
      type: 'single',
      difficulty: '入门',
      tags: ['AI 应用工程师', 'Evals', '工程纵深'],
      source: '《AI Engineering (2025)》Ch.1 + 2026 企业招聘实务',
      question: '2026 年企业在招聘“AI 应用 / Agent 工程师”时，最能区分“15 分钟套壳玩具开发者”与“可交付生产系统的专业工程师”的核心分水岭是什么？',
      options: [
        '是否背诵了 200 条万能 Prompt 咒语模板，并接入了市面上最火的 5 个 Multi-Agent 框架',
        '是否建立了由黄金测试集驱动的自动化 Evals 闭环、显式失败护栏（熔断/重试/结构化校验）、上下文工程优化以及延迟与 Token 成本监控',
        '是否拥有 8 张 H100 显卡，并习惯在遇到任何业务问答错误时第一时间进行全参数微调',
        '是否能够脱离所有外部工具，纯手写 10 万行 CUDA 底层算子代码'
      ],
      answer: 1,
      hint: '回顾第 1 章对“玩具 Demo vs 生产级 AI 工程”的对比清单，思考大模型应用最大的不确定性痛点。',
      explanation: '生产级 AI 应用的核心挑战在于基础模型的概率性与不确定性。单纯堆砌框架或 Prompt 咒语没有护城河；全参微调既昂贵又不擅长处理动态事实知识；CUDA 算子属于 MLSys 工程师核心栈。唯独**自动化 Evals 回归体系、检索与上下文工程、显式容错护栏及可观测/成本账本**，才是 AI 应用工程师交付高可靠业务系统的核心分水岭。'
    },
    {
      id: 'ai-ex-p0-02',
      chapterId: 'ai-career-roadmap',
      type: 'scenario',
      difficulty: '中级',
      tags: ['求职作品集', '架构决策', '项目打磨'],
      source: '2026 一线大厂 AI 应用岗技术终面高频场景',
      question: '场景题：你拥有 2 年 Python 后端经验，计划 6 个月后转行冲击一线厂 AI 应用/Agent 工程师。为了打造 1 个能扛住面试官 30 分钟深度追问的“旗舰简历项目”，以下 5 项设计决策中，哪些是真正高含金量的关键实践？（请勾选所有正确项）',
      checklist: [
        {
          text: '构建包含 150+ 真实难例与边界问题的黄金评测集（`evals/`），每次调整检索切片、Rerank 或 Prompt 后自动产出 Recall@5、幻觉率、P95 延迟与单次成本对比表',
          isKey: true
        },
        {
          text: '在 README 中写明架构决策记录（ADR）：对比单模型确定性 Workflow 与复杂多智能体的延迟/失败率，解释为何先用可控状态机 + 轻量 MCP 工具调用解决业务问题',
          isKey: true
        },
        {
          text: '为项目设计显式生产护栏：包括结构化输出 Schema 校验与退避重试、工具调用最大步数熔断、超时降级策略以及 Prompt Caching 成本优化',
          isKey: true
        },
        {
          text: '把市面上最火的 6 个 Agent 编排框架全部塞进同一个项目，哪怕只是为了完成一个简单的 FAQ 问答，以此证明自己“技术栈全面”',
          isKey: false
        },
        {
          text: '省去测试集建设，直接录一段挑好角度、成功回答 3 个简单问题的炫酷前端动图放进简历，遇到线上偶发幻觉只需口头承诺“换更贵的大模型就好”',
          isKey: false
        }
      ],
      hint: '想想资深技术面试官最怕招到哪类候选人（盲目堆框架、无量化验证），又最欣赏哪类候选人（数据驱动、懂得克制与容错）。',
      explanation: '顶级简历作品集的核心在于**可验证的工程纵深**：自动化 Evals 证明你的优化不是玄学，ADR 架构取舍证明你具备成熟的系统工程判断力，生产护栏与成本优化证明你具备上线兜底能力。反之，为了炫技强行堆砌冗余框架，或只靠 3 条精挑细选的动图展示“肉眼验证”，在资深面试官眼中属于典型的扣分反模式。'
    },
    {
      id: 'ai-ex-p0-03',
      chapterId: 'ai-career-roadmap',
      type: 'code',
      difficulty: '中级',
      tags: ['成本核算', 'Prompt Caching', 'Token 经济学'],
      source: '生产级 LLM 应用预算评估实战',
      question: '编码实战：在 AI 应用系统设计中，精准核算 Token 成本是上线前的必修课。假设某服务每天处理 `daily_requests` 次请求，每次输入 `input_tokens`、输出 `output_tokens`，其中 `cache_hit_ratio`（如 `0.8` 表示 80%）的输入 Token 命中 Prompt Caching 享受 `0.1` 折优惠（即单价乘以 `0.1`），其余未命中部分按原价计算。请补全下方计算**单次请求平均输入费用 `input_cost`** 的核心 Python 表达式（价格单位为美元 / 百万 Token）。',
      code: `def estimate_monthly_llm_cost(
    daily_requests: int,
    input_tokens: int,
    output_tokens: int,
    input_price_per_m: float,   # 未缓存输入单价 ($ / 1M tokens)
    output_price_per_m: float,  # 输出单价 ($ / 1M tokens)
    cache_hit_ratio: float = 0.8,
    cache_discount: float = 0.1,  # 命中缓存部分按 0.1 倍计费
) -> float:
    # 1. 计算等效输入 Token 计费系数（未命中按 1.0，命中按 cache_discount）
    effective_input_factor = ___
    input_cost = (input_tokens / 1_000_000) * input_price_per_m * effective_input_factor
    output_cost = (output_tokens / 1_000_000) * output_price_per_m
    return round((input_cost + output_cost) * daily_requests * 30, 2)`,
      codeLang: 'python',
      placeholder: '填写计算 effective_input_factor 的 Python 表达式',
      acceptedAnswers: [
        '(1 - cache_hit_ratio) + cache_hit_ratio * cache_discount',
        '1 - cache_hit_ratio + cache_hit_ratio * cache_discount',
        'cache_hit_ratio * cache_discount + (1 - cache_hit_ratio)',
        'cache_hit_ratio * cache_discount + 1 - cache_hit_ratio',
        '(1.0 - cache_hit_ratio) + cache_hit_ratio * cache_discount',
        '1 - cache_hit_ratio * (1 - cache_discount)'
      ],
      solutionCode: `def estimate_monthly_llm_cost(
    daily_requests: int,
    input_tokens: int,
    output_tokens: int,
    input_price_per_m: float,
    output_price_per_m: float,
    cache_hit_ratio: float = 0.8,
    cache_discount: float = 0.1,
) -> float:
    # 未命中部分 (1 - cache_hit_ratio) 付全价，命中部分 cache_hit_ratio 付 cache_discount 折
    effective_input_factor = (1 - cache_hit_ratio) + cache_hit_ratio * cache_discount
    input_cost = (input_tokens / 1_000_000) * input_price_per_m * effective_input_factor
    output_cost = (output_tokens / 1_000_000) * output_price_per_m
    return round((input_cost + output_cost) * daily_requests * 30, 2)

# 示例：日 10 万请求，单次 8K 输入 + 500 输出，输入 $3/M，输出 $15/M，80% 缓存命中
# effective_input_factor = 0.2 + 0.8 * 0.1 = 0.28（输入费用直接省下 72%！）
print(estimate_monthly_llm_cost(100_000, 8000, 500, 3.0, 15.0, 0.8, 0.1))`,
      hint: '把 100% 的输入 Token 拆为两份：未命中比例 `(1 - cache_hit_ratio)` 乘以 `1`，加上命中比例 `cache_hit_ratio` 乘以 `cache_discount`。',
      explanation: '在生产级 Agent 与长上下文 RAG 系统中，固定不变的系统提示词、工具定义与共享前缀往往占输入 Token 的 70%~90%。将 Prompt 前缀合理排序以触发 **Prompt Caching**（主流厂商通常提供 75%~90% 折扣），等效输入成本系数 `(1 - cache_hit_ratio) + cache_hit_ratio * cache_discount` 可骤降至 `0.28`，这是工程降本最立竿见影的杠杆之一。'
    },
    {
      id: 'ai-ex-p0-04',
      chapterId: 'ai-career-roadmap',
      type: 'multi',
      difficulty: '中级',
      tags: ['岗位边界', '新手避坑', '职业规划'],
      source: '第 1 章 岗位对比与避坑指南',
      question: '关于 2026 年主流 AI 岗位定位与初学者的常见误区，以下哪些说法是**正确**的？（多选）',
      options: [
        'MLSys / 推理引擎工程师重点攻克吞吐（Tokens/s）、延迟（TTFT/TPOT）、KV Cache 内存管理与 CUDA/Triton 底层加速，极度看重系统与底层编程功底',
        '业务问答中频繁变动的知识事实（如每日更新的商品价格、最新企业制度）最适合通过频繁全参微调大模型来注入，而不应使用 RAG',
        '采用“按需补数学（Just-in-Time Math）”配合项目实战，比“先闭关半年啃完四本纯数学教材再写第一行代码”更容易成功转行',
        '面对同一项业务需求，合理的工程演进顺序通常应先尝试 Prompt/Context 优化与混合检索 RAG，用 Evals 确认确属模型能力或延迟瓶颈后再考虑蒸馏或 LoRA 微调'
      ],
      answer: [0, 2, 3],
      hint: '仔细甄别“微调擅长什么、不擅长什么”——微调适合注入高频变动的动态事实知识吗？',
      explanation: 'A、C、D 完全正确。B 项是典型的“陷阱 5：盲目迷信微调”：微调擅长改变输出格式、领域风格与特定推理/工具调用行为，但对于**高频变动的事实知识**（如商品价格、最新文档），微调成本高、更新滞后且易引发幻觉与灾难性遗忘，标准解法应是通过 RAG / 工具调用在推理时动态注入上下文。'
    },
    {
      id: 'ai-ex-p0-05',
      chapterId: 'ai-learning-methodology',
      type: 'code',
      difficulty: '中级',
      tags: ['config.json', 'GQA', 'KV Cache 显存计算'],
      source: 'Hugging Face Model Card 实战解剖',
      question: '编码实战：打开一份 Llama-3-8B 风格的 `config.json`，请补全 Python 函数中的核心公式，计算在 `bfloat16`（每元素占 2 字节）精度下，**每增加 1 个 Token 在全模型所有层中新增的 KV Cache 字节数（Bytes）**。注意该模型采用 GQA（分组查询注意力），只需缓存 `num_key_value_heads` 个头，且同时存储 Key 与 Value 两个张量。',
      code: `def kv_cache_bytes_per_token(cfg: dict, bytes_per_elem: int = 2) -> int:
    """
    典型 cfg 示例:
    {
      "hidden_size": 4096,
      "num_hidden_layers": 32,
      "num_attention_heads": 32,
      "num_key_value_heads": 8
    }
    """
    head_dim = cfg["hidden_size"] // cfg["num_attention_heads"]
    # 计算全层单 Token 的 K+V 缓存总字节数
    return ___`,
      codeLang: 'python',
      placeholder: '填写返回全层单 Token KV Cache 字节数的表达式',
      acceptedAnswers: [
        '2 * cfg["num_hidden_layers"] * cfg["num_key_value_heads"] * head_dim * bytes_per_elem',
        '2 * cfg[\'num_hidden_layers\'] * cfg[\'num_key_value_heads\'] * head_dim * bytes_per_elem',
        'cfg["num_hidden_layers"] * 2 * cfg["num_key_value_heads"] * head_dim * bytes_per_elem',
        'cfg["num_hidden_layers"] * cfg["num_key_value_heads"] * head_dim * 2 * bytes_per_elem',
        '2 * bytes_per_elem * cfg["num_hidden_layers"] * cfg["num_key_value_heads"] * head_dim'
      ],
      solutionCode: `def kv_cache_bytes_per_token(cfg: dict, bytes_per_elem: int = 2) -> int:
    head_dim = cfg["hidden_size"] // cfg["num_attention_heads"]
    # 2 (Key 和 Value) * 层数 * KV头数 * 单头维度 * 精度字节数
    return 2 * cfg["num_hidden_layers"] * cfg["num_key_value_heads"] * head_dim * bytes_per_elem

llama3_8b = {
    "hidden_size": 4096,
    "num_hidden_layers": 32,
    "num_attention_heads": 32,
    "num_key_value_heads": 8,
}
bpt = kv_cache_bytes_per_token(llama3_8b, bytes_per_elem=2)
print(f"单 Token KV Cache: {bpt / 1024:.1f} KB")             # 128.0 KB
print(f"32K 上下文总 KV Cache: {bpt * 32768 / (1024**3):.2f} GB")  # 4.00 GB`,
      hint: '记住五个因子的连乘：`2`（K 和 V）× 层数 × KV 头数 × `head_dim` × `bytes_per_elem`。切勿误用 `num_attention_heads`！',
      explanation: '在采用 GQA（Grouped-Query Attention）的现代大模型中，多个 Query 头共享同一组 Key/Value 头，因此 KV Cache 显存只与 `num_key_value_heads` 成正比，相比传统 MHA 直接压缩了 `num_attention_heads / num_key_value_heads` 倍（本例 32/8 = 4 倍）。掌握这个一行公式，你就能直接从 `config.json` 精算出任意模型的长文本显存上限。'
    },
    {
      id: 'ai-ex-p0-06',
      chapterId: 'ai-learning-methodology',
      type: 'scenario',
      difficulty: '高级',
      tags: ['Model Card 审计', '防刷榜', '技术尽调'],
      source: '企业级开源模型引入尽调实战',
      question: '场景题：某创业公司发布一款全新 7B 开源模型，宣传海报大字宣称“全面吊打旗舰闭源模型、数学与代码双料世界第一”。作为团队 AI 技术负责人，在决定是否用它替换线上生产模型前，你应该执行哪些尽调审计动作？（请勾选所有关键动作）',
      checklist: [
        {
          text: '打开仓库 `LICENSE` 与 `config.json`，核查是否允许商业部署（排除 CC-BY-NC 或受限条款）并核算真实推理显存与上下文窗口',
          isKey: true
        },
        {
          text: '仔细检查基准表脚注，排查评测协议是否公平（如是否拿自家的 Maj@64 多数投票去对比竞品的 Pass@1），并查看晚于训练截止日期的防污染榜单（如 LiveCodeBench）',
          isKey: true
        },
        {
          text: '下载权重并在公司私有业务黄金评测集（Golden Eval Set）上跑一遍盲测，同时对比准确率、结构化 JSON 合规率、TTFT 首字延迟与端到端输出 Token 成本',
          isKey: true
        },
        {
          text: '看到官方宣传折线图和社区转发量很高，立刻将线上核心流量 100% 切换为该模型以抢占先发优势',
          isKey: false
        },
        {
          text: '因为官方宣称数学分第一，直接默认它的中文长文档抽取、抗提示词注入和多轮工具调用能力也一定全面超越现有线上模型',
          isKey: false
        }
      ],
      hint: '牢记第 2 章总结的“防骗审查 5 维度”：合规协议、评测公平性与污染、延迟/思考 Token 代价、自有私有集实测。',
      explanation: '公开基准极其容易受到数据污染、评测脚本不对等与过拟合刷榜的影响，且数学推理强并不自动等价于指令遵循、工具调用和低幻觉抽取强。专业团队引入新模型必须过三关：**License 与架构硬件关、公开评测防污染审查关、自有私有 Eval 集与延迟/成本实测关**。'
    },
    {
      id: 'ai-ex-p0-07',
      chapterId: 'ai-learning-methodology',
      type: 'single',
      difficulty: '入门',
      tags: ['三遍论文精读法', 'S. Keshav', '消融实验'],
      source: '《How to Read a Paper》S. Keshav',
      question: '根据 S. Keshav 的“三遍论文精读法（Three-Pass Approach）”，当你用 10 分钟通过了第一遍粗筛、进入第二遍（Pass 2，约 1 小时）阅读一篇新的 LLM 算法论文时，以下哪种做法最符合该方法论的精髓？',
      options: [
        '逐行证明附录中的所有数学定理，只要有一个引理没推通就绝不往下看实验部分',
        '跳过繁琐的定理证明，重点抓住核心方法机制、仔细核查所有图表与 Baseline 设置，并特别精读消融实验（Ablation Study）以判断真实性能增益来源',
        '只看摘要和结论两段话即可，完全忽略实验表格与方法局限性',
        '先不看原文，直接从头把作者 5 万行训练框架完整重写一遍'
      ],
      answer: 1,
      hint: '区分 Pass 1（10 分钟鸟瞰）、Pass 2（1 小时抓主干与证据）与 Pass 3（4-8 小时虚拟重现）的边界。',
      explanation: 'Pass 2 的核心是在 1 小时内彻底搞懂“方法怎么工作”与“实验证据是否扎实”。跳过耗时极长的数学证明（留给真正需要 Pass 3 的极少数论文），把核心精力放在架构机制、图表核对及**消融实验（Ablation Study）**上，能让你迅速分辨创新到底是来自真正的方法突破，还是单纯堆了更多算力或数据。'
    },
    {
      id: 'ai-ex-p0-08',
      chapterId: 'ai-learning-methodology',
      type: 'code',
      difficulty: '中级',
      tags: ['显存估算', '量化精度', 'GPU 选型'],
      source: '本地部署与云端 GPU 选型实战',
      question: '编码实战：在租用 GPU 或本地用消费级显卡跑开源大模型前，必须先心算权重显存避免 OOM。已知某模型参数量为 `params_billion`（单位：十亿，如 `70` 代表 70B），量化精度每参数占 `bytes_per_param` 字节（BF16 为 `2.0`，INT8 为 `1.0`，INT4 为 `0.5`），并且推理时需额外预留 `overhead_ratio`（如 `0.2` 表示多留 20%）给框架开销与激活缓冲。请补全下方估算所需总显存（GB）的 Python 表达式。',
      code: `def estimate_model_vram_gb(
    params_billion: float,
    bytes_per_param: float = 2.0,
    overhead_ratio: float = 0.2,
) -> float:
    """估算加载模型权重并留出基础运行缓冲所需的最小显存（GB）。"""
    # 1B 参数 * 1 字节 ≈ 1 GB（工程心算标准换算）
    return round(___, 2)`,
      codeLang: 'python',
      placeholder: '填写计算所需总显存（GB）的 Python 表达式',
      acceptedAnswers: [
        'params_billion * bytes_per_param * (1 + overhead_ratio)',
        'params_billion * bytes_per_param * (1.0 + overhead_ratio)',
        '(params_billion * bytes_per_param) * (1 + overhead_ratio)',
        'params_billion * bytes_per_param + params_billion * bytes_per_param * overhead_ratio'
      ],
      solutionCode: `def estimate_model_vram_gb(
    params_billion: float,
    bytes_per_param: float = 2.0,
    overhead_ratio: float = 0.2,
) -> float:
    return round(params_billion * bytes_per_param * (1 + overhead_ratio), 2)

print("8B  BF16 最小显存:", estimate_model_vram_gb(8, 2.0), "GB")   # 19.2 GB -> 单张 24GB 4090 可跑
print("8B  INT4 最小显存:", estimate_model_vram_gb(8, 0.5), "GB")   # 4.8 GB  -> 普通 8GB 显卡可跑
print("70B INT4 最小显存:", estimate_model_vram_gb(70, 0.5), "GB")  # 42.0 GB -> 单张 80GB A100/H100 充裕`,
      hint: '基础权重显存 = `params_billion * bytes_per_param`，再加上 `overhead_ratio` 比例的开销即乘以 `(1 + overhead_ratio)`。',
      explanation: '工程心算中 `1B (10^9) 参数 × 1 Byte ≈ 0.931 GiB ≈ 1 GB`。掌握 `params_billion * bytes_per_param * (1 + overhead_ratio)` 后，你一眼就能算出 70B BF16 需要约 168GB（至少 2×H100 或 3×A100-80G），而 INT4 量化后仅需约 42GB，单张 80GB 卡就能流畅运行并留出充足的 KV Cache 并发空间。'
    },
    {
      id: 'ai-ex-p0-09',
      chapterId: 'ai-frontier-resources',
      type: 'multi',
      difficulty: '入门',
      tags: ['权威学习站点', '工具路由', '信息检索'],
      source: '第 3 章 全球权威 AI 网站精确地图',
      question: '为了用最高效率获取一手权威知识，以下“需求 → 首选权威站点”的精准路由匹配中，哪些是**完全正确**的？（多选）',
      options: [
        '想看懂一篇新 arXiv 论文有哪些隐蔽槽点、复现反馈或作者答疑 → 直接把链接里的 `arxiv.org` 改成 `alphaxiv.org`（alphaXiv）',
        '选型上线模型前，想横向对比各家闭源/开源模型的客观智能分、吞吐速度（Tokens/s）、首字延迟（TTFT）与百万 Token 价格 → 查阅 Artificial Analysis',
        '想从零手写高效 BPE、Transformer、分布式训练、数据清洗与 Scaling Laws 等大模型底层硬核实现 → 研读 Stanford CS336 与 Karpathy Zero to Hero',
        '想获取 Agent 架构最佳实践、何时该用确定性 Workflow 而非复杂多智能体以及上下文工程权威指导 → 精读 Anthropic Engineering 博客'
      ],
      answer: [0, 1, 2, 3],
      hint: '逐一核对第 3 章四个战区表格中每个站点的核心定位与独门用法。',
      explanation: '这四组匹配全部精准命中对应站点的不可替代价值：**alphaXiv** 解决论文开放评议与排雷，**Artificial Analysis** 解决独立透明的延迟/速度/性价比帕累托选型，**Stanford CS336 + Karpathy Zero to Hero** 是穿透大模型底层黑盒的黄金组合，**Anthropic Engineering** 则是生产级 Agent 与 Context Engineering 的风向标。'
    },
    {
      id: 'ai-ex-p0-10',
      chapterId: 'ai-frontier-resources',
      type: 'code',
      difficulty: '中级',
      tags: ['自动化雷达', 'Hugging Face API', '数据过滤'],
      source: '第 3 章 零噪音个人前沿追踪自动化脚本',
      question: '编码实战：为了彻底告别每天人工刷海量论文，你写了一个解析 Hugging Face Daily Papers API 响应的脚本。每个 `item` 中包含 `item["paper"]["upvotes"]` 与 `item["paper"]["title"]`。请补全下面列表推导式的过滤条件，仅保留**点赞数大于等于 `min_upvotes` 且标题（忽略大小写）包含目标关键词 `keyword`** 的论文条目。',
      code: `def filter_high_signal_papers(items: list[dict], min_upvotes: int, keyword: str) -> list[dict]:
    kw = keyword.lower()
    return [
        item["paper"]
        for item in items
        if ___
    ]`,
      codeLang: 'python',
      placeholder: '填写 if 后的完整 Python 布尔条件表达式',
      acceptedAnswers: [
        'item["paper"]["upvotes"] >= min_upvotes and kw in item["paper"]["title"].lower()',
        'item["paper"].get("upvotes", 0) >= min_upvotes and kw in item["paper"].get("title", "").lower()',
        'kw in item["paper"]["title"].lower() and item["paper"]["upvotes"] >= min_upvotes',
        'kw in item["paper"].get("title", "").lower() and item["paper"].get("upvotes", 0) >= min_upvotes',
        'item[\'paper\'][\'upvotes\'] >= min_upvotes and kw in item[\'paper\'][\'title\'].lower()'
      ],
      solutionCode: `def filter_high_signal_papers(items: list[dict], min_upvotes: int, keyword: str) -> list[dict]:
    kw = keyword.lower()
    return [
        item["paper"]
        for item in items
        if item["paper"].get("upvotes", 0) >= min_upvotes
        and kw in item["paper"].get("title", "").lower()
    ]

# 结合定时任务（如 GitHub Actions / cron），每天早上 8 点推送 3-5 篇高信号论文摘要给自己`,
      hint: '需要用 `and` 连接两个条件：其一 `upvotes >= min_upvotes`，其二 `kw in title.lower()`。',
      explanation: '把信息追踪自动化是工程师抵抗信息过载的最佳方式。借助 Hugging Face Daily Papers API 与 arXiv 官方 API，只需 40 行纯标准库 Python 代码，就能把每日上百篇论文压缩成 3~5 篇精准契合你当前研究方向的精选卡片，并直接拼接出 `alphaxiv.org` 讨论直达链接。'
    },
    {
      id: 'ai-ex-p0-11',
      chapterId: 'ai-frontier-resources',
      type: 'scenario',
      difficulty: '中级',
      tags: ['前沿追踪 SOP', '反焦虑', '知识半衰期'],
      source: '工程团队持续学习制度设计',
      question: '场景题：团队新入职的工程师每天花 2 小时刷短视频和自媒体 AI 快讯，不仅严重 FOMO（错失焦虑），而且下班后毫无精力写代码做深度积累。作为导师，你要帮他重构一套“可持续的前沿追踪 SOP”，以下哪些做法应该纳入新 SOP？（请勾选所有关键项）',
      checklist: [
        {
          text: '将工作日信息扫描严格压缩为“每天 15 分钟”固定窗口，仅浏览 HF Daily Papers 与自建关键词雷达，把高价值内容放入周末待读池，杜绝碎片化刷屏',
          isKey: true
        },
        {
          text: '每周固定留出 2 小时深度消化窗口：只选 1 篇重磅论文（Pass 2）或 1 篇顶级工程博客（如 Anthropic / Raschka / Lil\'Log），并强制输出 500 字费曼复盘卡片',
          isKey: true
        },
        {
          text: '按“知识半衰期”分配精力：把 70% 的深度时间投入长半衰期底层（数学直觉、检索、Evals、系统设计），每双周只挑 1 项最看好的新技术写 150 行最小 PoC 验证',
          isKey: true
        },
        {
          text: '订阅 30 个主打“一夜变天、不学就淘汰”的资讯公众号并开启手机全天候弹窗提醒，确保不漏掉任何一条 AI 行业八卦',
          isKey: false
        },
        {
          text: '只要看到 GitHub 出现一个今天暴涨 2000 Star 的新框架，立刻中断手头核心项目，连夜把现有代码库全部重写迁移过去',
          isKey: false
        }
      ],
      hint: '回顾第 3 章的“信息信噪比金字塔”与“日 15 分钟 / 周 2 小时 / 双周微实验”节奏。',
      explanation: '对抗 AI 时代焦虑的武器不是“刷得更快”，而是**主动降噪 + 固定节拍 + 实证闭环**。高信噪比一手源头配合“日扫描、周精读、双周 PoC”的节奏，能让你用极低的心理损耗长期跑赢 95% 被热点牵着鼻子走的同行。'
    },
    {
      id: 'ai-ex-p0-12',
      chapterId: 'ai-frontier-resources',
      type: 'scenario',
      difficulty: '高级',
      tags: ['技术选型', '冷静过滤法', '工程评估'],
      source: '企业生产系统演进真实决策场景',
      question: '场景题：周一早会，老板转发了一篇周末全网刷屏的推文——某刚开源 48 小时的“颠覆性多智能体编排框架”，要求团队立刻推翻目前运行稳定的线上 RAG + 工具调用系统并全量重写。作为理性架构师，你应采取哪些专业应对步骤？（请勾选所有关键步骤）',
      checklist: [
        {
          text: '冷静拆解该框架源码与 GitHub Issues：评估它是否真的解决了现有系统的核心瓶颈，还是仅对原生 API 做了难以 Debug 的过度封装',
          isKey: true
        },
        {
          text: '对照 Anthropic Engineering 与 MCP 等成熟工程原则，向老板客观汇报全量重写的稳定性风险、维护成本与社区成熟度（2 周冷却观察期）',
          isKey: true
        },
        {
          text: '提出低风险验证方案：在隔离分支上花半天用该框架搭建最小 PoC，并在公司自有黄金评测集（Eval Set）上与现有线上系统同台盲测对比准确率、P95 延迟与 Token 成本',
          isKey: true
        },
        {
          text: '为表执行力，不做任何评估直接口头答应本周五前全量推翻线上架构完成重写上线',
          isKey: false
        },
        {
          text: '因为该框架才发布 48 小时，连源码和设计文档看都不看，直接当众嘲讽并拒绝探讨它可能带来的任何新思路',
          isKey: false
        }
      ],
      hint: '成熟架构师既不盲从热点推翻生产系统，也不固步自封拒绝验证——核心是用“源码审视 + 隔离 PoC + 客观 Eval 数据”说话。',
      explanation: '技术领导力的最高体现是**用实证数据替代情绪博弈**。面对管理层发来的网红新技术，盲目迎合全量重写会导致灾难性线上事故，全盘傲慢拒绝又会错失潜在演进机会；通过源码本质分析、明确风险边界，并提出“半天隔离 PoC + 自有 Eval 集量化 PK”的方案，既展现出极高的开放度与执行力，又牢牢守住了生产系统的工程底线。'
    }
  ]
};
