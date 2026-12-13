export default {
  id: 'phase7',
  number: '07',
  icon: '⚡',
  level: '专家与前沿精通',
  estimatedHours: 20,
  title: '模型微调、高并发推理部署 (vLLM)、多模态与前沿专题',
  subtitle: '掌握 QLoRA 微调取舍、PagedAttention/量化成本精算、多模态 VLM/DiT 与推理模型前沿',
  books: [
    { title: "LLM Engineer's Handbook", author: 'Paul Iusztin & Maxime Labonne', chapters: 'Ch.6-Ch.10 Fine-tuning, Alignment, Serving' },
    { title: 'vLLM & PagedAttention Paper / Docs', author: 'UC Berkeley Sky Computing Lab', chapters: 'PagedAttention, Continuous Batching, Prefix Caching' },
    { title: 'AI Engineering (2025)', author: 'Chip Huyen', chapters: 'Ch.7-Ch.9 Finetuning & Inference Optimization' }
  ],
  chapters: [
    {
      id: 'finetuning-qlora-practice',
      title: '23. 模型微调决策框架、数据工程与 LoRA / QLoRA / Unsloth 实战',
      difficulty: '高级',
      readTime: '35 分钟',
      summary: '建立 Prompt/RAG/Fine-Tuning 的严谨工程决策边界，掌握合成数据蒸馏、Completion-Only Loss Masking、LoRA/QLoRA 底层显存精算与 Unsloth 生产实战。',
      tags: ['Fine-Tuning', 'LoRA / QLoRA', 'NF4', 'Unsloth', '数据蒸馏', 'Catastrophic Forgetting'],
      books: ["《LLM Engineer's Handbook》Ch.6-7", '《AI Engineering (2025)》Ch.7', '《QLoRA: Efficient Finetuning of Quantized LLMs》'],
      enterpriseContext: '企业在落地 AI 时最昂贵的两个误区：一是试图通过微调向模型塞入每天变化的业务知识库（本该用 RAG），二是长期用昂贵的闭源旗舰模型处理百万级固定格式分类/抽取/代码任务却不懂如何蒸馏到高性价比的 8B 私有模型。',
      sections: [
        {
          id: 'sec-23-1',
          heading: '一、微调决策矩阵：Prompt / Context、RAG 还是 Fine-Tuning？',
          blocks: [
            {
              type: 'text',
              content: '在进入任何微调代码之前，首席 AI 架构师必须先回答一个灵魂拷问：**「你真的需要微调吗？」** Chip Huyen 在《AI Engineering》中一针见血地指出，绝大多数团队过早启动微调，最终投入数周算力与数据清洗，效果却不如写好 System Prompt 加一套混合检索 RAG。\n\n区分 RAG 与 Fine-Tuning 的第一性原理极其清晰：**RAG 解决的是「记忆与动态事实注入（What the model knows）」，而 Fine-Tuning 解决的是「行为模式、输出格式、领域推理习惯与成本延迟蒸馏（How the model acts）」。** 模型权重本质上是对训练数据的有损压缩，把每天更新的商品价格、企业最新合同或用户订单历史微调进权重，既无法实时更新、又难以做行级权限隔离（RBAC），还会因参数压缩滋生严重幻觉。'
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🏢 企业实战视角：微调最具 ROI 的黄金场景——旗舰模型蒸馏（Teacher → Student）',
              content: '真实生产中最常创造 10x~20x 商业回报的微调并非「教模型背书」，而是**模型蒸馏（Distillation）**：先用 GPT-4o / Claude / DeepSeek-R1 等旗舰 Teacher 模型 + 严谨 Prompt 跑通业务闭环并积累 10,000+ 条高质量输入-输出日志（经人工/自动化验证器筛选），再用 QLoRA 微调一个 7B/8B 开源模型（如 Qwen2.5-7B / Llama-3.1-8B）。结果：在垂直任务上达到旗舰模型 96%~99% 的准确率，同时 **P99 延迟降低 5x、单次推理成本暴降 90%、且省去 4,000 Token 的超长 Few-Shot 提示词税**，并满足金融/医疗数据不出内网的合规红线！'
            },
            {
              type: 'diagram',
              title: '图 23-1：企业级 LLM 优化选型决策树（Prompt/Context → RAG → Fine-Tuning 组合拳）',
              content: `                     [ 生产任务效果不达标 / 成本延迟超标 ]
                                        │
                  ┌─────────────────────┴─────────────────────┐
                  ▼                                           ▼
     缺的是「动态/私有/最新事实」？               缺的是「严格格式/领域风格/推理模式」？
                  │                                           │
           YES ───┴───► 【首选 RAG + Context】          YES ──┴──► 先试 Prompt + Few-Shot
                        • 混合检索 + Rerank                        │
                        • 权限隔离 & 可溯源引用           ┌─────────┴─────────┐
                        • 知识秒级更新                   ▼                   ▼
                                                  效果/延迟/成本达标？    未达标，或存在以下痛点：
                                                        │                • 超长 Few-Shot Token 税
                                                       YES               • 复杂 Schema/DSL 偶发崩坏
                                                        │                • 需将旗舰模型蒸馏至 7B/8B
                                                        ▼                • 需教模型新工具/特定领域推理
                                                   【上线交付】                 │
                                                                               ▼
                                                                  【启动 Fine-Tuning (LoRA/QLoRA)】
                                                                  • 可与 RAG 协同：RAG 供事实，
                                                                    微调教模型「严格基于证据作答
                                                                    并在证据不足时精准拒答」`
            },
            {
              type: 'table',
              title: '表 23-1：Prompt/Context Engineering vs RAG vs Fine-Tuning 全维度工程决策矩阵',
              headers: ['评估维度', 'Prompt / Context 工程', 'RAG（检索增强生成）', 'Fine-Tuning（SFT / LoRA）', 'RAG + Fine-Tuning 组合'],
              rows: [
                ['核心解决痛点', '快速原型验证、任务指令澄清、少量示例引导', '注入实时/海量/私有动态知识，降低事实幻觉', '固化严格格式/风格、领域推理、工具调用、大模型蒸馏降本', '企业级天花板：动态知识 + 极致的领域忠实度与格式精度'],
                ['知识更新速度', '秒级（改提示词即生效）', '秒级/分钟级（增量更新向量库与倒排索引）', '天级/周级（需重采数据、训练、评测、灰度发版）', '知识秒级更新，行为按月迭代'],
                ['权限隔离 (ACL)', '应用层拼接上下文控制', '极佳（检索阶段按租户/角色严格过滤）', '极差（权重共享，极易发生跨租户隐私泄露）', '检索层严控 ACL，微调仅用脱敏/通用行为数据'],
                ['推理成本与延迟', 'Few-Shot 越长，TTFT 越慢、Token 账单越高', '增加检索与上下文 Token 开销（~20-100ms）', '极低！可把 5K Few-Shot 压进权重，用 8B 替换 70B+', '用微调 8B 模型做 RAG 生成，兼具低成本与高准确'],
                ['数据与运维门槛', '极低（几条示例即可迭代）', '中等（切片、混合检索、Rerank、RAGAS 评估）', '高（千~万级黄金数据、GPU 集群、防遗忘回归评测）', '最高（适合高价值核心业务线）'],
                ['典型落地案例', '通用文案改写、内部小流量提效脚本', '企业客服知识库、法务合同检索、代码库问答', '严格嵌套 JSON 抽取、Text-to-SQL、医疗文书、旗舰模型蒸馏', '金融投研分析、高合规医疗诊断助手、垂直代码 Agent']
              ]
            },
            {
              type: 'list',
              ordered: false,
              title: '值得立刻启动 Fine-Tuning 的 5 个明确工程信号',
              items: [
                '**信号 1（蒸馏降本增效）**：线上闭源 API 账单超过 $5,000/月，或 P99 延迟要求 `< 300ms`，而任务边界清晰（如客服意图路由、工单结构体抽取、风控审核），用 7B/8B 微调小模型可降本 10x~20x。',
                '**信号 2（消除超长提示词税）**：你需要塞入 3,000+ Token 的复杂业务规范和 20 个 Few-Shot 才能让模型勉强按规矩输出，微调可以把隐式规则「内化」进权重，大幅缩减每次请求的 Prefill 长度。',
                '**信号 3（长尾领域语法与协议）**：模型需要稳定输出内部专有 DSL、非公开框架代码、特定医院/法院文书模板或复杂嵌套 Function Calling 参数。',
                '**信号 4（提升 RAG 抗干扰与拒答能力，即 RAFT）**：在检索召回包含大量干扰文档（Distractor Docs）时，微调模型学会忽略噪声、逐字忠实引用证据、且在无答案时零幻觉拒答。',
                '**信号 5（强合规数据隐私与离线部署）**：政企、军工、医疗、车端/端侧必须完全断网运行，只能依托可控规模的私有微调模型。'
              ]
            }
          ]
        },
        {
          id: 'sec-23-2',
          heading: '二、高质量微调数据工程：合成数据蒸馏、确定性验证器与 Completion-Only Loss Masking',
          blocks: [
            {
              type: 'text',
              content: '微调界有一条铁律：**「数据质量决定模型上限，LoRA 秩和学习率只是在逼近这个上限。」** Meta 的经典论文 *LIMA (Less Is More for Alignment)* 证明：仅仅 1,000 条经过极高标准人工筛选、多样性极佳的指令数据，其微调效果就足以碾压 52,000 条粗制滥造的爬取数据。一旦训练集中混入 5% 的格式残缺、逻辑矛盾或复读机样本，模型在推理时就会被迅速「带偏」。\n\n2025–2026 年工业界最成熟的高质量微调数据生产范式是 **「合成数据蒸馏 + 确定性验证器过滤（Synthetic Distillation + Deterministic Verifier / Rejection Sampling）」**：用前沿旗舰模型作为 Teacher 对种子问题采样多条候选解答（含思维链与最终输出），然后绝不直接信任 Teacher 的原始输出，而是全部丢进**确定性沙箱验证器**——例如 SQL 语句直接连真实 SQLite/PostgreSQL 执行并比对查询结果集，Python 代码跑真实 `pytest` 单元测试，JSON 输出过严格 Pydantic Schema 校验。只有 100% 通过验证的轨迹才进入最终 SFT 训练集！'
            },
            {
              type: 'code',
              lang: 'python',
              title: '生产级合成数据蒸馏管线：Teacher 生成 + 确定性 SQL 执行验证器过滤（Rejection Sampling）',
              content: `import json, sqlite3, hashlib
from typing import List, Dict, Optional

def execute_sql_deterministic(db_path: str, sql: str) -> Optional[List[tuple]]:
    """确定性验证器：在只读 SQLite 沙箱中真实执行 SQL 并返回标准化结果集"""
    try:
        conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=2.0)
        cur = conn.cursor()
        cur.execute(sql)
        rows = sorted(cur.fetchall())  # 排序消除非 ORDER BY 顺序差异
        conn.close()
        return rows
    except Exception:
        return None

def distill_and_verify_samples(
    seed_questions: List[Dict],
    teacher_generate_fn,
    db_path: str,
    n_samples: int = 4,
) -> List[Dict]:
    """
    Rejection Sampling 蒸馏流水线：
    1. Teacher 对每道题以 temperature=0.7 采样 N 个候选解答
    2. 用真实 SQL 执行结果与 Gold SQL 结果严格比对（非字符串匹配！）
    3. 按 SQL 结构哈希去重，输出 ChatML 格式黄金微调集
    """
    verified_dataset = []
    seen_hashes = set()

    for item in seed_questions:
        gold_rows = execute_sql_deterministic(db_path, item["gold_sql"])
        if gold_rows is None:
            continue

        candidates = teacher_generate_fn(
            schema=item["schema"], question=item["question"], n=n_samples
        )
        for cand in candidates:
            pred_rows = execute_sql_deterministic(db_path, cand["sql"])
            # 确定性验证通过：查询结果集与标准答案完全一致
            if pred_rows == gold_rows:
                sig = hashlib.sha256(
                    (item["question"] + cand["sql"].strip()).encode()
                ).hexdigest()
                if sig in seen_hashes:
                    continue
                seen_hashes.add(sig)
                verified_dataset.append({
                    "messages": [
                        {"role": "system", "content": "你是资深 SQL 专家，仅根据给定 Schema 输出合法 SQLite SQL。"},
                        {"role": "user", "content": f"Schema:\\n{item['schema']}\\n\\n问题：{item['question']}"},
                        {"role": "assistant", "content": f"\`\`\`sql\\n{cand['sql'].strip()}\\n\`\`\`"}
                    ]
                })
                break  # 每题保留最优已验证轨迹，防止同题重复过拟合

    return verified_dataset`
            },
            {
              type: 'text',
              content: '数据准备好之后，SFT 训练中最容易踩却影响巨大的实现细节是 **Completion-Only Loss Masking（仅对助手回复计算损失）**。因果语言模型默认对整个拼接序列 `[System Prompt] + [User Prompt] + [Assistant Response]` 的每一个 Token 都计算 Cross-Entropy Loss。这会导致两个严重后果：\n\n1. **梯度信噪比被淹没**：在 RAG 或代码分析场景，User Prompt 可能长达 2,000 Token，而真正需要模型学习的 Assistant 回复只有 80 Token。如果不加 Mask，超过 96% 的梯度都在强迫模型去「死记硬背用户的提问和重复的系统提示词」！\n2. **指令漂移**：模型学会了续写用户风格的话术，而不是专注于遵循指令输出回答。\n\n在 PyTorch 中，`nn.CrossEntropyLoss(ignore_index=-100)` 会自动跳过所有标签为 `-100` 的位置。因此，标准做法是将所有 System 与 User 段的 `labels` 强制赋值为 `-100`，仅保留 Assistant 回复段（含结尾 `<|eot_id|>` / `<|im_end|>` 结束符，确保模型学会在正确时机停止生成！）的真实 `input_ids`。'
            },
            {
              type: 'diagram',
              title: '图 23-2：Completion-Only Loss Masking 张量对齐示意图',
              content: `输入序列 input_ids（ChatML 格式化后）:
┌──────────────┬───────────────┬──────────────┬─────────────────┬──────────────┬───────────┐
│ <|im_start|> │ system ...    │ <|im_start|> │ user: 提取JSON  │ <|im_start|> │ assistant │
└──────────────┴───────────────┴──────────────┴─────────────────┴──────────────┴───────────┘
  labels =        -100            -100             -100              -100           -100
                  ▲────────────── 全部 Mask 为 -100（不产生 Loss，不反向传播梯度）──────────▲

紧接着的助手生成段:
┌──────────────┬───────────────────────┬──────────────┬────────────┐
│ {"intent":   │ "refund", "amt": 99}  │ <|im_end|>   │   <PAD>    │
└──────────────┴───────────────────────┴──────────────┴────────────┘
  labels =       tok_id_1    tok_id_2     eos_tok_id       -100
                 ▲──────── 仅对此区间计算 Cross-Entropy Loss ────────▲  (PAD 也必须 Mask 为 -100!)`
            },
            {
              type: 'callout',
              variant: 'danger',
              title: '⚠️ 警惕灾难性遗忘（Catastrophic Forgetting）与多 Epoch 过拟合',
              content: '在垂直小数据集上盲目跑 5~10 个 Epoch 是新手最常犯的致命错误：你会看到 Training Loss 漂亮地降到 0.05，但 Eval Loss 早在第 2~3 个 Epoch 后就开始反弹（过拟合背题），同时模型的通用推理、多轮对话、安全拒答甚至基础 JSON 语法全面退化！\n\n**工业界防遗忘三板斧**：\n1. **通用回放数据混合（Replay Buffer）**：在垂直领域训练集中按 **10%~20%** 的比例混入高质量通用指令数据（如精选的通用对话、通用代码、通用安全拒答样本），相当于给权重施加「能力锚点（Anchor）」；\n2. **严控 Epoch 与早停**：SFT 通常只训练 **1~3 个 Epoch**，每个半 Epoch 在独立验证集和通用能力回归集（如 IFEval）上同时评估；\n3. **正则化与低秩约束**：相比全量微调，LoRA 本身因为冻结了原模型主权重 $W_0$ 且更新受限于低秩子空间，天然具备更强的抗遗忘特性（论文 *LoRA Learns Less and Forgets Less* 证实了这一权衡）。'
            }
          ]
        },
        {
          id: 'sec-23-3',
          heading: '三、LoRA 与 QLoRA 底层数学、内存解剖与显存精算',
          blocks: [
            {
              type: 'text',
              content: '为什么 70B 参数的大模型几乎不可能在单机 8 卡上做全量微调（Full Fine-Tuning）？因为全量微调在混合精度（BF16 权重 + FP32 主权重 + AdamW 一阶动量 $m$ + 二阶方差 $v$）下，**每 1 个参数需要消耗高达 16 Bytes 的静态显存**（2B 权重 + 2B 梯度 + 4B FP32 Master Weights + 4B Momentum + 4B Variance）！70B 模型光静态状态就需要 `70B × 16B = 1,120 GB`（不含任何激活值与 KV Cache），至少需要 16~24 张 80GB H100 才能启动。\n\n**LoRA（Low-Rank Adaptation，Hu et al. 2021）** 基于 Aghajanyan 等人的「低内在维度（Low Intrinsic Rank）」假说：大模型在适配下游任务时，权重更新矩阵 $\\Delta W \\in \\mathbb{R}^{d \\times k}$ 具有极低的本征秩。因此冻结原始预训练权重 $W_0$，仅在旁路注入两个极小的低秩矩阵 $A \\in \\mathbb{R}^{r \\times k}$ 与 $B \\in \\mathbb{R}^{d \\times r}$（其中 $r \\ll \\min(d, k)$，如 $r=16$）：\n\n$$h = W_0 x + \\Delta W x = W_0 x + \\frac{\\alpha}{r} B A x$$\n\n初始化细节极其精妙：**$A$ 采用随机高斯/Kaiming 均匀初始化，$B$ 严格初始化为全零矩阵**。这样在训练第 0 步时 $\\Delta W = BA = 0$，微调起点与原模型完全一致（不破坏预训练表征）；而在第一步反向传播时，$\\frac{\\partial L}{\\partial B} = \\frac{\\alpha}{r} \\frac{\\partial L}{\\partial h} (Ax)^T \\neq 0$，梯度可以顺畅更新 $B$，随后立即打破对称性同步更新 $A$！推理部署时只需将权重合并 $W_{\\text{merged}} = W_0 + \\frac{\\alpha}{r} B A$，带来**绝对零额外推理延迟**；也可以在 vLLM 中不合并，动态按租户切换上百个几十 MB 的 LoRA Adapter（Multi-LoRA Serving）。'
            },
            {
              type: 'text',
              content: '**QLoRA（Quantized LoRA，Tim Dettmers et al., NeurIPS 2023）** 进一步打破了单卡微调大模型的物理壁垒——让你在**单张 48GB GPU（如 L40S / A6000）上微调 65B/70B 大模型**，且在基准评测上恢复了接近 100% 的 16-bit 全量微调精度！它依靠三大核心系统创新：\n\n1. **4-bit NormalFloat (NF4)**：传统 INT4 是均匀量化（等间距刻度），但预训练神经网络权重高度服从零均值正态分布 $\\mathcal{N}(0, \\sigma^2)$——大量权重密集聚集在 0 附近。NF4 根据标准正态分布的分位数划分 16 个不等距桶（保证每个桶落入的权重数量期望相等），并精确保留 `0.0`，是信息论意义下对正态分布权重的**最优 4-bit 数据类型**。前向和反向计算时，再将 NF4 权重按块实时反量化（Dequantize）回 **BF16** 做高精度矩阵乘，用完即丢，绝不常驻显存。\n2. **Double Quantization（双重量化）**：4-bit 量化为了保精度必须按小块（Blocksize = 64）存储 FP32 缩放因子（Quantization Constants），这会额外带来 `32 bits / 64 = 0.5 bits/param` 的开销（70B 模型多占 4.38 GB）。双重量化对这些缩放因子再做一次 FP8 量化（Blocksize = 256），把额外开销压到 `8/64 + 32/(64×256) = 0.127 bits/param`，为 70B 模型再硬生生省出 **~3.26 GB** 显存！\n3. **Paged Optimizers（分页优化器）**：即便静态权重压下来了，遇到个别超长训练样本时，前向激活值和梯度检查点峰值依然可能瞬间击穿显存触发 OOM。QLoRA 利用 NVIDIA CUDA Unified Memory，在显存逼近上限时自动把 AdamW 优化器状态按页换出（Evict）到 CPU 内存，熬过峰值后再无缝换回 GPU，彻底消灭偶发 OOM。'
            },
            {
              type: 'diagram',
              title: '图 23-3：70B 模型显存解剖对比（Full FP16 FT vs LoRA BF16 vs QLoRA NF4）',
              content: `1) Full Fine-Tuning (BF16 + FP32 AdamW) — 总计 ~1,120 GB+ (至少需 16~24× 80GB H100)
┌──────────────┬──────────────┬──────────────────────────┬──────────────────────────────────┐
│ BF16 权重     │ BF16 梯度     │ FP32 Master Weights      │ FP32 AdamW (Momentum + Variance) │
│   140 GB     │   140 GB     │        280 GB            │             560 GB               │
└──────────────┴──────────────┴──────────────────────────┴──────────────────────────────────┘

2) Standard LoRA (BF16 冻结基座 + r=32 全线性层约 0.6% 参数) — 总计 ~155 GB (至少需 2~4× 80GB GPU)
┌───────────────────────────┬─────────┬─────────┬─────────────┐
│ BF16 冻结权重 W_0          │ LoRA 权 │ LoRA 梯 │ LoRA AdamW  │ + 梯度检查点激活值 (~8-15 GB)
│         140 GB            │ ~0.8 GB │ ~0.8 GB │   ~3.2 GB   │
└───────────────────────────┴─────────┴─────────┴─────────────┘

3) QLoRA (NF4 + Double Quant + Paged 8-bit AdamW) — 总计 ~44 GB (单张 48GB GPU 稳稳跑通！)
┌──────────────────┬─────────┬─────────┬──────────────────────┐
│ NF4 + DQ 基座 W_0 │ LoRA 权 │ LoRA 梯 │ Paged 8-bit AdamW    │ + 激活值 (~4-6 GB, 峰值可分页)
│    ~36.1 GB      │ ~0.8 GB │ ~0.8 GB │       ~0.8 GB        │
└──────────────────┴─────────┴─────────┴──────────────────────┘
  ↳ 精确核算: 70e9 × (4 + 0.127) / 8 bytes ≈ 36.1 GB 静态基座显存！`
            },
            {
              type: 'table',
              title: '表 23-2：8B 与 70B 模型在不同微调模式下的静态显存与硬件门槛精算（假设 r=32 全线性层）',
              headers: ['微调方式', '基座存储精度', '计算精度', '8B 模型总显存 (含激活)', '70B 模型总显存 (含激活)', '最低 GPU 配置建议'],
              rows: [
                ['Full FT (AdamW FP32)', 'BF16 + FP32 Master', 'BF16', '~145 GB', '~1,200 GB', '8B 需 2×80GB；70B 需 16×80GB+'],
                ['LoRA (BF16)', 'BF16 (冻结)', 'BF16', '~20 GB', '~155 GB', '8B 需 1×24GB；70B 需 2~4×80GB'],
                ['QLoRA (NF4 + DQ)', 'NF4 (4.127 bit/p)', 'BF16 (动态反量化)', '~7.5 GB', '~44 GB', '8B 需 1×12~16GB (T4/4070)；70B 需 1×48GB'],
                ['QLoRA + Unsloth Triton', 'NF4 + 融合算子', 'BF16 (无中间大张量)', '~5.2 GB', '~39 GB', '同配置显存再降 30%~60%，速度提升 2x']
              ]
            },
            {
              type: 'lab-link',
              labId: 'vram-calc',
              title: '打开交互实验室：LLM 显存与吞吐精算器 (VRAM Calculator)',
              desc: '自由切换 8B / 70B 参数量、Full FT / LoRA / QLoRA NF4 精度与序列长度，直观观察权重、优化器状态与激活显存的实时拆解。'
            }
          ]
        },
        {
          id: 'sec-23-4',
          heading: '四、PEFT + TRL + Unsloth 生产级 QLoRA 实战代码与超参黄金法则',
          blocks: [
            {
              type: 'text',
              content: '把 QLoRA 跑起来只需要 30 行代码，但要把 QLoRA 微调出媲美全量微调的 SOTA 精度，必须严守经过大量消融实验验证的**超参黄金法则**（综合 QLoRA 原论文、Sebastian Raschka 与一线后训练团队实证结论）：\n\n1. **`target_modules` 必须覆盖所有线性层（All Linear Layers）**：早期教程只微调 Attention 里的 `q_proj` 和 `v_proj`，实证表明这在代码、数学和复杂指令任务上显著欠拟合！必须将 Attention (`q_proj, k_proj, v_proj, o_proj`) 与 FFN/MLP (`gate_proj, up_proj, down_proj`) 全部挂载 LoRA（在 PEFT 中直接写 `target_modules="all-linear"` 即可自动匹配所有非输出头线性层）。宁可用 `r=16` 配全线性层，也不要用 `r=64` 只配 `q_proj, v_proj`。\n2. **Rank `r` 与缩放因子 `lora_alpha`**：常规任务选 `r=16` 或 `r=32`，复杂领域/大数据集选 `r=64`。经典经验是设 `lora_alpha = 2 * r`（等效放大倍率 $\\alpha/r = 2$）或 `lora_alpha = r`。如果尝试更大秩（`r >= 64`），推荐开启 **rsLoRA**（`use_rslora=True`），将缩放系数从 $\\alpha / r$ 改为 $\\alpha / \\sqrt{r}$，解决大秩下梯度尺度衰减问题。\n3. **学习率约为全量微调的 10 倍**：全量微调通常使用 `1e-5 ~ 2e-5`，而 LoRA/QLoRA 因为只更新极少数低秩参数，标准起始学习率应提高约 10 倍至 **`1e-4 ~ 3e-4`**（70B 模型略低取 `1e-4`，7B/8B 取 `2e-4`），搭配 Cosine 退火调度器 + `3% ~ 5%` Warmup Ratio + `paged_adamw_8bit` 优化器。\n4. **Unsloth 加速原理**：在标准 Hugging Face + PyTorch 栈中，Cross-Entropy Loss 会把形状为 `[Batch, SeqLen, VocabSize=128256]` 的 Logits 强行转为 FP32 完整物化到显存（单张张量就暴涨数 GB！），且 RoPE、RMSNorm、LoRA 反向传播会触发大量冗余 HBM 读写。**Unsloth** 用手写 OpenAI Triton 内核把这些操作融合，并手工推导了 LoRA 矩阵链式法则的解析反向传播，跳过中间大张量物化，在不改变任何数学结果（零精度损失）的前提下实现 **2x 训练提速与 60%~70% 激活显存节省**。'
            },
            {
              type: 'code',
              lang: 'python',
              title: '生产级 QLoRA 微调完整脚本（BitsAndBytes NF4 + PEFT 全线性层 + TRL Completion-Only Loss）',
              content: `import torch
from datasets import load_dataset, concatenate_datasets
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, prepare_model_for_kbit_training, get_peft_model
from trl import SFTTrainer, SFTConfig

MODEL_ID = "Qwen/Qwen2.5-7B-Instruct"

# 1. QLoRA 4-bit NormalFloat + 双重量化 + BF16 计算配置
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",              # 正态分布信息论最优 4-bit 量化
    bnb_4bit_use_double_quant=True,         # 双重量化：再省 ~0.373 bit/param
    bnb_4bit_compute_dtype=torch.bfloat16,  # 前向/反向实时反量化到 BF16 计算
)

tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, use_fast=True)
if tokenizer.pad_token is None:
    tokenizer.pad_token = tokenizer.eos_token

model = AutoModelForCausalLM.from_pretrained(
    MODEL_ID,
    quantization_config=bnb_config,
    device_map="auto",
    attn_implementation="flash_attention_2",  # FlashAttention-2 显著压缩长序列激活显存
)
model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)

# 2. LoRA 黄金法则配置：覆盖全部线性层 + 合理秩与 rsLoRA
lora_config = LoraConfig(
    r=32,
    lora_alpha=64,                   # alpha = 2 * r
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
    target_modules="all-linear",     # 覆盖 q/k/v/o + gate/up/down 全部线性投影层
    use_rslora=False,                # 若 r >= 64 建议设为 True 启用 alpha/sqrt(r)
)
model = get_peft_model(model, lora_config)
model.print_trainable_parameters()   # 约 0.8%~1.2% 可训练参数

# 3. 防灾难性遗忘：业务黄金数据 + 15% 通用高质量回放数据混合
domain_ds = load_dataset("json", data_files="data/verified_sql_train.jsonl", split="train")
replay_ds = load_dataset("json", data_files="data/general_replay_15pct.jsonl", split="train")
train_ds = concatenate_datasets([domain_ds, replay_ds]).shuffle(seed=42)
eval_ds = load_dataset("json", data_files="data/verified_sql_eval.jsonl", split="train")

# 4. TRL SFTConfig：开启 assistant_only_loss（自动将 prompt 段 label Mask 为 -100）
sft_config = SFTConfig(
    output_dir="./outputs/qwen25-7b-sql-qlora",
    num_train_epochs=2,              # 严控 1~3 Epoch，避免过拟合与遗忘
    per_device_train_batch_size=2,
    gradient_accumulation_steps=8,   # 等效全局 Batch Size = 16
    learning_rate=2e-4,              # LoRA 学习率约为 Full FT 的 10x
    lr_scheduler_type="cosine",
    warmup_ratio=0.05,
    weight_decay=0.01,
    bf16=True,
    optim="paged_adamw_8bit",        # Paged Optimizers 防长序列峰值 OOM
    max_length=4096,
    assistant_only_loss=True,        # Completion-Only Loss Masking 关键开关！
    logging_steps=10,
    eval_strategy="steps",
    eval_steps=100,
    save_strategy="steps",
    save_steps=100,
    load_best_model_at_end=True,
    report_to="wandb",
)

trainer = SFTTrainer(
    model=model,
    args=sft_config,
    train_dataset=train_ds,
    eval_dataset=eval_ds,
    processing_class=tokenizer,
)
trainer.train()
trainer.save_model("./outputs/qwen25-7b-sql-adapter")

# --- 提示：使用 Unsloth 加速时，只需替换模型加载两行，其余 SFTConfig 几乎完全一致 ---
# from unsloth import FastLanguageModel
# model, tokenizer = FastLanguageModel.from_pretrained(MODEL_ID, max_seq_length=4096, load_in_4bit=True)
# model = FastLanguageModel.get_peft_model(model, r=32, lora_alpha=64, target_modules=["q_proj","k_proj","v_proj","o_proj","gate_proj","up_proj","down_proj"], use_gradient_checkpointing="unsloth")`
            },
            {
              type: 'code',
              lang: 'python',
              title: '生产部署前的关键收尾：将 LoRA 正确合并到 BF16 基座（切勿直接合并进 NF4 权重！）',
              content: `import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import PeftModel

BASE_MODEL = "Qwen/Qwen2.5-7B-Instruct"
ADAPTER_DIR = "./outputs/qwen25-7b-sql-adapter"
MERGED_OUT = "./outputs/qwen25-7b-sql-merged-bf16"

# 正确做法：重新以完整 BF16 精度加载基座，再 merge_and_unload()，最后交给 vLLM 做 FP8/AWQ 量化！
base_model = AutoModelForCausalLM.from_pretrained(
    BASE_MODEL, torch_dtype=torch.bfloat16, device_map="cpu"
)
peft_model = PeftModel.from_pretrained(base_model, ADAPTER_DIR)
merged_model = peft_model.merge_and_unload()

merged_model.save_pretrained(MERGED_OUT, safe_serialization=True)
AutoTokenizer.from_pretrained(BASE_MODEL).save_pretrained(MERGED_OUT)
print("BF16 合并完成，可直接加载至 vLLM / SGLang 或执行 FP8/AWQ 推理量化。")`
            },
            {
              type: 'qa',
              items: [
                {
                  q: '为什么 LoRA 不能把 A 和 B 都初始化为 0？只把 B 初始化为 0 的数学原因是什么？',
                  a: '如果 A 和 B 同时初始化为 0，那么前向 $\\Delta W x = B A x = 0$，且在反向传播时，$\\frac{\\partial L}{\\partial B} \\propto (A x)^T = 0$、$\\frac{\\partial L}{\\partial A} \\propto B^T \\frac{\\partial L}{\\partial h} = 0$，两个矩阵的梯度永远为 0，参数彻底锁死无法学习（鞍点停滞）。将 A 随机初始化、B 置零，既保证了第 0 步 $\\Delta W = 0$（完美保留预训练模型能力作为安全起点），又保证第 1 步 $Ax \\neq 0$ 从而 $B$ 收到非零梯度，第 2 步起 $B \\neq 0$ 进而让 $A$ 也收到非零梯度！'
                },
                {
                  q: '用 QLoRA（4-bit NF4 基座）训练完 Adapter 后，部署前可以直接把 LoRA 合并进 4-bit 量化基座里吗？',
                  a: '强烈不建议直接合并进 4-bit 基座！因为把高精度 BF16 的 $\\frac{\\alpha}{r}BA$ 加到反量化后的权重里再重新量化回 4-bit，会引发严重的**二次量化截断误差（Double Rounding Error）**，导致精度大幅掉点。工业界标准做法如上面代码所示：训练完后，重新加载干净的 **FP16/BF16 原版基座**执行 `merge_and_unload()` 导出无损合并权重，然后再使用专用的推理量化工具（如 FP8 动态/静态校准或 AWQ）面向 vLLM 部署；或者如果显存紧张，直接在 vLLM 中以 Multi-LoRA 外挂形式动态推理。'
                },
                {
                  q: '什么时候应该放弃 LoRA，改用全量微调（Full Fine-Tuning）或继续预训练（CPT）？',
                  a: '根据《AI Engineering》及实证研究：当任务属于「对齐/格式/蒸馏/垂直指令遵循」（样本量 1K ~ 100K）时，全线性层 LoRA 与全量微调几乎难分伯仲且更抗遗忘。但当你需要向模型注入**海量全新领域语料**（如数亿~数十亿 Token 的小语种、专有基因/代码库继续预训练 CPT），或者目标任务分布与预训练分布差距极大、需要彻底重塑底层表征时，低秩瓶颈 $r$ 会限制模型容量，此时才需要动用多机多卡 FSDP / DeepSpeed ZeRO-3 执行全量微调。'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'inference-vllm-quantization',
      title: '24. LLM 推理加速、量化与高并发部署 (vLLM / SGLang)',
      difficulty: '专家',
      readTime: '40 分钟',
      summary: '从 GPU 硬件 Roofline 模型第一性原理吃透 Prefill 与 Decode 的物理瓶颈，精通 PagedAttention、Continuous Batching、Prefix Caching、FP8/AWQ 量化、无损投机解码与集群成本精算。',
      tags: ['vLLM', 'SGLang', 'Roofline', 'PagedAttention', 'FP8 / AWQ', 'Speculative Decoding', 'KV Cache'],
      books: ['《vLLM / PagedAttention (SOSP 2023)》', '《AI Engineering (2025)》Ch.8-9', '《SGLang: Efficient Execution of Structured LM Programs》'],
      enterpriseContext: '很多团队直接用 Hugging Face `model.generate()` 搭个 FastAPI 就敢上线，结果 10 个并发就把 80GB H100 打爆、延迟飙升到 15 秒；换成 vLLM + FP8 + Prefix Caching + Chunked Prefill 后，同一张卡能扛 200+ 并发、单百万 Token 成本直降 8 倍。',
      sections: [
        {
          id: 'sec-24-1',
          heading: '一、硬件 Roofline 模型与 LLM 推理的两阶段本质：Prefill vs Decode',
          blocks: [
            {
              type: 'text',
              content: '优化任何 LLM 推理系统之前，必须先建立**硅片级的硬件 Roofline 模型直觉**。GPU 算力再强，每个计算周期也受限于两条不可违背的物理天花板：**峰值算力（Peak FLOPS，如 Tensor Core 吞吐）** 与 **显存带宽（HBM Bandwidth，数据从显存搬进芯片 SRAM 的速度）**。\n\n我们定义一项计算的**算术强度（Arithmetic Intensity, AI）**为「每从显存搬运 1 Byte 数据所执行的浮点运算次数（FLOPs / Byte）」，而 GPU 硬件的**拐点（Ridge Point）**定义为：\n\n$$\\text{Ridge Point} = \\frac{\\text{Peak Compute (FLOPS)}}{\\text{Memory Bandwidth (Bytes/s)}}$$\n\n以数据中心主力卡 **NVIDIA H100 SXM5 (80GB)** 为例：其稠密 BF16 Tensor Core 峰值算力为 **989 TFLOPS**，HBM3 显存带宽为 **3.35 TB/s**，因此 BF16 拐点约为 `989 / 3.35 ≈ 295 FLOPs/Byte`（在 FP8 1979 TFLOPS 下拐点高达 `590 FLOPs/Byte`！）。这意味着：**任何算子的算术强度低于 295 FLOPs/Byte，它就被锁死在 Memory-Bandwidth-Bound（带宽受限）区，昂贵的 Tensor Core 都在干等显存搬砖！**'
            },
            {
              type: 'text',
              content: 'LLM 的一次完整生成由物理特性截然相反的两个阶段组成：\n\n1. **Prefill 阶段（首字预填充，决定 TTFT — Time To First Token）**：将用户输入的全部 $S_{\\text{in}}$ 个 Prompt Token **一次性并行**送入 Transformer，执行的是大规模**矩阵-矩阵乘法（GEMM）**。权重只需从 HBM 搬运一次，却能复用于全部 $B \\times S_{\\text{in}}$ 个 Token！对于一个 BF16 线性层，计算量 $\\approx 2 \\cdot B \\cdot S_{\\text{in}} \\cdot P$，权重搬运量 $\\approx 2 \\cdot P$ 字节，因此算术强度 $AI \\approx B \\cdot S_{\\text{in}}$。哪怕单请求（$B=1$）输入 1,024 个 Token，$AI \\approx 1024 \\gg 295$，瞬间打满 H100 算力——**Prefill 是典型的 Compute-Bound（计算受限）**！\n2. **Decode 阶段（逐字自回归解码，决定 ITL / TPOT — Time Per Output Token）**：每次迭代必须依赖上一步生成的 Token，只能输出 **1 个新 Token**（$B=1$ 时退化为矩阵-向量乘法 **GEMV**）。为了吐出这区区 1 个 Token，GPU 必须把整个 70B BF16 模型 **140 GB 权重** + 全部历史 KV Cache 从 HBM 完整搬进芯片一遍！此时 $B=1$ 的算术强度 $AI \\approx 1 \\text{ FLOP/Byte} \\ll 295$ —— **H100 超过 99.6% 的 Tensor Core 算力处于彻底空转状态！Decode 是极端严重的 Memory-Bandwidth-Bound（显存带宽受限）**！\n\n这也直接给出了 Decode 单 Token 延迟的**光速下限公式**：\n$$\\text{TPOT}_{\\min} \\approx \\frac{\\text{Model Weight Bytes} + \\text{Active KV Cache Bytes}}{\\text{Effective HBM Bandwidth}}$$\n同时揭示了高并发批处理（Batching）的魔法：**当并发 Batch 从 1 提升到 64 甚至 128 时，权重依然只从 HBM 搬运一次，$AI$ 线性攀升至 ~128（仍未超过 H100 的 295 拐点），系统总吞吐暴涨近百倍，而单用户的 TPOT 延迟几乎不变！**'
            },
            {
              type: 'diagram',
              title: '图 24-1：NVIDIA H100 SXM5 硬件 Roofline 模型（Prefill vs Decode 物理落点）',
              content: `性能 (TFLOPS, 对数坐标)
  ▲
  │                                          Ridge Point (295 FLOPs/B)
989├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ●═══════════════════════════  BF16 算力天花板
  │                                        ╱ │   ★ Prefill (B=1, L=1024)
  │           Memory-Bandwidth-Bound     ╱   │     AI ≈ 1024 (Compute-Bound!)
  │           (斜率 = 3.35 TB/s HBM3)  ╱     │
200├                                 ╱       │
  │                                ╱         │
  │                              ╱ ★ Decode (Batch=64): AI≈64, 吞吐暴涨64x!
 20├                           ╱             │
  │                          ╱               │
  │                        ╱                 │
  3├                     ● Decode (Batch=1): AI≈1 FLOP/Byte!
  │                    ╱   (仅用到 0.3% Tensor Core 算力, 99.7% 在等搬运权重!)
  └──────────────────┴───────────────────────┴───────────────────────────► 算术强度 AI (FLOPs/Byte)
                     1                      295                         1024`
            },
            {
              type: 'table',
              title: '表 24-1：LLM 推理两大阶段（Prefill vs Decode）硬件瓶颈与优化手段全对比',
              headers: ['维度', 'Prefill 阶段（首字计算）', 'Decode 阶段（逐字生成）'],
              rows: [
                ['核心 SLA 指标', 'TTFT（Time To First Token，首字延迟，目标通常 < 300~500ms）', 'ITL / TPOT（每输出 Token 延迟，人类阅读舒适区 < 30~50ms）'],
                ['线性代数形态', '矩阵 × 矩阵（GEMM），并行处理全部 Prompt Tokens', '矩阵 × 向量（GEMV，低 Batch）或瘦矩阵乘（中高 Batch）'],
                ['物理硬件瓶颈', 'Compute-Bound（算力受限，看 Tensor Core TFLOPS）', 'Memory-Bandwidth-Bound（带宽受限，看 HBM TB/s 与 KV 容量）'],
                ['增大 Batch 的影响', '几乎无法提速，反而线性拉长 TTFT 并阻塞其他请求', '巨大红利！在达到 Ridge Point 前，总吞吐近线性倍增'],
                ['核心架构加速手段', 'FP8 Tensor Core、Prefix Caching / RadixAttention、Chunked Prefill、FlashAttention', 'PagedAttention、Continuous Batching、W4A16/FP8 权重量化、FP8 KV、Speculative Decoding']
              ]
            },
            {
              type: 'lab-link',
              labId: 'vram-calc',
              title: '打开交互实验室：LLM 显存、KV Cache 与 Roofline 精算器',
              desc: '输入模型结构、FP8/INT4 量化与目标并发 Batch，亲手测算单卡 H100 的 KV Cache 占用极限与理论最低 TPOT 延迟。'
            }
          ]
        },
        {
          id: 'sec-24-2',
          heading: '二、现代推理引擎核心调度内核：PagedAttention、Continuous Batching、Prefix Caching 与 PD 分离',
          blocks: [
            {
              type: 'text',
              content: '既然 Decode 必须靠增大并发 Batch Size 才能榨干 GPU 吞吐，那么什么限制了 Batch Size 的上限？**答案只有一个：KV Cache 显存爆炸！**\n\n记住这张精确计算单 Token KV Cache 显存占用的公式（务必区分现代模型普遍采用的 GQA 分组查询注意力，用的是 `num_kv_heads` 而非 `num_q_heads`！）：\n\n$$\\text{KV Bytes per Token} = 2 \\;(\\text{K 和 V}) \\times L_{\\text{layers}} \\times H_{\\text{kv}} \\times D_{\\text{head}} \\times \\text{dtype\\_bytes}$$\n\n以 **Llama-3.1-70B**（$L=80, H_{\\text{kv}}=8, D=128$, BF16=2 Bytes）为例：\n`2 × 80 × 8 × 128 × 2 = 327,680 Bytes = 320 KB / token`。如果并发 128 个用户，每人 8,192 Token 上下文，仅 KV Cache 就吃掉 `128 × 8192 × 320 KB ≈ 335 GB` 显存——远远超过模型权重本身（140 GB）！如果没有 GQA（传统 MHA 64 个 KV Head），这个数字更是恐怖的 2.68 TB！'
            },
            {
              type: 'text',
              content: '更糟糕的是，早期推理框架要求为每个请求按 `max_seq_len`（比如 8192）一次性分配**连续物理显存**。即使某请求实际只输出 200 个 Token，剩下的 7992 个位置也被白白锁死，叠加外部碎片，**实测 60%~80% 的 KV Cache 显存全被浪费了**！\n\nUC Berkeley 提出的 **vLLM / PagedAttention（SOSP 2023）** 将操作系统经典的**虚拟内存分页（Virtual Memory Paging）**搬进了 GPU Attention 内核：\n- 将每个请求的逻辑 KV Cache 切分为固定大小的 **Block**（默认 16 Tokens / Block）；\n- 物理显存里不再要求连续存储，通过一张极轻量的 **Block Table（页表）** 将逻辑块映射到任意分散的物理块；\n- 只有当生成填满当前 Block 时，才按需申请下一个物理 Block，将显存碎片率从 60%~80% 骤降到 **< 4%**，瞬间让并发吞吐翻升 2x~4x！\n- 额外红利：**写时复制（Copy-on-Write, CoW）**——在 Beam Search 或并行采样（`n=4`）时，多个候选分支共享同一份 Prompt 物理块，引用计数 > 1，仅在某个分支需要写入新 Token 时触发拷贝，极致压缩显存。'
            },
            {
              type: 'diagram',
              title: '图 24-2：PagedAttention 虚拟内存分页与 Copy-on-Write 物理块共享机制',
              content: `请求 A 逻辑 KV 块 (Prompt 共享前缀)        Block Table A            GPU HBM 物理显存池 (非连续分布!)
┌─────────┬─────────┬─────────┐          ┌───┬───────┐          ┌───────────────────────────────┐
│ Block 0 │ Block 1 │ Block 2 │──映射──► │ 0 │ Phy 7 │────────► │ Phy 0: [Req B 私有块]         │
│ "你是.." │ "请分析" │ "方案A" │          │ 1 │ Phy 2 │───┐      │ Phy 1: [空闲 Free Block]      │
└─────────┴─────────┴─────────┘          │ 2 │ Phy 5 │─┐ │      │ Phy 2: ["请分析" ref_cnt=2]◄──┼─┐
                                         └───┴───────┘ │ └────► │ Phy 3: [Req C 块]             │ │
请求 B 逻辑 KV 块 (相同前缀！CoW共享)      Block Table B │        │ Phy 4: [空闲 Free Block]      │ │
┌─────────┬─────────┬─────────┐          ┌───┬───────┐ └──────► │ Phy 5: ["方案A" ref_cnt=1]    │ │
│ Block 0 │ Block 1 │ Block 2 │──映射──► │ 0 │ Phy 7 │────────► │ Phy 6: [空闲 Free Block]      │ │
│ "你是.." │ "请分析" │ "方案B" │          │ 1 │ Phy 2 │────────┼─► Phy 7: ["你是.." ref_cnt=2] │ │
└─────────┴─────────┴─────────┘          │ 2 │ Phy 0 │          └───────────────────────────────┘ │
  ↳ 仅在最后一块发生写分叉时分配独立物理块 (Phy 5 vs Phy 0)，前面完全零拷贝共享！──────────────────┘`
            },
            {
              type: 'table',
              title: '表 24-2：现代推理引擎（vLLM / SGLang）五大核心调度机制原理与收益',
              headers: ['核心技术', '解决的生产痛点', '底层工作机制', '典型收益'],
              rows: [
                ['PagedAttention', '连续预分配导致 60%~80% KV 显存碎片浪费', '按 16-token 分页块非连续存储 + Block Table 映射 + CoW', '显存浪费 < 4%，最大并发 Batch 提升 2x~4x'],
                ['Continuous Batching (迭代级调度)', 'Static Batching 中 1 个长尾巴请求拖死整批已结束请求', '每个 Decode Step 结束立即踢出 `<EOS>` 请求，无缝插入新排队请求', 'GPU 利用率大幅拉升，系统吞吐提升 3x~10x'],
                ['Chunked Prefill (分块预填充)', '超长 Prompt (16K~64K) 一次性 Prefill 耗时 500ms+，导致全服流式输出卡顿 (ITL 尖刺)', '将长 Prefill 切成固定预算小块（如 2048 tokens），与 Decode Token 混排进同一批，用 Prefill 填满 Decode 闲置算力！', '消除 ITL 毛刺，实现流畅流式体验且吞吐不降反升'],
                ['Prefix Caching / RadixAttention', '多轮对话、Agent 工具调用、相同 System Prompt / RAG 文档被反复重算 Prefill', 'vLLM 按内容哈希缓存 KV 块；SGLang 维护基数树 (Radix Tree) + LRU 淘汰与缓存感知路由', '命中前缀的 TTFT 暴降 5x~10x，大幅节省 Prefill 算力'],
                ['PD Disaggregation (Prefill-Decode 分离)', '超大集群下 Prefill (Compute-Bound) 与 Decode (Memory-Bound) 抢占同一张卡互相干扰', '物理拆分 Prefill 节点池与 Decode 节点池，Prefill 算完 KV 后经 NVLink/RDMA (Mooncake/Nixl) 零拷贝推送给 Decode 节点', '独立配置最优并行度，TTFT 与 TPOT 双 SLO 极致达标']
              ]
            }
          ]
        },
        {
          id: 'sec-24-3',
          heading: '三、推理量化（FP8 / AWQ / GPTQ / KV FP8）与无损投机解码（Speculative Decoding）',
          blocks: [
            {
              type: 'text',
              content: '结合第 1 节的 Roofline 模型，我们一眼就能看穿**为什么量化在 LLM 推理中是真正的降维打击**：对于 Memory-Bandwidth-Bound 的 Decode 阶段，将权重从 BF16（2 Bytes）压缩到 FP8（1 Byte）或 INT4（0.5 Byte），意味着每个 Token 从 HBM 搬运的数据量直接减半甚至降为 1/4，**物理光速上限直接提升 2x~4x**！同时显存腾出的空间又能全部划给 KV Cache，让并发 Batch 再翻倍。'
            },
            {
              type: 'table',
              title: '表 24-3：生产级 LLM 推理量化方案深度对比（FP8 vs AWQ/GPTQ vs KV Cache FP8）',
              headers: ['量化方案', '权重 / 激活精度', '硬件依赖', 'Prefill 加速', 'Decode 加速', '精度保持与生产选型建议'],
              rows: [
                ['FP8 (E4M3, W8A8)', '8-bit / 8-bit', 'NVIDIA Hopper (H100/H200)、Ada (L40S/4090)、Blackwell 原生支持', '极强 (~1.7x，Tensor Core 翻倍)', '强 (~1.7x，带宽减半)', '精度损失几乎为零 (<0.3%)！**H100/H200/L40S 生产无脑首选**'],
                ['AWQ (W4A16 Weight-Only)', '4-bit / 16-bit', '广泛支持 Ampere (A100/A10/3090) 及以上，配 Marlin CUDA 内核极快', '弱/略降（高 Batch 需反量化回 FP16 算）', '极强 (低中 Batch 提速 2x~3x)', '核心思想：通过观察**激活值幅度**识别 1% 显著权重通道，用逐通道缩放保护而非混合精度；比 GPTQ 抗过拟合更强，**A100/单卡跑 70B 首选**'],
                ['GPTQ (W4A16 Weight-Only)', '4-bit / 16-bit', '同 AWQ（配合 ExLlamaV2 / Marlin 内核）', '弱/略降', '极强 (低中 Batch 2x~3x)', '基于二阶海森矩阵逐层补偿量化误差；校准集依赖略高于 AWQ'],
                ['KV Cache FP8 (`fp8_e4m3`)', 'KV 8-bit', 'H100/L40S/A100+（vLLM 支持动态/静态缩放因子）', '无明显影响', '长上下文高并发下显著提速', '直接将 **KV Cache 显存容量翻倍**，最大并发数翻倍，配合校准缩放因子几乎无损']
              ]
            },
            {
              type: 'callout',
              variant: 'warning',
              title: '⚠️ 架构师避坑：高并发大 Batch 场景下，W4A16 (AWQ) 反而可能比 W8A8 (FP8) 慢！',
              content: '新手常误以为「4-bit 一定比 8-bit 快」。回到 Roofline 模型：W4A16 仅压缩了显存搬运，计算时仍需在线反量化并在 **FP16 Tensor Core**（H100 上 989 TFLOPS）上执行。当并发 Batch 很大（如 `B > 128`）进入 Compute-Bound 区域后，W4A16 会撞上 FP16 算力墙；而原生 **W8A8 FP8** 直接驱动 H100 的 **FP8 Tensor Core（1,979 TFLOPS）**，在高并发下吞吐完胜 AWQ！因此口诀是：**低延迟/小 Batch/单卡塞大模型用 AWQ INT4；H100+ 高并发集群用 FP8 W8A8 + FP8 KV Cache**。'
            },
            {
              type: 'text',
              content: '除了压缩权重，有没有一种办法能在**数学上 100% 保证零质量损失（输出分布与原模型严格全同）**的前提下，把 Decode 速度直接提速 **2x~3x**？这就是 Google 与 DeepMind 几乎同时提出的神来之笔——**Speculative Decoding（投机解码）**！\n\n它的第一性原理依然来自 Roofline 模型：既然低并发 Decode 时瓶颈全在搬运 70B 权重，那么「把 70B 权重搬进芯片算 1 个 Token」和「把 70B 权重搬进芯片**并行验证 $\\gamma + 1$ 个 Token**」所花费的 GPU 墙钟时间几乎一模一样！于是整个流程变成「**小模型草拟，大模型并行批改**」：\n1. **草拟（Draft）**：用一个极轻量的草稿模型（如 1B/3B 小模型、或挂载在隐层上的 **EAGLE-2 / Medusa 预测头**、甚至 RAG/代码编辑场景直接做零开销的 **N-gram Prompt Lookup**）快速自回归猜出接下来的 $\\gamma$ 个候选 Token（如 $\\gamma=5$）；\n2. **并行验证（Parallel Verification）**：大型 Target Model（如 70B）仅执行 **1 次前向传播**，同时算出全部 $\\gamma + 1$ 个位置的真实概率分布 $p(x)$；\n3. **无损修正拒绝采样（Modified Rejection Sampling）**：从左到右逐个核验候选 Token $x_i$：\n   - 若目标概率不低于草稿概率（$p(x_i) \\ge q(x_i)$），**100% 直接接受**；\n   - 若 $p(x_i) < q(x_i)$，以概率 $p(x_i) / q(x_i)$ 接受；一旦拒绝，立刻丢弃后续全部草稿，并从修正残差分布 $\\text{norm}(\\max(0, p - q))$ 中补采 1 个正确 Token；\n   - 若全部 $\\gamma$ 个草稿都被接受，还能免费白嫖 Target Model 已经算好的第 $\\gamma + 1$ 个 Bonus Token（单步最多产出 $\\gamma + 1$ 个 Token）！\n\n设单 Token 平均接受率为 $\\alpha$，草拟 1 个 Token 相对目标模型单步前向的耗时比为 $c = T_{\\text{draft}} / T_{\\text{target}}$，则单轮验证期望产出的 Token 数与理论加速比为：\n\n$$E[\\text{tokens}] = \\frac{1 - \\alpha^{\\gamma + 1}}{1 - \\alpha}, \\qquad \\text{Speedup} = \\frac{E[\\text{tokens}]}{\\gamma \\cdot c + 1}$$\n\n代入真实工程数字：代码补全场景下 EAGLE-2 草稿头往往能达到 $\\alpha = 0.80, \\gamma = 5, c = 0.05$，单轮期望产出 **3.69 个 Token**，时间仅多花 25%，实现 **2.95x 无损加速**！'
            },
            {
              type: 'diagram',
              title: '图 24-3：Speculative Decoding（投机解码）草拟 → 单次并行验证 → 无损拒绝采样流水线',
              content: `上下文: "def fibonacci(n):"
         │
         ▼  [Step 1: 轻量 Draft 模型 / EAGLE-2 极速串行草拟 γ=4 个 Token (总耗时 ≈ 4×c)]
         Draft 输出:  [ "if" ,  "n" ,  "<=" ,  "1:" ]
                         │       │       │       │
                         ▼       ▼       ▼       ▼
            [Step 2: 70B Target 模型 1 次并行 Forward 验证全部 5 个位置 (耗时 ≈ 1.0)]
            核验结果:   ✓ 接受   ✓ 接受   ✗ 拒绝 (p < q 且采样未中)   🗑 丢弃
                                          │
                                          ▼
                        从 norm(max(0, p_target - q_draft)) 补采 1 个精确 Token: "<"
         │
         ▼
本轮 1 次大模型开销，共无损产出 3 个精确 Token: ["if", "n", "<"]！（分布与纯 70B 100% 同分布！）`
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Speculative Decoding 无损拒绝采样核心逻辑与理论加速比精算',
              content: `import torch

def speculative_speedup(alpha: float, gamma: int, c: float) -> float:
    """
    计算投机解码理论无损加速比:
    alpha: 单 token 接受率 (0 < alpha < 1)
    gamma: 每轮草拟 token 数
    c:     单步 draft 耗时 / target 一次前向耗时
    """
    expected_tokens = (1.0 - alpha ** (gamma + 1)) / (1.0 - alpha)
    return expected_tokens / (gamma * c + 1.0)

def verify_draft_tokens_lossless(
    draft_ids: list[int],
    q_probs: torch.Tensor,  # shape: [gamma, vocab_size]
    p_probs: torch.Tensor,  # shape: [gamma + 1, vocab_size]
) -> list[int]:
    """数学严格无损的 Modified Rejection Sampling"""
    accepted = []
    gamma = len(draft_ids)

    for i in range(gamma):
        tok = draft_ids[i]
        p_x = p_probs[i, tok].item()
        q_x = max(q_probs[i, tok].item(), 1e-12)
        if torch.rand(1).item() < min(1.0, p_x / q_x):
            accepted.append(tok)
        else:
            # 拒绝：从残差分布 norm(max(0, p - q)) 采样，严格保证边缘分布等于 p
            residual = torch.clamp(p_probs[i] - q_probs[i], min=0.0)
            residual = residual / residual.sum()
            corrected_tok = torch.multinomial(residual, num_samples=1).item()
            accepted.append(corrected_tok)
            return accepted

    # 全部 gamma 个草稿均通过 -> 白嫖第 gamma+1 个 Bonus Token！
    bonus_tok = torch.multinomial(p_probs[gamma], num_samples=1).item()
    accepted.append(bonus_tok)
    return accepted

print(f"alpha=0.80, gamma=5, c=0.05 -> 期望无损加速: {speculative_speedup(0.80, 5, 0.05):.2f}x")`
            }
          ]
        },
        {
          id: 'sec-24-4',
          heading: '四、生产级 vLLM / SGLang 高并发部署实战、显存容量规划与百万 Token 成本精算',
          blocks: [
            {
              type: 'text',
              content: '真正区分「会跑 Demo」与「能扛企业 200 QPS 生产流量」的分水岭，是**在买卡之前就能用数学算清楚显存上限、吞吐瓶颈和每百万 Token 的真实自建成本（$/1M Tokens）**。下面先给出一套生产级容量与成本精算脚本，再展示 vLLM 与 SGLang 的实战启动与压测配置。'
            },
            {
              type: 'code',
              lang: 'python',
              title: '生产集群显存容量、并发上限与百万 Token 成本精算器（Llama-3.1-70B FP8 实例）',
              content: `def estimate_serving_cluster(
    params_b: float = 70.0,         # 模型参数量 (十亿)
    weight_bytes: float = 1.0,      # FP8=1.0, BF16=2.0, INT4=0.55
    num_layers: int = 80,
    num_kv_heads: int = 8,
    head_dim: int = 128,
    kv_dtype_bytes: float = 1.0,    # FP8 KV Cache=1.0, BF16=2.0
    gpu_vram_gb: float = 80.0,      # 单卡 H100 80GB
    tp_size: int = 2,               # Tensor Parallel 跨 2 张 H100
    gpu_util: float = 0.90,         # vLLM gpu_memory_utilization
    avg_seq_len: int = 2048,        # 平均上下文总长 (in + out)
    target_out_tps: float = 30000,  # 集群目标输出总吞吐 (如 100 QPS × 300 out tokens)
    replica_out_tps: float = 2800,  # 单实例 (2×H100 FP8) 实测满足 SLO 的 Goodput 吞吐
    gpu_hourly_usd: float = 3.00,   # 单张 H100 租赁/折旧小时成本 ($)
    avg_utilization: float = 0.55,  # 考虑昼夜潮汐，24h 平均算力利用率
):
    # 1. 静态权重与可用 KV Cache 显存
    total_vram = gpu_vram_gb * tp_size * gpu_util
    weight_gb = params_b * weight_bytes  # 约 70 GB (FP8)
    activation_overhead_gb = 4.0 * tp_size
    kv_pool_gb = total_vram - weight_gb - activation_overhead_gb

    # 2. 单 Token KV Cache 与最大并发序列数
    kv_bytes_per_tok = 2 * num_layers * num_kv_heads * head_dim * kv_dtype_bytes
    max_kv_tokens = (kv_pool_gb * (1024 ** 3)) / kv_bytes_per_tok
    max_concurrent_reqs = int(max_kv_tokens // avg_seq_len)

    # 3. 集群实例数、总卡数与百万输出 Token 成本
    import math
    replicas_needed = math.ceil(target_out_tps / replica_out_tps)
    total_gpus = replicas_needed * tp_size
    hourly_cluster_cost = total_gpus * gpu_hourly_usd
    effective_tokens_per_hour = target_out_tps * 3600 * avg_utilization
    cost_per_1m_out_tokens = hourly_cluster_cost / (effective_tokens_per_hour / 1e6)

    return {
        "单实例可用KV显存(GB)": round(kv_pool_gb, 1),
        "单Token_KV开销(KB)": round(kv_bytes_per_tok / 1024, 1),
        "单实例理论最大并发": max_concurrent_reqs,
        "所需实例数(Replicas)": replicas_needed,
        "所需H100总卡数": total_gpus,
        "月度算力账单(USD)": round(hourly_cluster_cost * 730, 0),
        "自建有效成本($/1M output tokens)": round(cost_per_1m_out_tokens, 3),
    }

print(estimate_serving_cluster())
# 典型输出：单实例 2×H100 FP8 可用 KV ≈ 66GB，FP8 KV 仅 160KB/tok -> 支持 ~211 并发(2K长)；
# 扛 30,000 out tok/s 需 11 实例 (22 卡 H100)，55% 均值利用率下成本约 ~$1.11 / 1M output tokens！`
            },
            {
              type: 'code',
              lang: 'bash',
              title: '生产级 vLLM 与 SGLang 高并发部署命令 + 基准压测脚本',
              content: `# === 方案 A：vLLM 生产级启动（2×H100 部署 70B FP8 + FP8 KV + Prefix Cache + Chunked Prefill）===
vllm serve meta-llama/Llama-3.3-70B-Instruct-FP8 \\
  --host 0.0.0.0 --port 8000 \\
  --tensor-parallel-size 2 \\
  --quantization fp8 \\
  --kv-cache-dtype fp8 \\
  --gpu-memory-utilization 0.90 \\
  --max-model-len 16384 \\
  --max-num-seqs 256 \\
  --max-num-batched-tokens 4096 \\
  --enable-prefix-caching \\
  --enable-chunked-prefill \\
  --disable-log-requests

# === 方案 B：SGLang 启动（RadixAttention 自动前缀树 + EAGLE-2 无损投机解码，适合低延迟 Agent）===
python3 -m sglang.launch_server \\
  --model-path meta-llama/Llama-3.3-70B-Instruct-FP8 \\
  --tp 2 --port 8000 \\
  --kv-cache-dtype fp8_e4m3 \\
  --mem-fraction-static 0.88 \\
  --chunked-prefill-size 4096 \\
  --speculative-algorithm EAGLE \\
  --speculative-draft-model-path yuhuili/EAGLE-LLaMA3.1-Instruct-70B \\
  --speculative-num-steps 5 --speculative-eagle-topk 4 --speculative-num-draft-tokens 16

# === 上线前必做：模拟真实分布的 Goodput 压测（重点关注 P99 TTFT 与 P99 ITL）===
vllm bench serve \\
  --backend vllm --host 127.0.0.1 --port 8000 \\
  --model meta-llama/Llama-3.3-70B-Instruct-FP8 \\
  --dataset-name random \\
  --random-input-len 1500 --random-output-len 300 \\
  --request-rate 8.0 --num-prompts 400 \\
  --percentile-metrics ttft,tpot,itl,e2el`
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🏢 经济学真相：什么时候该买商业 API，什么时候该自建 vLLM 集群？',
              content: '算账时千万别只拿「满载理论吞吐」跟 API 报价对比！GPU 租赁是**按小时 24×7 固定计费**的。如果你的业务只有白天 4 小时有流量、其余 20 小时空闲（日均利用率仅 15%），那么自建 H100 的真实百万 Token 成本会飙升 **6.7 倍**，远贵于直接买 Serverless API！\n\n**工业界自建盈亏平衡点经验法则**：当你的稳态平均负载能让目标实例集群维持 **40%~50% 以上利用率**（或处于数据合规不出境、微调私有模型、极低定制延迟要求）时，自建 vLLM/SGLang 集群才具有压倒性的成本与掌控力优势；波峰溢流流量可采用「自建保底 + Serverless API 削峰」混合架构。'
            },
            {
              type: 'qa',
              items: [
                {
                  q: '多卡部署时，Tensor Parallelism (TP)、Pipeline Parallelism (PP) 与 Data Parallelism (DP) 该怎么选？',
                  a: '铁律是：**能单卡放得下就优先复制多实例做 DP（零跨卡通信开销，吞吐最高）**；单卡放不下或单用户 TPOT 延迟不达标，在**单机 NVLink 内部优先用 TP（TP=2/4/8）**，因为 TP 每层都要做 2 次 AllReduce 通信，极度依赖 NVLink 900GB/s 带宽，但能直接把权重读取带宽乘以 TP 倍从而大幅降低延迟！**跨机（PCIe / 以太网）严禁做 TP**，必须把模型拆到跨机时才用 PP（仅在阶段边界传一次激活值，通信极少，不降延迟但能扩容）。'
                },
                {
                  q: '线上 Prometheus 监控突然出现 `vllm:num_preemptions_total` 飙升，这是什么故障？如何根治？',
                  a: '`num_preemptions_total` 代表 **KV Cache 显存被打满（`gpu_cache_usage_perc` 逼近 100%）**，vLLM 调度器被迫将正在解码的部分请求**抢占驱逐（Preempt）**——要么把它的 KV 换出到 CPU（Swap），要么直接丢弃其 KV 等有空位时重新做 Prefill（Recompute）！一旦频繁发生抢占，P99 延迟会灾难性雪崩。根治方案：① 开启 `--kv-cache-dtype fp8` 将 KV 容量翻倍；② 开启 `--enable-prefix-caching` 消除重复前缀；③ 合理限制 `--max-num-seqs` 与 `--max-model-len`；④ 在网关层配置基于队列深度的限流与水平扩容（HPA）。'
                },
                {
                  q: '为什么 Speculative Decoding 在低并发（Batch=1~8）提速 2.5x，但在高并发（Batch=128）反而让系统变慢？',
                  a: '依然是 Roofline 模型！当 Batch=128 时，Target Model 一次常规 Decode 的算术强度已经逼近甚至进入 Compute-Bound 区域——GPU 已经没有任何多余的「闲置算力」给你免费并行验证 $\\gamma+1$ 个草稿 Token 了！此时强行验证 $\\gamma$ 倍 Token 反而让计算量暴涨，再加上被拒绝的无效草稿浪费算力，总吞吐会下降。因此投机解码最适合**低并发、极度追求单流极速响应（如 Coding Copilot、实时语音 Agent）**的场景，或结合动态开关在高并发时自动降级关闭。'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'multimodal-reasoning-frontier',
      title: '25. 多模态 (VLM/DiT)、推理模型 (Test-Time Compute) 与 2026+ 前沿演化',
      difficulty: '专家',
      readTime: '38 分钟',
      summary: '穿透多模态 VLM/原生早期融合与 DiT+Flow Matching 底层机理，掌握 Test-Time Compute 推理模型（RLVR/GRPO）、世界模型/具身智能，并带走 2027+ 永不过时的前沿论文自主复现 SOP。',
      tags: ['VLM', 'Native Multimodal', 'DiT', 'Flow Matching', 'Test-Time Compute', 'RLVR / GRPO', 'World Models'],
      books: ['《Scaling Diffusion Transformers (DiT)》', '《DeepSeek-R1 & Scaling LLM Test-Time Compute》', '《AI Engineering (2025)》Ch.10 & Frontier Papers'],
      enterpriseContext: '2025–2026 年的 AI 竞赛已经超越纯文本自回归，全面进入「多模态实时交互 + 生成式视频媒体 + 测试时深度思考（Reasoning）」三轨并进的时代；理解这三大范式的底层共性，才能在 2027+ 任何新模型发布时一眼看穿本质。',
      sections: [
        {
          id: 'sec-25-1',
          heading: '一、多模态架构演进：外挂视觉编码器 (ViT + Projector) 到原生早期融合 (Native Early-Fusion)',
          blocks: [
            {
              type: 'text',
              content: '让大模型「看见图片、听懂语气、理解视频」，工业界经历了清晰的两代架构跃迁：\n\n**第一代：外挂视觉编码器 + 投影对齐（Late / Adapter Fusion VLM，如 LLaVA、Qwen2.5-VL、InternVL）**。其核心流水线极其模块化：\n1. **Vision Encoder（如 CLIP ViT / SigLIP）**：将图像切分为固定大小的小块（如 `14×14` 像素 Patch），编码为视觉特征序列；\n2. **Multimodal Projector / Adapter**：用 2 层 MLP + **空间合并（如 2×2 Pixel Shuffle，将相邻 4 个 Patch 压成 1 个 Token）**或 Perceiver Resampler，把视觉特征的维度精准投影到 LLM 的文本词嵌入空间；\n3. **动态高分辨率切块（AnyRes / Naive Dynamic Resolution + 2D/3D M-RoPE）**：早期 VLM 把所有图片强行缩放到 `336×336`，导致财报截图、PPT 表格和网页 UI 上的小字糊成一团马赛克！现代 VLM（如 Qwen2.5-VL）直接按原图长宽比动态切分（辅以多维旋转位置编码 M-RoPE 保留二维空间与视频时间坐标），让 OCR 和 GUI 操控精度实现质的飞跃。但工程上必须高度警惕 **Visual Token 预算**：一张 `1920×1080` 高清截图按 `14×14` Patch + `2×2` 合并（等效每 `28×28` 像素 1 Token）会瞬间产生约 `69 × 39 ≈ 2,691` 个视觉 Token——10 页 PDF 截图就能塞满 27K 上下文！'
            },
            {
              type: 'text',
              content: '**第二代：原生早期融合全模态架构（Native Early-Fusion / Any-to-Any Omni-Modal，如 GPT-4o、Gemini 2.0/2.5、Chameleon、Transfusion）**。第一代 VLM 只能「输入图像、输出文字」，处理语音更是依赖笨重的级联管线（`ASR 语音转文字 → 文本 LLM → TTS 文字转语音`）：不仅端到端延迟高达 **1.5~2.5 秒**，而且在 ASR 转成纯文本的那一瞬间，用户的**情绪、重音、叹息、背景环境音和打断信号全部被永久销毁**！\n\n原生早期融合架构彻底拆掉了模态之间的翻译墙：文本（BPE Token）、图像（离散 VQ Token 或连续 Patch）、音频（神经音频编解码器 RVQ Token）、视频（3D 时空 Patch）从 Transformer **第 0 层起就在同一套注意力网络中深度交错融合**，并直接原生输出文本、高保真语音甚至图像（如 Meta Transfusion 在同一个 Transformer 内对文本算自回归 Cross-Entropy、对图像算连续 Diffusion Loss）。结果：实时语音交互延迟压缩至 **~250–320ms（媲美人类自然对话反应）**，且具备原生跨模态细粒度推理与实时打断能力。'
            },
            {
              type: 'diagram',
              title: '图 25-1：多模态架构代际演进（外挂 Adapter VLM vs 原生早期融合 Omni-Modal）',
              content: `[Gen 1: 外挂 Adapter VLM (LLaVA / Qwen2.5-VL)]
  图像 ──► ViT/SigLIP (冻结或微调) ──► 2×2 PixelShuffle + MLP ──┐
                                                                ├──► 拼接进 LLM 主干 ──► 仅输出文本 Token
  文本 ────────────────────────────► Text Tokenizer/Embedding ──┘

[Gen 2: 原生早期融合 Omni-Modal (GPT-4o / Gemini / Transfusion)]
  文本 BPE   ──► 嵌入 ─┐
  图像 Patch ──► 嵌入 ─┼──► [ 统一深层多模态 Transformer (从 Layer 0 全模态交叉注意力) ]
  音频 Codec ──► 嵌入 ─┤                      │
  视频 3D块  ──► 嵌入 ─┘       ┌──────────────┼──────────────┐
                              ▼              ▼              ▼
                         原生文本输出    原生情感语音     原生图像/视频生成
                                       (~280ms 低延迟)   (扩散/自回归混合头)`
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 实战：现代 VLM 2×2 空间合并 Projector 与动态分辨率 Visual Token 成本估算',
              content: `import math, torch
import torch.nn as nn

class SpatialMergeProjector(nn.Module):
    """
    现代 VLM (如 Qwen2.5-VL / InternVL) 核心视觉连接器：
    将相邻 2x2 个视觉 Patch 合并为 1 个 Token（序列长度直降 4x！），再经 MLP 映射到 LLM 维度。
    """
    def __init__(self, vision_dim: int = 1152, llm_dim: int = 3584, merge_size: int = 2):
        super().__init__()
        self.merge_size = merge_size
        merged_dim = vision_dim * (merge_size ** 2)
        self.mlp = nn.Sequential(
            nn.LayerNorm(merged_dim),
            nn.Linear(merged_dim, llm_dim),
            nn.GELU(),
            nn.Linear(llm_dim, llm_dim),
        )

    def forward(self, x: torch.Tensor, grid_h: int, grid_w: int) -> torch.Tensor:
        # x: [B, grid_h * grid_w, vision_dim]
        B, _, C = x.shape
        m = self.merge_size
        x = x.view(B, grid_h // m, m, grid_w // m, m, C)
        x = x.permute(0, 1, 3, 2, 4, 5).contiguous()
        x = x.view(B, (grid_h // m) * (grid_w // m), m * m * C)
        return self.mlp(x)  # 输出: [B, (H/2)*(W/2), llm_dim]

def calc_visual_tokens(width: int, height: int, patch: int = 14, merge: int = 2) -> int:
    """精确估算任意高分辨率截图/PDF页面消耗的 Visual Tokens"""
    stride = patch * merge  # 14 * 2 = 28 像素/Token
    return math.ceil(width / stride) * math.ceil(height / stride)

proj = SpatialMergeProjector()
dummy_vit = torch.randn(1, 32 * 32, 1152)  # 448x448 原图 (patch=14 -> 32x32)
out = proj(dummy_vit, 32, 32)
print("合并后 Visual Token 张量:", out.shape)  # [1, 256, 3584]
print("1080p 财报截图消耗 Visual Tokens:", calc_visual_tokens(1920, 1080))  # 约 2691 tokens`
            }
          ]
        },
        {
          id: 'sec-25-2',
          heading: '二、生成式媒体内核：Diffusion Transformers (DiT) 与 Flow Matching 如何全面取代 U-Net',
          blocks: [
            {
              type: 'text',
              content: '从 Stable Diffusion 3、FLUX 到 Sora、Wan、Veo，现代图像与视频生成大模型底层发生了彻底的架构大统一：**Diffusion Transformers (DiT) + Flow Matching（流匹配）全面取代了传统的 U-Net + DDPM**。\n\n首先，几乎所有高质量视觉生成都在 **Latent Space（潜空间）** 完成：先用预训练的 VAE 编码器把 `(3, 1024, 1024)` 的高清像素图空间压缩 8 倍到 `(16, 128, 128)` 的潜变量（将序列长度缩减 64 倍，视频则使用 3D 因果 VAE 同时压缩时间与空间）。随后为何要抛弃经典的卷积 U-Net？\n\n1. **DiT 释放完美 Scaling Law（Peebles & Xie, ICCV 2023）**：U-Net 的卷积核与多尺度下采样归纳偏置在扩大到数十亿参数时算力收益迅速递减，且难以统一处理任意长宽比图像与变长视频。DiT 把潜变量切分成 2D 空间 Patch（或视频的 **3D 时空块 Spacetime Patches**），直接喂给标准 Transformer！其最关键的模块是 **adaLN-Zero（零初始化自适应层归一化）**：将时间步 $t$ 与文本条件 $c$ 映射为缩放 $\\gamma$、平移 $\\beta$ 和残差门控 $\\alpha$，且把输出门控 $\\alpha$ 的投影权重**初始化为 0**，保证深层 DiT 在训练起点等价于恒等映射，极其稳定地扩展到百亿参数，并直接复用 LLM 成熟的 FlashAttention、FSDP 和 Sequence Parallel 基础设施！此外，SD3/FLUX 推出的 **MMDiT（Multi-Modal DiT）** 让文本 Token 和图像潜变量 Token 拼接后做双向联合自注意力（各自保持独立 QKV/MLP 权重），彻底解决了老扩散模型「画不好文字、数不对物体数量」的顽疾。\n2. **Flow Matching / Rectified Flow（直流行流匹配）取代 DDPM**：传统 DDPM 是通过复杂的马尔可夫加噪与弯曲的随机微分方程（SDE）一步步猜噪声 $\\epsilon$，反向去噪路径高度弯曲，往往需要 50~1000 步才能收敛。**Rectified Flow** 的数学优雅得令人震撼：直接在高斯纯噪声 $x_0 \\sim \\mathcal{N}(0, I)$ 和真实数据潜变量 $x_1$ 之间画一条**笔直的线性插值路径**：\n\n$$x_t = (1 - t) x_0 + t x_1, \\qquad t \\in [0, 1]$$\n\n这条直线的真实瞬时速度处处恒定为 $u_t = \\frac{dx_t}{dt} = x_1 - x_0$！训练目标不再需要繁琐的噪声调度方差表，只需让 DiT 预测速度场 $v_\\theta(x_t, t, c)$ 并最小化极其简洁的均方误差：\n\n$$\\mathcal{L}_{\\text{FM}}(\\theta) = \\mathbb{E}_{t, x_0, x_1} \\left[ \\| v_\\theta(x_t, t, c) - (x_1 - x_0) \\|^2 \\right]$$\n\n因为传输路径几乎是直线，推理时只需用最简单的 **Euler ODE 求解器**沿速度场走 **10~28 步**（经蒸馏后甚至 4 步！）即可从噪声一步步直达超高清图像或连贯物理视频。'
            },
            {
              type: 'diagram',
              title: '图 25-2：DDPM 弯曲 SDE 轨迹 vs Rectified Flow 直线 ODE 路径 & DiT adaLN-Zero 核心结构',
              content: `【生成路径本质对比】
  DDPM (弯曲随机路径, 需 50~1000 步):        Rectified Flow (直线恒定速度场, 仅需 10~28 步):
   噪声 x_0 ~~~╮                              噪声 x_0 ─────────────────────────► 数据 x_1
                ╰~~~╮  (每步方向剧烈弯折)               x_t = (1-t)x_0 + t*x_1
                     ╰~~~► 数据 x_1                     目标速度 v = x_1 - x_0 (恒定直达!)

【DiT Block 核心模块：adaLN-Zero】
  条件注入 (timestep t + text cond c) ──► SiLU + Linear ──► 生成 6 组调制向量 (γ1, β1, α1, γ2, β2, α2)
                                                                      │           (α 投影初始化为 0!)
  输入 x ──► LayerNorm ──► (1+γ1)*x + β1 ──► Multi-Head Attention ──► × α1 ──► (+) 残差
                                                                                │
         ──► LayerNorm ──► (1+γ2)*h + β2 ──► Feed-Forward (MLP)   ──► × α2 ──► (+) ──► 输出`
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 从零实现：DiT adaLN-Zero Block + Flow Matching 训练与 Euler ODE 采样',
              content: `import torch
import torch.nn as nn

class DiTBlock(nn.Module):
    """标准 Diffusion Transformer Block (Peebles & Xie, 2023) — 核心为 adaLN-Zero"""
    def __init__(self, hidden_size: int = 768, num_heads: int = 12):
        super().__init__()
        self.norm1 = nn.LayerNorm(hidden_size, elementwise_affine=False, eps=1e-6)
        self.attn = nn.MultiheadAttention(hidden_size, num_heads, batch_first=True)
        self.norm2 = nn.LayerNorm(hidden_size, elementwise_affine=False, eps=1e-6)
        self.mlp = nn.Sequential(
            nn.Linear(hidden_size, hidden_size * 4),
            nn.GELU(approximate="tanh"),
            nn.Linear(hidden_size * 4, hidden_size),
        )
        # 将条件向量 c (timestep + text pooled emb) 映射为 6 组调制参数
        self.adaLN_modulation = nn.Sequential(
            nn.SiLU(),
            nn.Linear(hidden_size, 6 * hidden_size),
        )
        # adaLN-Zero 灵魂初始化：零初始化后残差门控 gate=0，深层网络初始为恒等映射！
        nn.init.zeros_(self.adaLN_modulation[1].weight)
        nn.init.zeros_(self.adaLN_modulation[1].bias)

    def forward(self, x: torch.Tensor, c: torch.Tensor) -> torch.Tensor:
        shift_msa, scale_msa, gate_msa, shift_mlp, scale_mlp, gate_mlp = (
            self.adaLN_modulation(c).chunk(6, dim=-1)
        )
        h = self.norm1(x) * (1 + scale_msa.unsqueeze(1)) + shift_msa.unsqueeze(1)
        attn_out, _ = self.attn(h, h, h, need_weights=False)
        x = x + gate_msa.unsqueeze(1) * attn_out

        h2 = self.norm2(x) * (1 + scale_mlp.unsqueeze(1)) + shift_mlp.unsqueeze(1)
        x = x + gate_mlp.unsqueeze(1) * self.mlp(h2)
        return x

def flow_matching_loss(dit_model, x_1: torch.Tensor, cond: torch.Tensor) -> torch.Tensor:
    """Rectified Flow 训练步：极简 5 行代码实现直线速度场匹配"""
    B = x_1.shape[0]
    x_0 = torch.randn_like(x_1)                         # 纯高斯噪声起点
    t = torch.rand(B, device=x_1.device)                # 均匀采样 t in [0, 1] (生产常用 logit-normal)
    t_view = t.view(B, *([1] * (x_1.ndim - 1)))
    x_t = (1.0 - t_view) * x_0 + t_view * x_1           # 直线插值中间态
    v_target = x_1 - x_0                                # 真实恒定速度场
    v_pred = dit_model(x_t, t, cond)
    return torch.mean((v_pred - v_target) ** 2)

@torch.no_grad()
def euler_ode_sample(dit_model, shape, cond, steps: int = 20, device="cuda"):
    """推理采样：沿预测速度场走 steps 步 Euler ODE 从噪声直达图像/视频潜变量"""
    x = torch.randn(shape, device=device)
    dt = 1.0 / steps
    for step in range(steps):
        t = torch.full((shape[0],), step * dt, device=device)
        v = dit_model(x, t, cond)
        x = x + v * dt
    return x  # 送入 VAE Decoder 还原为高清图像/视频`
            }
          ]
        },
        {
          id: 'sec-25-3',
          heading: '三、推理模型与测试时计算扩展 (Test-Time Compute Scaling)：RLVR、GRPO 与验证范式',
          blocks: [
            {
              type: 'text',
              content: '随着互联网高质量公开文本逐渐被预训练吃干榨净，AI 领域的 Scaling Law 在 2024–2026 年开辟了一条全新且更具爆发力的维度——**后训练强化学习扩展（Post-training RL Scaling）与测试时计算扩展（Test-Time Compute Scaling）**（代表作：OpenAI o1/o3、DeepSeek-R1、Gemini Thinking、Claude Extended Thinking）。\n\n过去，无论面对「1+1 等于几」还是「证明一道 IMO 几何题」，标准 Transformer 对每个输出 Token 花费的浮点计算量是固定死板的。而 **Reasoning Models（推理模型）** 学会了根据问题难度，在推理时**动态分配数百到数万个内部思考 Token（`<think>...</think>`）**——实质上是**主动用推理延迟换取博士级数学、复杂算法竞赛、系统级代码排障与科学推演的极高可靠性**！'
            },
            {
              type: 'text',
              content: '驱动这一范式大爆发的两大核心训练引擎是 **RLVR** 与 **GRPO**：\n\n1. **RLVR（Reinforcement Learning with Verifiable Rewards，可验证奖励强化学习）**：传统 RLHF 依赖人工标注训练一个神经奖励模型（RM），不仅极其昂贵，还极易被策略模型钻空子（Reward Hacking——写一堆看似礼貌严谨实则胡说八道的长文骗高分）。RLVR 彻底绕开主观打分，在数学、编程、逻辑、形式化证明（Lean 4）等**结果可客观验证**的领域，直接用确定性编译器、单元测试套件、符号数学求解器给出 0/1 精确奖励！只要验证器攻不破，模型就只能靠真正学会推理去拿分。\n2. **GRPO（Group Relative Policy Optimization，DeepSeek-R1 核心算法）**：经典 PPO 需要额外维护一个和策略模型同等规模（如 70B/671B）的 Critic（价值网络）来估计 Baseline，直接吃掉近一半训练显存。GRPO 大刀阔斧地**彻底砍掉了 Critic 网络**：对同一个 Prompt 采样一组 $G$ 个完整回答 $\\{o_1, o_2, \\dots, o_G\\}$，用确定性验证器算出各自奖励 $\\{r_1, \\dots, r_G\\}$，直接用组内标准化分数作为相对优势：\n\n$$A_i = \\frac{r_i - \\text{mean}(\\{r_1, \\dots, r_G\\})}{\\text{std}(\\{r_1, \\dots, r_G\\}) + \\varepsilon}$$\n\n令人震撼的涌现现象发生了（DeepSeek-R1-Zero）：**无需任何人类编写的长思维链 SFT 数据**，仅靠纯 RLVR + GRPO，模型就自发演化出了「分情况讨论、中途自我质疑（Aha Moment）、推翻错误假设并回溯验算」等高级认知策略，且思考长度随 RL 训练步数自然拉长、准确率持续攀升！'
            },
            {
              type: 'diagram',
              title: '图 25-3：Test-Time Compute 双轴扩展范式与 GRPO 可验证强化学习闭环',
              content: `【Test-Time Compute 两大扩展轴】
  1) 串行扩展 (Sequential Scaling — Long CoT):
     Prompt ──► <think> 拆解 → 尝试解法A → 验算失败! → 回溯改解法B → 验算通过 </think> ──► 最终答案
     优势：利用上下文窗口内自我纠错，单次生成即可解决深层多步依赖问题。

  2) 并行扩展 (Parallel Scaling — Best-of-N / PRM 树搜索):
     Prompt ──┬──► 候选轨迹 1 ──► Verifier / PRM 逐步骤打分 (0.92) ──┐
              ├──► 候选轨迹 2 ──► Verifier / PRM 逐步骤打分 (0.31) ──┼──► 投票 / 选最优输出
              └──► 候选轨迹 N ──► 沙箱代码单测通过 (1.00) ───────────┘

【GRPO (无 Critic) 训练闭环】
  Prompt q ──► 当前策略 π_θ 采样 G=8 条轨迹 {o_1..o_8}
                    │
                    ▼
          [ 确定性验证器 RLVR ] (pytest单测 / 数学求解器 / 格式校验) ──► 奖励 {r_1..r_8}
                    │
                    ▼
          组内归一化优势 A_i = (r_i - mean(r)) / (std(r) + ε)   (省去 50% Critic 显存！)
                    │
                    ▼
          Clipped Surrogate Loss + β·KL(π_θ || π_ref) ──► 反向传播更新 π_θ`
            },
            {
              type: 'table',
              title: '表 25-1：验证范式（ORM vs PRM vs Verifier）与推理模型工程路由取舍',
              headers: ['验证/推理机制', '工作原理', '核心优势', '局限与工程防坑指南'],
              rows: [
                ['ORM（结果奖励模型）', '仅在完整回答结束后，由神经打分器判断最终答案好坏', '标注成本较低，易于训练', '信用分配困难（中间步骤错但蒙对结果仍给高分），易被 Reward Hacking'],
                ['PRM（过程奖励模型）', '对思维链的**每一个中间推理步骤**独立打分，支持 Beam Search / MCTS 剪枝', '精准定位「哪一步开始推歪」，极适合并行树搜索加速', '步骤级人工/蒙特卡洛 Rollout 标注成本极高，泛化到开放域较难'],
                ['RLVR 确定性验证器', '代码跑单测、SQL 跑沙箱、数学比对等价符号、正则查格式', '100% 客观无幻觉、几乎免疫 Reward Hacking，驱动 RL 大规模扩展', '仅适用于有明确客观判据的域（开放创意写作仍需结合人类偏好/Rubric Judge）'],
                ['生产路由策略：快模型 vs 推理模型', '网关按任务复杂度分流（Fast Non-Reasoning vs Reasoning Model）', '避免「过度思考税（Overthinking）」——简单 FAQ 不花 10 秒空转思考', '务必给 Reasoning Model 设置 `max_completion_tokens` / `reasoning_effort` 预算硬上限！']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 核心实现：GRPO 组内相对优势与策略损失（DeepSeek-R1 精简可运行核）',
              content: `import torch

def grpo_loss_step(
    logp_new: torch.Tensor,   # 当前策略对组内 G 条轨迹的 log 概率之和, shape: [G]
    logp_old: torch.Tensor,   # 采样时旧策略 log 概率 (detach), shape: [G]
    logp_ref: torch.Tensor,   # 冻结参考模型 log 概率 (防策略崩溃), shape: [G]
    rewards: torch.Tensor,    # 确定性验证器给出的组内奖励 (如 0.0 / 1.0), shape: [G]
    clip_eps: float = 0.2,
    kl_beta: float = 0.04,
    eps: float = 1e-8,
) -> torch.Tensor:
    """
    DeepSeek-R1 GRPO 核心目标函数：
    无需 Critic/Value Network，直接利用组内 G 条采样的标准化奖励作为优势估计。
    """
    # 1. 组内相对优势归一化 (Group Relative Advantage)
    advantages = (rewards - rewards.mean()) / (rewards.std(unbiased=False) + eps)

    # 2. PPO 风格重要性采样比率与截断代理目标
    ratio = torch.exp(logp_new - logp_old.detach())
    surr1 = ratio * advantages
    surr2 = torch.clamp(ratio, 1.0 - clip_eps, 1.0 + clip_eps) * advantages
    policy_loss = -torch.min(surr1, surr2).mean()

    # 3. 无偏低方差 KL 散度估计 (Schulman k3 estimator: exp(log_r) - log_r - 1 >= 0)
    log_ratio_ref = logp_ref.detach() - logp_new
    kl_penalty = (torch.exp(log_ratio_ref) - log_ratio_ref - 1.0).mean()

    return policy_loss + kl_beta * kl_penalty

# 模拟一组 G=4 轨迹：其中 2 条通过单元测试得 1.0，2 条失败得 0.0
r = torch.tensor([1.0, 0.0, 1.0, 0.0])
adv = (r - r.mean()) / (r.std(unbiased=False) + 1e-8)
print("GRPO 组内优势:", adv.tolist())  # [+1.0, -1.0, +1.0, -1.0] -> 精准奖优罚劣！`
            }
          ]
        },
        {
          id: 'sec-25-4',
          heading: '四、世界模型、具身智能与 2027+ 前沿演进：工程师自主追踪与复现论文的终极 Checklist',
          blocks: [
            {
              type: 'text',
              content: '把视线投向 2026–2027 年及更远的地平线，AI 正在从「屏幕里的符号智能」大步迈向「理解并改造物理现实的实体智能」，两大最值得持续关注的前沿引擎是：\n\n1. **World Models（世界模型，如 Google DeepMind Genie、NVIDIA Cosmos、Yann LeCun JEPA）**：标准视频扩散模型只是「顺着像素相关性续写画面」，而真正的世界模型学习的是**动作条件下的物理动力学 $P(s_{t+1} \\mid s_{\\le t}, a_t)$**——当你给出「向前推杯子」或「左转方向盘 15 度」的控制信号时，能准确模拟重力、碰撞、遮挡与因果演化。尤其值得关注 **JEPA（Joint Embedding Predictive Architecture，联合嵌入预测架构）**：它不在像素空间浪费算力去预测每一片树叶的随机抖动，而是在高度抽象的潜表征空间预测未来状态，大幅提升长程物理规划的样本效率。\n2. **Embodied AI 与 VLA（Vision-Language-Action，视觉-语言-动作模型，如 RT-2、OpenVLA、Physical Intelligence $\\pi_0$）**：将多模态 VLM 接入真实机器人身体！把机械臂末端 7 自由度连续控制轨迹（位置 $\\Delta x, \\Delta y, \\Delta z$、姿态角、夹爪开合）离散化为 Action Tokens 或用 **Flow Matching Action Expert** 以 50Hz 频率实时输出平滑动作块，让机器人真正听懂「把桌子上那半杯冷掉的咖啡倒进水槽再放回杯垫」这类从未见过的开放长尾任务。'
            },
            {
              type: 'table',
              title: '表 25-2：2026–2027+ 值得长期追踪的五大底层技术演进雷达',
              headers: ['前沿方向', '核心代表思路', '试图攻克的物理/算法天花板', '工程落地成熟度预判'],
              rows: [
                ['混合线性/状态空间注意力', 'Mamba-2 / Gated DeltaNet + 局部/稀疏全注意力混合架构', '攻克 1M~10M 超长上下文下 KV Cache 线性爆炸与 $O(N^2)$ 算力瓶颈', '已在前沿长文本/端侧模型大规模商用'],
                ['测试时训练与持续记忆 (TTT / Memory)', '推理过程中实时更新快权重 (Fast Weights) 或参数化记忆层', '突破静态上下文窗口限制，让 Agent 在跨周/跨月协作中真正持续学习', '研究热点，正从实验走向长程 Agent 架构'],
                ['软硬件极致协同 (FP4 / 定制 ASIC)', 'Blackwell NVFP4、超大规模 NVLink 域与 PD 分离通信库', '进一步把每百万 Token 成本打穿 $0.05，让百万步推理 Agent 普及', '基础设施核心红利期，直接重塑推理架构'],
                ['自主演化代码与科研 Agent', 'RLVR 闭环 + 沙箱验证 + 长期多 Agent 协同研发', '将软件工程从单文件补全升级为端到端仓库级重构、压测与自动修 Bug', '2026+ 商业价值最快爆发的主战场'],
                ['世界模型 + VLA 具身智能', '3D 仿真合成数据 + Flow Matching 动作头 + Sim2Real', '打通感知-推理-物理操控闭环，赋能仓储物流、制造与家用机器人', '加速跨越工业特定场景商业化临界点']
              ]
            },
            {
              type: 'callout',
              variant: 'tip',
              title: '🧭 终极 Capstone Checklist：2027 年及以后如何独立洞察真范式转移并自主复现前沿论文？',
              content: '课程总有终点，模型每 3 个月就会刷新榜单，但**首席 AI 工程师的第一性原理与复现能力永不过时**。每当 2027/2028 年社交网络被某篇「颠覆性新论文」刷屏时，请严格执行以下 4 步自主研判清单：\n\n**Step 1 — 「三问滤噪法」秒辨真范式 vs 营销刷榜**\n- ① 它改变了 **Scaling Law 斜率**（如 DiT、MoE、Test-Time RL），还是只在某个静态小榜单上调参涨了 0.8%？\n- ② 它击穿了某个 **硬件 Roofline 瓶颈**（如 FlashAttention、PagedAttention、FP8、GQA/MLA），大幅降低了 HBM 搬运或 KV 显存？\n- ③ 它解锁了新的**可扩展监督信号**（如 RLVR 确定性验证器、数据合成飞轮）？\n> 如果三个问题全是「否」，扫一眼摘要即可，把宝贵时间留给真突破！\n\n**Step 2 — 论文「四遍解剖法」（2 小时吃透核心）**\n- 第 1 遍（15 分钟）：只看 Abstract、架构主图（Figure 1）与核心消融实验表（Ablation Table），写下一句话核心贡献；\n- 第 2 遍（30 分钟）：盯死核心公式的 **Tensor Shape 维度变化**——只要把输入/权重/输出每个维度的形状推演清楚，90% 的数学神秘感立刻烟消云散；\n- 第 3 遍（30 分钟）：专挑 **Limitations、Failure Cases 与 Compute Budget** 章节读，看清它掩盖了什么前提条件（如用了多少算力、推理延迟涨了多少）；\n- 第 4 遍（45 分钟）：在 alphaXiv 看一线研究者的尖锐质疑，并与自己已掌握的经典基线（Transformer / LoRA / vLLM / GRPO）做逐行 Diff。\n\n**Step 3 — 48 小时 Minimal Repro 最小复现闭环**\n- 绝不要试图一上来就复现 70B 大模型！用 **100~200 行纯净 PyTorch** 在单张消费级 GPU/Colab 上搭出 Toy 最小验证环境；\n- 按顺序通过 3 个断言：**① Forward/Backward 形状与梯度流无 NaN → ② 极小数据集过拟合验证（Loss 能否砸到 0）→ ③ 与 Baseline 跑 1 组同算力控制变量消融实验**，亲眼验证论文核心主张是否真实生效！\n\n**Step 4 — 回归三大永恒不变量**\n- 无论 2027 年出现什么新名词，所有 AI 系统终究逃不出你在 Phase 1~7 已经彻底掌握的三条底层铁律：**信息流动与表征结构（Architecture）、监督信号与优化目标（Data & Objective）、硅片算力与显存带宽物理边界（Hardware Roofline）**。手握这三把标尺，你永远站在技术浪潮之巅！'
            },
            {
              type: 'qa',
              items: [
                {
                  q: '面对企业里的实际文档（如含密集折线图、多栏表格的 PDF 财报），直接丢给 VLM 看图好，还是先 OCR 转 Markdown 再丢给纯文本 LLM 好？',
                  a: '取决于版面复杂度与成本预算的混合路由！对于纯文字 PDF，文本提取 + Markdown 解析不仅省 90% Token（1 页纯文字 ~500 Token vs 1 页高清截图 ~2,000 Visual Token），且检索极易精确匹配；但对于**合并单元格复杂财务表、带颜色图例的柱状/折线图、CAD 图纸、印章手写批注**，传统 OCR 会彻底丢失二维空间关系。工业界最佳实践是：**先用轻量版面检测/PDF 解析器分流，纯文本页走文本管线，含复杂图表/扫描件的页面使用高分辨率动态切块 VLM（如 Qwen2.5-VL / Gemini / Claude）解析，必要时让模型写 Python 代码做精确数值验算**！'
                },
                {
                  q: '为什么说在开放式企业 Agent 里盲目全量切换到 Reasoning Model（思考模型）往往是一场灾难？',
                  a: '因为**成本、延迟与过度思考（Overthinking）的三重反噬**！一个简单工具调用（「查一下订单 12345 的物流状态」）用普通快速模型只需 150ms、消耗 40 个输出 Token；换用默认开启深度思考的 Reasoning Model，它可能会在 `<think>` 里反复纠结 800 个 Token，把延迟拖慢 20 倍、账单放大 15 倍，甚至把简单规则「想复杂」导致过度臆测。正确架构是**分层路由（Tiered Routing）**：用微调 8B 或快速模型处理 80% 常规意图与工具路由，仅在复杂规划、多源冲突审计、硬核代码/数学验算节点才触发 Reasoning Model，并严格限制思考 Token 预算！'
                },
                {
                  q: '作为完成全部 7 个阶段学习的 AI 工程师，接下来最应该打造的 1~2 个标杆级开源作品是什么？',
                  a: '建议瞄准企业最缺的「端到端工程闭环」而非调包 Demo：① **面向应用/Agent 方向**：做一个带混合检索 + Rerank + RAGAS 自动化评测 + MCP 协议工具沙箱 + 分层模型路由的企业级 Deep Research / 数据分析 Agent，并公开评测集分数与延迟成本报表；② **面向微调/推理系统方向**：用确定性验证器合成 5,000 条高质量垂直领域数据（如 Text-to-SQL 或代码修复），用 QLoRA/Unsloth 微调 8B 模型，合并后用 vLLM + FP8 + Prefix Caching 部署，给出**微调前后准确率、抗遗忘回归分、以及与闭源 API 的吞吐/百万 Token 成本硬核对比报告**——这份工程作品能直接穿透 95% 的面试筛选！'
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  exercises: [
    // ================= 6 CODE DRILLS (ai-ex-p7-01 .. ai-ex-p7-06) =================
    {
      id: 'ai-ex-p7-01',
      chapterId: 'finetuning-qlora-practice',
      type: 'code',
      difficulty: '中级',
      tags: ['LoRA', 'QLoRA', 'PEFT', '超参法则'],
      source: '《QLoRA 论文》+ PEFT 生产实战',
      question: '补全下方 `LoraConfig` 的缺失参数行，使其遵循工业界 LoRA 超参黄金法则：**自动覆盖模型中所有线性投影层**（包含 Attention 的 q/k/v/o 与 FFN 的 gate/up/down），避免只微调 q/v 导致的欠拟合。请写出完整的赋值行（PEFT 简写形式）。',
      code: `from peft import LoraConfig

lora_config = LoraConfig(
    r=32,
    lora_alpha=64,
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
    ___  # TODO: 配置覆盖全部线性层 (Attention + FFN)
)`,
      codeLang: 'python',
      placeholder: '例如: target_modules=...',
      acceptedAnswers: [
        'target_modules="all-linear"',
        "target_modules='all-linear'",
        'target_modules="all-linear",',
        "target_modules='all-linear',",
        '"all-linear"',
        "'all-linear'",
        'target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"]',
        "target_modules=['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj']"
      ],
      solutionCode: `from peft import LoraConfig

lora_config = LoraConfig(
    r=32,
    lora_alpha=64,
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
    target_modules="all-linear",  # 等价于显式列出 q/k/v/o + gate/up/down 全部线性层
)`,
      hint: 'PEFT 库提供了一个专门的字符串关键字，能自动匹配所有 Transformer 线性层而无需按模型架构手写层名列表。',
      explanation: 'QLoRA 原论文（Dettmers et al.）的核心消融结论指出：决定 LoRA 效果上限的最关键超参并非把 rank `r` 设得极大，而是将 Adapter 挂载到 **所有线性层**（Attention 与 FFN/MLP 全部线性层）。在 Hugging Face PEFT 中，直接传入 `target_modules="all-linear"` 即可跨 Llama/Qwen/Mistral 架构自动命中所有线性投影层（自动排除 `lm_head`）。'
    },
    {
      id: 'ai-ex-p7-02',
      chapterId: 'finetuning-qlora-practice',
      type: 'code',
      difficulty: '高级',
      tags: ['SFT', 'Loss Masking', 'PyTorch', 'CrossEntropy'],
      source: '《LLM Engineer\'s Handbook》Ch.6 + TRL 底层源码',
      question: '手写 Completion-Only Loss Masking：下方函数已将完整对话（System + User + Assistant）拼接成 `input_ids` 并克隆给 `labels`，已知前 `prompt_len` 个 Token 属于 System 与 User 提示词。请写出单行 Python 切片赋值语句，确保 PyTorch `nn.CrossEntropyLoss` 在计算损失时**完全忽略前 `prompt_len` 个 Prompt Token**。',
      code: `import torch

def build_completion_only_labels(input_ids: torch.Tensor, prompt_len: int) -> torch.Tensor:
    labels = input_ids.clone()
    ___  # TODO: 屏蔽 Prompt 部分，仅对 Assistant 回复段计算 Cross-Entropy Loss
    return labels`,
      codeLang: 'python',
      placeholder: '例如: labels[...] = ...',
      acceptedAnswers: [
        'labels[:prompt_len] = -100',
        'labels[0:prompt_len] = -100',
        'labels[..., :prompt_len] = -100',
        'labels[:prompt_len]=-100',
        'labels[0:prompt_len]=-100'
      ],
      solutionCode: `import torch

def build_completion_only_labels(input_ids: torch.Tensor, prompt_len: int) -> torch.Tensor:
    labels = input_ids.clone()
    labels[:prompt_len] = -100  # PyTorch CrossEntropyLoss 默认 ignore_index=-100
    return labels`,
      hint: '回想 PyTorch `nn.CrossEntropyLoss` 的默认 `ignore_index` 魔术常量是多少？利用张量前缀切片将其全部覆写。',
      explanation: 'PyTorch 的 `F.cross_entropy` / `nn.CrossEntropyLoss` 默认参数为 `ignore_index=-100`。执行 `labels[:prompt_len] = -100` 后，System Prompt 和 User Input 段的预测误差完全不计入总 Loss，也不产生反向梯度，从而防止模型浪费容量背诵长 Prompt 或学坏用户提问语气，把全部梯度集中在 Assistant 高质量回复与 `<eos>` 停止符上。'
    },
    {
      id: 'ai-ex-p7-03',
      chapterId: 'inference-vllm-quantization',
      type: 'code',
      difficulty: '高级',
      tags: ['KV Cache', 'GQA', '显存精算', 'Roofline'],
      source: '《AI Engineering (2025)》Ch.9 + 生产容量规划',
      question: '补全下方单 Token KV Cache 字节数精算函数的 `return` 表达式（考虑现代大模型普遍采用的 GQA 分组查询注意力，注意包含 Key 和 Value 两个缓存张量）。请写出 `return` 后面的表达式（可包含或不含 `return` 关键字）。',
      code: `def kv_bytes_per_token(
    num_layers: int,
    num_kv_heads: int,
    head_dim: int,
    dtype_bytes: int,  # BF16=2, FP8=1
) -> int:
    """返回 GQA 架构单个 Token 占用的 KV Cache 总字节数"""
    return ___`,
      codeLang: 'python',
      placeholder: '例如: 2 * num_layers * ...',
      acceptedAnswers: [
        '2 * num_layers * num_kv_heads * head_dim * dtype_bytes',
        'return 2 * num_layers * num_kv_heads * head_dim * dtype_bytes',
        '2*num_layers*num_kv_heads*head_dim*dtype_bytes',
        'num_layers * num_kv_heads * head_dim * dtype_bytes * 2',
        '2 * num_layers * head_dim * num_kv_heads * dtype_bytes'
      ],
      solutionCode: `def kv_bytes_per_token(
    num_layers: int,
    num_kv_heads: int,
    head_dim: int,
    dtype_bytes: int,
) -> int:
    return 2 * num_layers * num_kv_heads * head_dim * dtype_bytes

# 顺带验证 H100 BF16 Roofline 拐点:
# ridge_point = 989e12 / 3.35e12  # ≈ 295.2 FLOPs/Byte
# Llama-3.1-70B (80层, 8 KV heads, 128 dim, FP8=1B):
# kv_bytes_per_token(80, 8, 128, 1) == 163_840 bytes (160 KB/token)`,
      hint: '每一层都要同时缓存 K 和 V 两个矩阵（系数 2），每个头维度为 `head_dim`，共有 `num_kv_heads` 个 KV 头，再乘以单个元素的字节数。',
      explanation: '公式 `2 * num_layers * num_kv_heads * head_dim * dtype_bytes` 是所有 LLM 推理集群显存容量规划的基石。务必注意使用的是 `num_kv_heads`（GQA 下远小于 `num_attention_heads`，如 Llama-3-70B 为 8 而非 64），乘以 2 代表 K 和 V，乘以 `dtype_bytes`（FP8 KV Cache 为 1 字节，BF16 为 2 字节）。'
    },
    {
      id: 'ai-ex-p7-04',
      chapterId: 'inference-vllm-quantization',
      type: 'code',
      difficulty: '高级',
      tags: ['vLLM', 'Prefix Caching', 'Chunked Prefill', '部署实战'],
      source: 'vLLM 官方生产部署文档',
      question: '你在生产环境用 `vllm serve` 部署多轮 Agent 服务：所有请求共享 3,000 Token 的超长 System Prompt 与工具定义，且偶发 16K 长文档 RAG 输入导致流式 Decode 出现卡顿。请补全下方 `vllm serve` 启动脚本缺失的**两个核心调度优化 CLI 参数**（分别开启自动前缀缓存与分块预填充）。',
      code: `vllm serve Qwen/Qwen2.5-72B-Instruct-FP8 \\
  --tensor-parallel-size 2 \\
  --quantization fp8 \\
  --kv-cache-dtype fp8 \\
  --max-num-batched-tokens 4096 \\
  ___`,
      codeLang: 'bash',
      placeholder: '例如: --enable-... --enable-...',
      acceptedAnswers: [
        '--enable-prefix-caching --enable-chunked-prefill',
        '--enable-chunked-prefill --enable-prefix-caching',
        '--enable-prefix-caching --enable-chunked-prefill=true',
        '--enable-chunked-prefill=true --enable-prefix-caching'
      ],
      solutionCode: `vllm serve Qwen/Qwen2.5-72B-Instruct-FP8 \\
  --tensor-parallel-size 2 \\
  --quantization fp8 \\
  --kv-cache-dtype fp8 \\
  --max-num-batched-tokens 4096 \\
  --enable-prefix-caching --enable-chunked-prefill`,
      hint: '两个参数均以 `--enable-` 开头，分别对应 Automatic Prefix Caching 与 Chunked Prefill。',
      explanation: '`--enable-prefix-caching` 通过对 KV Cache Block 内容做链式哈希复用共享的 3,000 Token System Prompt 与历史对话前缀，直接免去重复 Prefill 计算、让 TTFT 暴降 5x~10x；`--enable-chunked-prefill` 配合 `--max-num-batched-tokens 4096` 将 16K 长 Prompt 切块与正在进行的 Decode Token 混排执行，根治长请求阻塞导致的流式 ITL 卡顿。'
    },
    {
      id: 'ai-ex-p7-05',
      chapterId: 'inference-vllm-quantization',
      type: 'code',
      difficulty: '专家',
      tags: ['Speculative Decoding', '性能建模', '推理加速'],
      source: '《Fast Inference from Transformers via Speculative Decoding》',
      question: '补全下方投机解码（Speculative Decoding）理论期望加速比函数的 `return` 表达式。已知每步草拟 `gamma` 个候选 Token，单 Token 接受率为 `alpha`（$0 < \\alpha < 1$），草稿模型单步耗时与目标模型单次前向耗时之比为 `c`。',
      code: `def speculative_speedup(alpha: float, gamma: int, c: float) -> float:
    """
    期望单轮接受 Token 数 E[tokens] = (1 - alpha^(gamma+1)) / (1 - alpha)
    单轮总相对耗时 = gamma * c + 1
    返回理论加速比 Speedup
    """
    return ___`,
      codeLang: 'python',
      placeholder: '例如: ((1 - alpha ** (gamma + 1)) / (1 - alpha)) / ...',
      acceptedAnswers: [
        '((1 - alpha ** (gamma + 1)) / (1 - alpha)) / (gamma * c + 1)',
        '((1 - alpha**(gamma + 1)) / (1 - alpha)) / (gamma * c + 1)',
        '(1 - alpha ** (gamma + 1)) / ((1 - alpha) * (gamma * c + 1))',
        '(1 - alpha**(gamma + 1)) / ((1 - alpha) * (gamma * c + 1))',
        '((1 - alpha ** (gamma + 1)) / (1 - alpha)) / (1 + gamma * c)',
        'return ((1 - alpha ** (gamma + 1)) / (1 - alpha)) / (gamma * c + 1)',
        'return (1 - alpha ** (gamma + 1)) / ((1 - alpha) * (gamma * c + 1))'
      ],
      solutionCode: `def speculative_speedup(alpha: float, gamma: int, c: float) -> float:
    expected_tokens = (1 - alpha ** (gamma + 1)) / (1 - alpha)
    relative_time = gamma * c + 1
    return expected_tokens / relative_time

# 验证示例: alpha=0.8, gamma=5, c=0.05 -> 期望产出 3.689 tokens / 1.25 = 2.95x 无损加速`,
      hint: '将分子（几何级数求和得到的期望产出 Token 数 `(1 - alpha ** (gamma + 1)) / (1 - alpha)`）除以分母（`gamma` 次草拟耗时 `gamma * c` 加 1 次目标模型并行验证耗时 `1`）。',
      explanation: '由于草稿模型每轮自回归生成 $\\gamma$ 个 Token 耗时 $\\gamma c$，而目标大模型一次性并行验证全部 $\\gamma + 1$ 个位置仅耗时 $1$，总时间代价为 $\\gamma c + 1$。在独立接受率 $\\alpha$ 假设下，每轮产出 Token 数服从截断几何分布，期望为 $\\sum_{k=0}^{\\gamma} \\alpha^k = \\frac{1 - \\alpha^{\\gamma+1}}{1 - \\alpha}$，二者相除即为无损加速比。由此也可见：提高 $\\alpha$（领域对齐的 EAGLE/Draft 模型）与压低 $c$（轻量草稿头）是提升加速比的两大杠杆！'
    },
    {
      id: 'ai-ex-p7-06',
      chapterId: 'multimodal-reasoning-frontier',
      type: 'code',
      difficulty: '专家',
      tags: ['GRPO', 'RLVR', 'Reasoning Models', 'PyTorch'],
      source: '《DeepSeek-R1 Technical Report》',
      question: '补全下方 DeepSeek-R1 核心算法 **GRPO（Group Relative Policy Optimization）** 的关键一行：给定针对同一 Prompt 采样出的组内 $G$ 条轨迹的可验证奖励张量 `rewards`（shape `[G]`）以及防除零小量 `eps`，写出计算标准化组内相对优势 `advantages` 的表达式（无需 Critic 网络）。',
      code: `import torch

def compute_grpo_advantages(rewards: torch.Tensor, eps: float = 1e-8) -> torch.Tensor:
    """根据组内 G 个可验证奖励，计算零均值单位方差的相对优势"""
    advantages = ___
    return advantages`,
      codeLang: 'python',
      placeholder: '例如: (rewards - rewards.mean()) / ...',
      acceptedAnswers: [
        '(rewards - rewards.mean()) / (rewards.std() + eps)',
        '(rewards - rewards.mean()) / (rewards.std(unbiased=False) + eps)',
        '(rewards - torch.mean(rewards)) / (torch.std(rewards) + eps)',
        '(rewards - torch.mean(rewards)) / (torch.std(rewards, unbiased=False) + eps)',
        'advantages = (rewards - rewards.mean()) / (rewards.std() + eps)',
        'advantages = (rewards - rewards.mean()) / (rewards.std(unbiased=False) + eps)'
      ],
      solutionCode: `import torch

def compute_grpo_advantages(rewards: torch.Tensor, eps: float = 1e-8) -> torch.Tensor:
    advantages = (rewards - rewards.mean()) / (rewards.std(unbiased=False) + eps)
    return advantages`,
      hint: '就是最经典的 Z-score 组内标准化：减去组内均值 `rewards.mean()`，再除以组内标准差加上防除零 `eps`。',
      explanation: 'GRPO 的精髓在于用组内采样的相对均值替代庞大的神经网络 Critic（Value Function）：`advantages = (rewards - rewards.mean()) / (rewards.std() + eps)`。高于组平均分的优质推理轨迹获得正优势被强化，低于平均分的错误轨迹获得负优势被抑制；省去的 Critic 模型直接释放近 50% 的 RL 训练显存，让千亿参数模型大规模 RLVR 成为现实。'
    },

    // ================= 5 SCENARIO DRILLS (ai-ex-p7-07 .. ai-ex-p7-11) =================
    {
      id: 'ai-ex-p7-07',
      chapterId: 'finetuning-qlora-practice',
      type: 'scenario',
      difficulty: '中级',
      tags: ['RAG vs Fine-Tuning', '架构决策', '模型蒸馏'],
      source: '《AI Engineering (2025)》Ch.7 企业实战场景',
      question: '【架构选型】你负责一家跨境电商的智能理赔审核系统，目前存在两大核心诉求：① 必须实时依据每天动态更新的 2,000 份各国退换货与风控规则做判断并给出条款引用；② 需将当前每月账单高达 $40,000、平均延迟 2.4 秒的 GPT-4o 复杂 20 字段嵌套 JSON 判定输出，优化到 `< 300ms` 且月成本压到 $4,000 以内。以下哪些架构决策是正确的？（勾选全部关键项）',
      checklist: [
        { text: '用混合检索 RAG 负责实时注入每天变动的各国退换货与风控政策文档，确保知识秒级生效与条款可溯源', isKey: true },
        { text: '先用旗舰 Teacher 模型积累并经确定性 Schema + 业务规则验证器过滤的 15,000 条黄金判定样本，再通过 QLoRA 蒸馏微调 8B 模型（如 Qwen2.5-7B/Llama-3.1-8B）以固化 20 字段嵌套 JSON 格式并将延迟压至 300ms 内', isKey: true },
        { text: '将全部 2,000 份每日更新的各国退换货政策文档直接拼进微调训练集，每天凌晨重跑一次全量微调把最新政策背进权重', isKey: false },
        { text: '在微调样本中刻意包含检索出干扰条款和证据不足的场景（RAFT 思路），教会 8B 模型忠实依据 RAG 上下文裁决并在证据不足时转人工', isKey: true },
        { text: '直接把 20 字段 JSON 规范和 50 个 Few-Shot 塞进 12,000 Token 的 System Prompt 继续全量调用 GPT-4o，因为 Prompt 工程永远优于微调', isKey: false }
      ],
      hint: '牢记黄金分工：动态实时事实交给 RAG，严格格式/低延迟/成本蒸馏交给 Fine-Tuning，二者绝非互斥而是最佳拍档。',
      explanation: '这是一个教科书级的 **RAG + Fine-Tuning 协同场景**：① 每天变动的政策法规必须走 RAG（微调背动态知识既慢又容易幻觉串台）；② 月耗 $40K 且延迟 2.4s 的复杂固定 Schema 任务正是 Teacher→Student 8B 模型蒸馏的最佳 ROI 场景（成本可降 10x+、延迟降 6x+）；③ 结合 RAFT 数据工程还能让小模型具备极强的抗干扰和拒答忠实度。'
    },
    {
      id: 'ai-ex-p7-08',
      chapterId: 'finetuning-qlora-practice',
      type: 'scenario',
      difficulty: '高级',
      tags: ['Catastrophic Forgetting', 'SFT 排障', 'Loss Masking'],
      source: '一线大模型微调排障实战',
      question: '【微调排障】团队使用 6,000 条内部医疗问诊记录对 Llama-3.1-8B-Instruct 执行 LoRA 微调，训练配置为 `num_train_epochs=10`、`learning_rate=5e-4`，未对 Prompt 做 Loss Masking，也未混入通用数据。上线后发现：模型在医疗测试集上语气很像医生，但**严重过拟合复读、稍微换个问法就崩坏、原本完美的 JSON 工具调用和通用安全拒答能力彻底丧失（灾难性遗忘）**。请勾选所有正确的根因修复措施！',
      checklist: [
        { text: '将 Epoch 从 10 骤降至 1~3，配合独立验证集 Eval Loss 早停（Early Stopping）与通用回归集（如 IFEval/JSON 校验）同步监控', isKey: true },
        { text: '在医疗数据集中按 10%~20% 比例混入高质量通用指令与工具调用回放数据（General Replay Buffer），锚定原模型通用能力', isKey: true },
        { text: '开启 Completion-Only Loss Masking（将 System/User 段 labels 设为 -100），并下调学习率至 1e-4~2e-4 配 Cosine 衰减', isKey: true },
        { text: '将 LoRA Rank 从 32 提高到 512 并改成全量微调跑 15 个 Epoch，给模型更大容量去同时记住医疗和通用知识', isKey: false },
        { text: '把这 6,000 条医疗数据直接复制粘贴 5 遍凑成 30,000 条重新训练，从而消除小数据集过拟合', isKey: false }
      ],
      hint: '诊断灾难性遗忘的核心围绕三点：训练步数/学习率过度拉偏权重、缺乏通用能力回放锚点、以及对 Prompt 算 Loss 污染梯度。',
      explanation: '6,000 条数据跑 10 个 Epoch 加高达 `5e-4` 的学习率会严重覆盖预训练表征；复制数据 5 遍本质还是在过拟合同一批样本；改全量微调只会让灾难性遗忘更剧烈（LoRA 本身就比 Full FT 更抗遗忘）。正确三板斧是：① 控 Epoch (1~3) + 降学习率至 `1e-4~2e-4`；② 混入 10%~20% 通用高质量 Replay 数据；③ 启用 Completion-Only Loss Masking 提高梯度纯度。'
    },
    {
      id: 'ai-ex-p7-09',
      chapterId: 'inference-vllm-quantization',
      type: 'scenario',
      difficulty: '专家',
      tags: ['vLLM 故障排查', 'TTFT', 'ITL 抖动', 'Prefix Caching'],
      source: '高并发推理引擎 SRE 生产排障',
      question: '【线上故障诊断】你们的 vLLM 生产集群服务于代码辅助与长文档 RAG，所有请求都带有相同的 4,000 Token 行业规范 System Prompt。最近接入 24K 超长合同分析业务后，监控告警频发：① 每当一个 24K 长请求进入，全集群正在流式输出的所有普通用户瞬间卡顿 **700ms+（ITL 剧烈毛刺）**；② 即使反复发送相同的 4K 前缀和同一份合同追问，TTFT 依然高达 1.2 秒；③ 高峰期偶发 `num_preemptions_total` 上升。请勾选所有直击根因的架构级优化方案！',
      checklist: [
        { text: '开启 `--enable-chunked-prefill` 并调优 `--max-num-batched-tokens`（如 2048~4096），将 24K 长 Prefill 拆块并与 Decode 混排，彻底消除对流式用户的头阻卡顿', isKey: true },
        { text: '开启 `--enable-prefix-caching`（或采用 SGLang RadixAttention），在网关层配合会话/前缀哈希亲和性路由，让 4K 公共 System Prompt 与同文档多轮追问的 TTFT 暴降 5x~10x', isKey: true },
        { text: '开启 `--kv-cache-dtype fp8` 将 KV Cache 容量直接翻倍，缓解 24K 长上下文触发的 KV 显存耗尽与请求抢占（Preemption）雪崩', isKey: true },
        { text: '在超大流量演进阶段，进一步引入 Prefill-Decode 分离（PD Disaggregation）架构，把重算力的 24K 长 Prefill 与敏感延迟的 Decode 物理隔离', isKey: true },
        { text: '将推理引擎退回 Static Batching 并调大 `max_num_seqs=2048`，强迫所有请求攒满一整批再统一启动，从而消除抖动', isKey: false }
      ],
      hint: '拆解三个症状分别对应的根因：长 Prefill 阻塞 Decode → Chunked Prefill / PD 分离；重复前缀重算 → Prefix Caching；KV 打满抢占 → FP8 KV Cache。',
      explanation: '这道题串起了现代推理引擎四大核心调优武器：① 24K 长请求卡死全服流式输出是典型的 **Prefill-Decode Interference**，短期靠 `--enable-chunked-prefill` 切块混排，超大集群靠 **PD 分离**根治；② 相同 4K System Prompt 与同文档多轮追问重算，靠 **Automatic Prefix Caching + 前缀感知路由**一击解决；③ `num_preemptions_total` 说明 KV 显存见底，开启 **FP8 KV Cache** 容量立翻倍！Static Batching 只会让延迟灾难性恶化。'
    },
    {
      id: 'ai-ex-p7-10',
      chapterId: 'inference-vllm-quantization',
      type: 'scenario',
      difficulty: '专家',
      tags: ['集群容量规划', 'H100', 'FP8', '成本与并发'],
      source: '首席 MLSys 架构师系统设计面试题',
      question: '【H100 集群容量规划】业务需要自建部署 Llama-3.1-70B-Instruct 应对峰值 **200 QPS**（平均 Input 1,500 Tokens，平均 Output 300 Tokens -> 总输出吞吐高达 **60,000 output tokens/s**，同时总输入达 300,000 input tokens/s），SLO 要求 P99 TTFT < 500ms、TPOT < 35ms。以下关于 H100 (80GB SXM5) 集群选型与规划的判断中，哪些是严谨且正确的？',
      checklist: [
        { text: '首选 H100 原生 W8A8 **FP8 权重量化 + FP8 KV Cache**（而非 W4A16 AWQ），在 200 QPS 高并发 Compute/Memory 混合重压下同时吃满 1,979 TFLOPS FP8 算力与翻倍的 KV 容量', isKey: true },
        { text: '单实例采用 **单机 NVLink 内 TP=2 或 TP=4**（如 TP=2 占 2×H100 共 160GB，70GB 放 FP8 权重、余下 ~65GB+ 放海量 FP8 KV Cache，且 HBM 聚合带宽达 6.7 TB/s 轻松守住 TPOT < 35ms），跨实例采用 Data Parallelism (DP) 水平扩展', isKey: true },
        { text: '绝不能把 70B 模型做跨节点（跨机以太网）TP=16 切分，因为每层两次 AllReduce 跨机通信延迟会彻底摧毁 TPOT', isKey: true },
        { text: '按单实例（2×H100 FP8）满足 SLO 的实测 Goodput 约 2,500~3,000 output tok/s 估算，扛住 60,000 output tok/s 峰值至少需要 **20~24 个实例（40~48 张 H100，含安全冗余）**，且必须用真实长度分布压测 Goodput 而非按理论空载峰值拍脑袋', isKey: true },
        { text: '因为 70B FP8 权重仅 70GB 小于单张 H100 的 80GB 显存，所以每张 H100 单独跑一个 70B 实例（TP=1）是最优解，不仅省卡而且高并发下 KV Cache 绝对充裕', isKey: false }
      ],
      hint: '算一下单卡 80GB 塞进 70GB 权重后，扣除 CUDA Context 和激活值，还剩多少 GB 显存留给 KV Cache？单卡 3.35TB/s 带宽跑 70GB 权重哪怕空载延迟又是多少？',
      explanation: '这是一个极经典的陷阱排查！70B FP8 权重 70GB 强塞进单张 80GB H100（TP=1），扣除 `gpu_memory_utilization=0.9`（仅 72GB 可用）和激活开销后，**KV Cache 几乎为 0**，连几个并发都撑不住，且单卡搬运 70GB 权重光速下限就已达 `70 / 3.35 = 21ms` 加上计算与 KV 轻松击穿 35ms SLO！因此在单机 NVLink 内取 **TP=2（或 TP=4）** 既释放充裕的 KV 显存池又把聚合带宽翻倍，再以 DP 横向扩展 20~24 个实例（约 40~48 张 H100）并配合压测 Goodput 才是专家级架构方案。'
    },
    {
      id: 'ai-ex-p7-11',
      chapterId: 'multimodal-reasoning-frontier',
      type: 'scenario',
      difficulty: '专家',
      tags: ['VLM', 'Reasoning Models', '分层路由', '多模态架构'],
      source: '2026 企业多模态与推理系统架构设计',
      question: '【前沿系统架构】你正在设计一款面向投行的「上市财报深度审计 Agent」，需要处理含**密集小字合并单元格表格、多色折线图**的 80 页 PDF 财报，并在发现多张表之间勾稽关系异常（如现金流与利润表矛盾）时执行多步交叉验算与合规定性。以下哪些系统架构设计是最优工程实践？',
      checklist: [
        { text: '采用版面感知分流管线：纯文本页走结构化文本抽取节省 Token，含复杂表格/折线图/扫描件的页面使用支持**动态高分辨率切块（AnyRes / M-RoPE）的现代 VLM**解析，绝不把高密表格压成 336×336 缩略图', isKey: true },
        { text: '实施**复杂度分层路由**：常规页面分类与字段提取走低延迟非思考模型（避免 Overthinking 浪费 10x 成本与延迟），仅在跨表勾稽审计与复杂异常归因环节路由到 Reasoning Model（并设思考 Token 预算上限）', isKey: true },
        { text: '将数值加减、同比环比与财务比率验算卸载给**确定性 Python 代码沙箱工具**执行，让 Reasoning Model 负责推理编排与代码生成，彻底杜绝纯文本心算误差', isKey: true },
        { text: '直接把全部 80 页 PDF 转成 4K 高清 PNG 图片一次性全塞进一个 Reasoning Model 的单次对话里，不设思考上限，让模型纯靠端到端心算输出审计结论', isKey: false },
        { text: '为了追求极致低延迟，把所有图片都经普通 OCR 抽成无格式纯文本并丢弃所有图表，全部交给未微调的 1B 模型完成财务勾稽审计', isKey: false }
      ],
      hint: '算算 80 页 4K 图片会消耗多少十万个 Visual Token！同时思考：财务计算靠 LLM 心算可靠还是靠 Python 沙箱可靠？',
      explanation: '80 页 4K 图片会产生超过 50 万 Visual Token，瞬间引爆延迟、账单并严重稀释注意力；普通 OCR 会毁掉折线图与复杂合并单元格。黄金架构是三层协同：**① 版面分流 + 动态高分 VLM 攻克复杂图表；② Fast Model vs Reasoning Model 复杂度分层路由消灭 Overthinking 税；③ 确定性 Python 沙箱托底所有数值勾稽验算**！'
    },

    // ================= 3 SINGLE CHOICE (ai-ex-p7-12 .. ai-ex-p7-14) =================
    {
      id: 'ai-ex-p7-12',
      chapterId: 'finetuning-qlora-practice',
      type: 'single',
      difficulty: '高级',
      tags: ['QLoRA', 'NF4', 'Double Quantization'],
      source: '《QLoRA: Efficient Finetuning of Quantized LLMs》',
      question: '关于 QLoRA 的核心技术 **NF4（4-bit NormalFloat）** 与 **Double Quantization（双重量化）**，以下表述最准确的是哪一项？',
      options: [
        'NF4 是均匀等距的 4-bit 整型量化；双重量化指的是把模型权重先量化到 INT8 再二次量化到 INT4',
        'NF4 利用预训练权重近似服从正态分布的特性，按正态分位数划分不等距量化桶以实现信息论最优压缩；双重量化则是对每个量化块的 FP32 缩放因子再做一次 FP8 量化，从而将每参数额外元数据开销从 0.5 bit 降至约 0.127 bit',
        'QLoRA 在前向和反向矩阵乘法中全程直接在 INT4 硬件指令上运算，完全不需要反量化回 BF16/FP16',
        'Double Quantization 的主要作用是把 AdamW 的一阶动量和二阶方差量化到 2-bit 并存入硬盘 SSD'
      ],
      answer: 1,
      hint: '区分「存的精度（NF4）」与「算的精度（BF16）」，并回想 Double Quantization 到底量化的是什么数据。',
      explanation: '答案是 B。① NF4 针对零均值正态分布的预训练权重构造分位数不等距刻度，在权重密集的 0 附近分配更高分辨率，显著优于均匀 INT4；② Double Quantization 量化的是**量化常数（FP32 absmax scale）**本身，把 64-block 的 0.5 bit/param 开销进一步压到 0.127 bit/param（70B 省 ~3.26 GB）；③ QLoRA 计算时实时反量化到 BF16 做矩阵乘（并非全程 INT4 运算）；④ 处理峰值 OOM 的是 Paged Optimizers（利用 CUDA Unified Memory 换出到 CPU RAM，而非量化到 2-bit 存 SSD）。'
    },
    {
      id: 'ai-ex-p7-13',
      chapterId: 'inference-vllm-quantization',
      type: 'single',
      difficulty: '高级',
      tags: ['Roofline Model', 'Memory-Bound', 'Batching'],
      source: '《AI Engineering (2025)》Ch.9 + 硬件 Roofline 原理',
      question: '根据 NVIDIA H100 的硬件 Roofline 模型（BF16 峰值算力 989 TFLOPS，HBM3 带宽 3.35 TB/s，拐点约 295 FLOPs/Byte），为什么 LLM 在 **Decode 阶段将并发 Batch 从 1 扩大到 64 时，系统总输出吞吐能提升数十倍，而单个请求的每 Token 延迟（TPOT）却几乎没有显著增加**？',
      options: [
        '因为 Decode 阶段是 Compute-Bound，GPU 发现 Batch 变大后自动超频提升了 64 倍主频',
        '因为 Batch=1 时 Decode 的算术强度仅约 1 FLOP/Byte，严重受限于 HBM 显存带宽（每吐 1 个 Token 都要把整套模型权重搬运一遍）；当 Batch 增至 64（仍低于 295 拐点）时，模型权重只需从 HBM 搬运一次即可同时服务 64 个请求，在带宽耗时几乎不变的情况下把原本闲置的 Tensor Core 算力利用了起来',
        '因为增大 Batch 会自动跳过 Self-Attention 层的 KV Cache 读取，从而将计算复杂度降为 O(1)',
        '因为 PyTorch 在 Batch=64 时会自动把 70B 模型剪枝成 1B 模型执行推理'
      ],
      answer: 1,
      hint: '回忆算术强度 AI = FLOPs / Bytes 与权重搬运复用（Weight Reuse）的概念。',
      explanation: '答案是 B。Decode 阶段是典型的 **Memory-Bandwidth-Bound**：Batch=1 时搬运 140GB 权重只算 1 个 Token，99.6% 的 Tensor Core 算力在干等显存数据到达。在总算术强度达到 H100 拐点（~295 FLOPs/Byte）之前，把 Batch 从 1 提升到 64 意味着**同样搬运 1 次 140GB 权重，一次性并行算完 64 个请求的矩阵乘**，总耗时（受制于权重搬运）几乎不变（仅多出少量 KV Cache 读取开销），但总吞吐暴增近 64 倍！'
    },
    {
      id: 'ai-ex-p7-14',
      chapterId: 'multimodal-reasoning-frontier',
      type: 'single',
      difficulty: '专家',
      tags: ['DiT', 'Flow Matching', 'Rectified Flow', 'Diffusion'],
      source: '《Scaling Diffusion Transformers》+ Stable Diffusion 3 / FLUX 论文',
      question: '现代图像与视频生成模型（如 SD3、FLUX、Sora、Wan）普遍采用 **DiT（Diffusion Transformer）+ Flow Matching（Rectified Flow）** 取代早期的 U-Net + DDPM，其最核心的架构与数学优势是什么？',
      options: [
        'DiT 彻底取消了 VAE 潜空间压缩，直接在原始 4K RGB 像素矩阵上跑注意力，从而大幅减少了显存消耗',
        'DiT 通过 Patchify（及 3D 时空块）+ adaLN-Zero 让视觉生成无缝复用 Transformer 的 Scaling Law 与分布式训练生态；同时 Rectified Flow 在噪声与数据之间构造直线插值速度场 `v = x_1 - x_0`，大幅拉直去噪轨迹，使简单 ODE 采样器仅需极少步数（如 10~28 步）即可高质量生成',
        'Flow Matching 是一种纯离散自回归语言模型损失，把图像像素当作 UTF-8 字符串逐字节预测',
        'DiT 的 adaLN-Zero 将所有注意力权重初始化为极大随机值，专门用来在推理时跳过全部前馈网络层'
      ],
      answer: 1,
      hint: '分别回想 DiT 在可扩展性/时空统一上的优势，以及 Rectified Flow 相比 DDPM 弯曲 SDE 轨迹的最大不同。',
      explanation: '答案是 B。DiT 依然运行在 VAE 潜空间中（否则 4K 像素序列长度会爆炸），其核心价值是用标准 Transformer + 零初始化残差门控 `adaLN-Zero` 统一图像与 3D 视频时空块并完美释放 Scaling Law；而 Flow Matching / Rectified Flow 用极简直线插值 `x_t = (1-t)x_0 + t x_1` 预测恒定速度场 `x_1 - x_0`，消除传统 DDPM 轨迹弯曲痛点，用 10~28 步 ODE 求解即可超越传统 100+ 步效果。'
    },

    // ================= 2 MULTI CHOICE (ai-ex-p7-15 .. ai-ex-p7-16) =================
    {
      id: 'ai-ex-p7-15',
      chapterId: 'inference-vllm-quantization',
      type: 'multi',
      difficulty: '专家',
      tags: ['Speculative Decoding', 'FP8', 'AWQ', '推理优化'],
      source: 'vLLM / SGLang 推理优化体系',
      question: '【多选】关于 **投机解码（Speculative Decoding）** 与 **推理量化（FP8 vs AWQ INT4）** 的底层原理，以下哪些说法是正确的？',
      options: [
        '投机解码结合修正拒绝采样（Modified Rejection Sampling）在数学上严格保证最终生成的 Token 概率分布与原 Target 大模型完全一致（零质量损失）',
        '投机解码在极高并发（如 Batch=256 已进入 Compute-Bound 区域）时，往往会因为缺乏闲置算力来免费验证多余草稿而导致收益大幅衰减甚至负优化',
        'AWQ（W4A16）通过分析激活值幅度识别并保护约 1% 的关键权重通道，在低中并发 Decode（Memory-Bound）下比 BF16 提速显著，但在 H100 高并发 Compute-Bound 场景下可能不如原生 W8A8 FP8 吞吐高',
        '为了保证 100% 提速，投机解码要求 Draft 模型必须使用和 Target 模型完全不同的词表（Tokenizer），并且参数量越大越好'
      ],
      answer: [0, 1, 2],
      hint: '逐一对照 Roofline 瓶颈、拒绝采样的数学保证以及 Draft 模型的基本前提条件（词表兼容性与极低耗时比 c）。',
      explanation: '正确选项为 **A、B、C**。① Modified Rejection Sampling 严格证明边缘分布恒等于 Target 模型分布（A 正确）；② 投机解码吃的是 Memory-Bound 下的「免费闲置算力」，高 Batch 进入 Compute-Bound 后并行验证 $\\gamma+1$ 个 Token 不再免费，甚至变慢（B 正确）；③ AWQ 是 W4A16（计算仍走 FP16 Tensor Core），高并发时撞上 FP16 算力墙，而 H100 原生 W8A8 FP8 算力翻倍（C 正确）；④ D 错误，标准投机解码要求 Draft 与 Target **共享同一词表**，且 Draft 模型必须极轻极快（$c \\ll 1$）。'
    },
    {
      id: 'ai-ex-p7-16',
      chapterId: 'multimodal-reasoning-frontier',
      type: 'multi',
      difficulty: '专家',
      tags: ['Test-Time Compute', 'RLVR', 'GRPO', 'Reasoning Models'],
      source: '《DeepSeek-R1》+ Test-Time Compute Scaling 前沿',
      question: '【多选】关于 **推理模型（Test-Time Compute Scaling）**、**RLVR** 与 **GRPO** 的核心机制，以下哪些说法是正确的？',
      options: [
        'RLVR 用代码单元测试、数学符号求解器、编译器等确定性验证器替代易被钻空子的主观神经奖励模型，能大规模防止 Reward Hacking 并稳定扩展后训练 RL',
        'GRPO 通过对同一 Prompt 采样一组 G 条回答并计算组内归一化相对优势，彻底省去了与策略模型同规模的 Critic（Value）网络，节省了近一半 RL 训练显存',
        '在测试时计算扩展中，除了让模型生成更长的串行思维链（Long CoT 自我纠错），还可以并行采样多条轨迹配合验证器或 PRM 进行 Best-of-N / 树搜索来换取更高可靠性',
        '既然推理模型能力更强，在生产系统中应当把所有简单客服分类、实体抽取和单步工具路由全部强制切换为无限思考长度的 Reasoning Model，绝不需要分层路由'
      ],
      answer: [0, 1, 2],
      hint: '检查 RLVR 的优势、GRPO 砍掉的模块、Test-Time Compute 的串行/并行双轴，以及生产中的 Overthinking 陷阱。',
      explanation: '正确选项为 **A、B、C**。① RLVR 以确定性客观验证器打破 Reward Hacking 瓶颈（A 正确）；② GRPO 砍掉 Critic 网络用组内标准化奖励估计优势，极大节省显存（B 正确）；③ Test-Time Compute 包含串行（Long CoT）与并行（Best-of-N / Majority Voting / PRM 树搜索）两条正交扩展轴（C 正确）；④ D 是典型的工程反模式——对简单任务强开无限思考会引发严重的 Overthinking 延迟暴涨与成本浪费，必须采用复杂度分层路由 + 思考预算硬上限。'
    }
  ]
};
