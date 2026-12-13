// Phase 04: Transformer 与大语言模型 (LLM) 底层核心原理
export default {
  id: 'phase4',
  number: '04',
  icon: '🧠',
  level: '大模型内核',
  estimatedHours: 22,
  title: 'Transformer 与大语言模型 (LLM) 底层核心原理',
  subtitle: '对标 Stanford CS336 与 Raschka：吃透 BPE、RoPE、GQA/MLA、FlashAttention、MoE 与后训练 RLHF/DPO/GRPO',
  books: [
    { title: 'Build a Large Language Model (From Scratch)', author: 'Sebastian Raschka', chapters: 'Ch.2-Ch.7 完整 PyTorch 复现' },
    { title: 'Stanford CS336: Language Modeling from Scratch', author: 'Percy Liang & Tatsunori Hashimoto', chapters: 'Tokenization, Transformer, GPU Kernels, Scaling Laws, Alignment' },
    { title: 'RLHF Book & DeepSeek-R1 Technical Report', author: 'Nathan Lambert / DeepSeek-AI', chapters: 'PPO, DPO, GRPO & RLVR Reasoning' }
  ],
  chapters: [
    // ==================== Chapter 13 ====================
    {
      id: 'tokenization-rope-embedding',
      title: '13. Tokenization (BPE) 分词器与 RoPE 旋转位置编码',
      difficulty: '高级',
      readTime: '28 分钟',
      summary: '揭开 LLM 输入层的全部奥秘：从 Byte-Level BPE 合并机制、中文压缩率差异到 RoPE 旋转位置编码如何让点积天然捕获相对距离并外推至百万上下文。',
      tags: ['BPE分词', 'Tokenization', 'Embedding', 'RoPE', 'YaRN长上下文'],
      books: ['Stanford CS336 Lecture 1 (Tokenization)', '《Build a LLM From Scratch》Ch.2', 'RoFormer Paper (Su et al.)'],
      enterpriseContext: '为什么大模型算不对 "strawberry" 有几个 r？为什么同样一段中文调用模型 A 比模型 B 贵一倍？为什么把 Llama/Qwen 上下文从 8K 拉到 128K 要改 RoPE 的 base theta？答案全在本章。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、Byte-Level BPE：文本如何变成整数 Token 序列？',
          blocks: [
            {
              type: 'text',
              content: '大语言模型从来不直接"看见"汉字或字母，它看到的是一串整数 ID（例如 `[151644, 8948, 198]`）。如果按单个字符切分，序列太长导致 Attention $O(N^2)$ 算力爆炸；如果按完整单词切分，词表会膨胀到数百万且遇到新词/代码标识符立刻变成 `<UNK>`（未知词）。\n\n现代旗舰模型（GPT-4o `o200k_base`、Llama 3 `128K`、Qwen 2.5 `151K`、DeepSeek `128K`）几乎全部采用 **Byte-Level BPE（字节级字节对编码）**：\n1. 先将所有文本转为 UTF-8 字节流（基础词表永远是 `0..255` 共 256 个字节，因此**永不产生 `<UNK>`**，支持全球语言、代码与 Emoji！）；\n2. 使用正则表达式做**预切分（Pre-tokenization）**，防止把标点符号与单词错误粘合；\n3. 在海量训练语料上反复统计相邻 Token 对的最高频 Pair，将其合并为一个新 Token 加入词表，直至达到目标词表大小 `V`（通常 64K~200K）。'
            },
            {
              type: 'code',
              lang: 'python',
              title: '精简 Byte-Level BPE 编码核心逻辑（遵循训练期合并优先级）',
              content: `from collections import Counter

def bpe_encode(text: str, merges: dict[tuple[int, int], int]) -> list[int]:
    """merges 映射 (id1, id2) -> new_id，且 new_id 越小代表训练期越早合并（优先级越高）"""
    ids = list(text.encode("utf-8"))
    while len(ids) >= 2:
        pairs = Counter(zip(ids, ids[1:]))
        # 关键：推理时必须选 merges 中 rank 最靠前（new_id 最小）的相邻对，而非当前文本最高频对！
        best_pair = min(pairs, key=lambda p: merges.get(p, float("inf")))
        if best_pair not in merges:
            break
        new_id = merges[best_pair]
        merged, i = [], 0
        while i < len(ids):
            if i + 1 < len(ids) and ids[i] == best_pair[0] and ids[i + 1] == best_pair[1]:
                merged.append(new_id)
                i += 2
            else:
                merged.append(ids[i])
                i += 1
        ids = merged
    return ids`
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🚀 词表大小与中文压缩率的成本真相',
              content: '早期以英文为主的词表（如 32K 词表的 Llama 2）中几乎没有常用中文词，一个汉字 UTF-8 占 3 字节会被拆成 **2~3 个 Token**；而 Qwen / DeepSeek / GPT-4o 将词表扩到 128K~200K 并纳入高频中文双字词与代码缩进（如 4 空格合并为 1 个 Token），使得同样一篇中文合同消耗的 Token 数直接减半——不仅 API 账单省一半，自回归解码生成速度也直接翻倍！代价则是 Embedding 矩阵与输出层 LM Head (`V × d_model`) 显存略微增大。'
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、Embedding 查表与位置编码演进：为什么 RoPE 一统天下？',
          blocks: [
            {
              type: 'text',
              content: 'Token ID 进入模型第一层是一个查表矩阵 `E ∈ R^{V × d_model}`（输入维度 `[B, T]` 查表变成 `[B, T, d_model]`）。但 Self-Attention 本身是**置换不变（Permutation Invariant）**的——如果不注入位置信息，「猫追老鼠」和「老鼠追猫」算出的注意力权重完全一样！\n\n苏剑林提出的 **RoPE（Rotary Positional Embedding，旋转位置编码）** 如今已被 Llama、Qwen、DeepSeek、Gemma、Mistral 全系列采纳，它的核心洞察极其优雅：\n不把位置向量"加"到词向量上，而是把 Query 和 Key 向量两两分组视为二维平面向量，按其所在位置 `m` 分别**顺时针旋转角度 `m · θ_i`**（不同维度通道具有不同旋转频率 `θ_i = base^(-2i/d)`，低维转得快捕获局部语法，高维转得慢捕获长程主题）。'
            },
            {
              type: 'diagram',
              title: '图 13-1：RoPE 如何通过绝对位置旋转，在点积中神奇地只剩下相对距离 (m - n)',
              content: `Query at pos m:  q_m' = R(m·θ) · q_m      (2D平面旋转角度 m·θ)
Key   at pos n:  k_n' = R(n·θ) · k_n      (2D平面旋转角度 n·θ)

计算 Attention 点积内积：
  (q_m')^T · (k_n') = (R(m·θ) q_m)^T · (R(n·θ) k_n)
                    = q_m^T · R(m·θ)^T · R(n·θ) · k_n
                    = q_m^T · R((n - m)·θ) · k_n   <-- 仅依赖相对位置差 (n - m)！

几何直觉：两根指针分别转了 m 度和 n 度，它们之间的夹角只取决于 (m - n)，与起点无关！`
            },
            {
              type: 'code',
              lang: 'python',
              title: '15 行 PyTorch 完整实现 RoPE 旋转位置编码（Llama / Qwen 标准写法）',
              content: `import torch

def precompute_rope_freqs(head_dim: int, max_seq_len: int, theta_base: float = 500000.0):
    # Llama 3 / Qwen 将 theta_base 从原始 10000 调大到 500000~1000000 以支持 128K 长上下文！
    inv_freq = 1.0 / (theta_base ** (torch.arange(0, head_dim, 2).float() / head_dim))
    positions = torch.arange(max_seq_len).float()
    freqs = torch.outer(positions, inv_freq)  # shape: (T, head_dim // 2)
    return torch.cos(freqs), torch.sin(freqs)

def apply_rope(x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor) -> torch.Tensor:
    # x shape: (B, n_heads, T, head_dim)
    x1, x2 = x[..., ::2], x[..., 1::2]        # 偶奇维配对为 2D 坐标 (x1, x2)
    cos = cos[:x.shape[2]][None, None, :, :]  # 广播到 (1, 1, T, head_dim//2)
    sin = sin[:x.shape[2]][None, None, :, :]
    out1 = x1 * cos - x2 * sin                # 2D 旋转矩阵公式！
    out2 = x1 * sin + x2 * cos
    return torch.stack((out1, out2), dim=-1).flatten(-2)`
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、从 4K 外推到 1M 长上下文：NTK-Aware 与 YaRN 原理',
          blocks: [
            {
              type: 'text',
              content: '如果模型在预训练时只见过 4K 长度，推理时强行喂入 64K 文本，RoPE 的旋转角度超出了训练分布导致注意力崩盘（Perplexity 暴增）。\n\n工业界通过**两步长上下文扩展**实现低成本外推：\n1. **调大 RoPE 基频 `theta_base`**（ABF / NTK-aware Scaling，例如 Llama 3 从 10,000 拉高到 500,000，Qwen 2.5 拉高到 1,000,000），降低高频维度旋转速度，避免位置分辨率过早混叠；\n2. **YaRN（Yet another RoPE extensioN）**：区分高频（局部语法不拉伸）与低频（全局相对位置插值），再配合仅几十亿 Token 的长文本继续预训练即可将上下文窗口稳稳推至 128K~1M！'
            },
            {
              type: 'table',
              title: '主流位置编码方案演进对比',
              headers: ['方案', '注入位置', '相对位置感知', '长上下文外推能力', '代表模型'],
              rows: [
                ['Sinusoidal 绝对位置', '加到输入 Embedding', '弱（间接近似）', '差', '原始 Transformer (2017)'],
                ['Learned 可学习位置', '加到输入 Embedding', '无', '无法超过训练最大长度', 'GPT-2, BERT'],
                ['ALiBi 线性偏置', '加到 Attention Logits', '强（固定衰减斜率）', '较好，但缺乏长程高频检索', 'BLOOM, MPT'],
                ['**RoPE + YaRN/ABF**', '旋转每层 Q 和 K', '**原生精确相对距离**', '**极强（现代工业统一标准）**', 'Llama 3, Qwen, DeepSeek, Gemma']
              ]
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、高频底层追问',
          blocks: [
            {
              type: 'qa',
              items: [
                {
                  q: '为什么 RoPE 只旋转 Query (Q) 和 Key (K)，而不旋转 Value (V)？',
                  a: '因为位置信息的核心作用是决定「哪个位置的词应该关注哪个位置的词」（即计算注意力权重 `Q·Kᵀ`），如果连 Value 也旋转，那么加权求和后得到的语义表示本身就会被位置角度扭曲变形，增加后续 FFN 层解码语义的负担。'
                },
                {
                  q: '为什么 LLM 对 "strawberry 中有几个 r" 或字符反转任务经常翻车？',
                  a: '因为 BPE 把 `"strawberry"` 切成了整个子词块（如 `["str", "aw", "berry"]`），模型从未在输入层按单个字符观察它，只能靠预训练语料中死记硬背的统计关联去猜拼写！同理，给数字强制拆分成单个数字 Token（如 DeepSeek/Llama 3 限制数字最多 1~3 位一个 Token）能显著提升大模型算术精度。'
                }
              ]
            }
          ]
        }
      ]
    },

    // ==================== Chapter 14 ====================
    {
      id: 'attention-gqa-flash',
      title: '14. Self-Attention、KV Cache、GQA/MLA 与 FlashAttention 原理',
      difficulty: '专家',
      readTime: '32 分钟',
      summary: '直击 Transformer 最核心的心脏：彻底推导 QKV 与 1/√d_k、手算 KV Cache 显存爆炸、看懂 MQA/GQA/DeepSeek MLA 压缩与 FlashAttention SRAM 分块 IO 魔法。',
      tags: ['Self-Attention', 'KV Cache', 'GQA', 'MLA', 'FlashAttention', 'Causal Mask'],
      books: ['Attention Is All You Need (2017)', 'FlashAttention-2 (Tri Dao)', 'DeepSeek-V2 Paper (MLA)'],
      enterpriseContext: '为什么部署 70B 模型时 128K 上下文能瞬间吃光整张 80GB H100？为什么不开 FlashAttention 训练 16K 长度直接 CUDA OOM？理解本章公式，你将拥有顶尖 AI 架构师的显存直觉。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、Scaled Dot-Product Attention 数学直觉与为什么除以 √d_k',
          blocks: [
            {
              type: 'text',
              content: 'Attention 的本质是一次**可微分的软字典查找**：每个 Token 发出一个查询向量 `Q`（我想找什么信息），与上下文中所有 Token 的键向量 `K`（我包含什么特征）做点积算出相关性得分，经 Softmax 归一化为概率权重后，对值向量 `V`（我实际携带的内容）加权求和：\n\n`Attention(Q, K, V) = Softmax( (Q · Kᵀ) / √d_k + Mask ) · V`\n\n**为什么必须除以 `√d_k`？** 假设 `Q` 和 `K` 的每个分量均值为 0、方差为 1 且独立，那么 `d_k` 维点积的方差就是 `d_k`（例如 `d_k=128` 时标准差高达 `11.3`！）。方差过大导致点积数值动辄 `+30` 或 `-30`，送入 **Softmax 后瞬间饱和成近似 One-Hot 分布 `[0.999999, 0, 0, ...]`，梯度几乎彻底消失为 0！** 除以 `√d_k` 恰好把点积方差重新拉回 `1`，保证梯度健康流动。'
            },
            {
              type: 'lab-link',
              labId: 'self-attention',
              title: '打开 AI 交互实验室：Transformer Self-Attention 权重演示器',
              desc: '点击任意 Query Token 实时观察注意力权重聚焦与 GPT 因果掩码 (Causal Mask) 如何屏蔽未来位置'
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、KV Cache 显存瓶颈与 MQA → GQA → DeepSeek MLA 演进',
          blocks: [
            {
              type: 'text',
              content: '在自回归生成第 `t` 个 Token 时，前 `t-1` 个历史 Token 的 `K` 和 `V` 向量是固定不变的（得益于 Causal Mask，过去不会依赖未来）。为了避免每生成一个新字都把整段历史重新算一遍（从 $O(T^3)$ 降为 $O(T^2)$），推理引擎会把每一层、每个历史 Token 算出的 `K` 和 `V` 缓存在显存里——这就是 **KV Cache**。\n\n**必背 KV Cache 单请求显存精算公式**：\n`KV_Bytes = 2 (K和V) × num_layers × num_kv_heads × head_dim × seq_len × bytes_per_element`\n\n以传统 MHA（32 头全存）的 70B 模型（80 层、64 头、head_dim=128、FP16=2B）为例：单个 32K 长上下文请求的 KV Cache 就高达 **`2 × 80 × 64 × 128 × 32768 × 2 ≈ 85.9 GB`**——一个人就能直接撑爆一张 H100 80GB！为了突破这一死穴，现代架构经历了三代演进：'
            },
            {
              type: 'table',
              title: 'MHA → MQA → GQA → MLA：KV Cache 显存压缩三代演进',
              headers: ['架构', 'Query 头数 vs KV 头数', 'KV Cache 压缩比', '质量与工程权衡', '代表模型'],
              rows: [
                ['**MHA** (多头注意力)', '`n_kv = n_q` (1:1)', '1× (基线，极大)', '表达力最强，但长文本高并发推理显存彻底不可承受', 'GPT-3, Llama 1/2 7B'],
                ['**MQA** (多查询注意力)', '`n_kv = 1` (全部 Q 共享 1 份 KV)', '最高压缩 `n_q` 倍 (如 64×)', '速度最快，但有时伴随训练不稳定与轻微质量折损', 'PaLM, Falcon, StarCoder'],
                ['**GQA** (分组查询注意力)', '每 `G` 个 Q 头共享 1 组 KV (如 8:1)', '**压缩 4× ~ 8×**', '质量几乎无损追平 MHA，显存/带宽大减，**2024-2026 主流标配**', 'Llama 3, Qwen 2.5, Gemma 2'],
                ['**MLA** (多头潜在注意力)', '将 KV 联合低秩压缩为极小潜向量 `c_KV` (如 512 维) 缓存，推理时通过矩阵吸收还原', '**压缩 15× ~ 30×**（比 GQA 还狠！）', '兼顾极小 KV Cache 与超越 MHA 的多头表达力，设计精巧', 'DeepSeek-V2 / V3 / R1']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 实现支持 KV Cache 的现代 Grouped-Query Attention (GQA)',
              content: `import torch, torch.nn as nn, torch.nn.functional as F

class GroupedQueryAttention(nn.Module):
    def __init__(self, d_model: int, n_heads: int, n_kv_heads: int):
        super().__init__()
        assert n_heads % n_kv_heads == 0
        self.n_heads, self.n_kv_heads = n_heads, n_kv_heads
        self.n_rep = n_heads // n_kv_heads
        self.head_dim = d_model // n_heads
        self.wq = nn.Linear(d_model, n_heads * self.head_dim, bias=False)
        self.wk = nn.Linear(d_model, n_kv_heads * self.head_dim, bias=False)
        self.wv = nn.Linear(d_model, n_kv_heads * self.head_dim, bias=False)
        self.wo = nn.Linear(n_heads * self.head_dim, d_model, bias=False)

    def forward(self, x: torch.Tensor, past_kv=None):
        B, T, _ = x.shape
        q = self.wq(x).view(B, T, self.n_heads, self.head_dim).transpose(1, 2)
        k = self.wk(x).view(B, T, self.n_kv_heads, self.head_dim).transpose(1, 2)
        v = self.wv(x).view(B, T, self.n_kv_heads, self.head_dim).transpose(1, 2)

        # 增量解码拼接历史 KV Cache（此时 T=1）
        if past_kv is not None:
            k = torch.cat([past_kv[0], k], dim=2)
            v = torch.cat([past_kv[1], v], dim=2)
        new_kv = (k, v)

        # 将 KV 头沿组维度 broadcast 复制对齐 Q 头数（或用 PyTorch 2.5 enable_gqa=True 免拷贝！）
        k_exp = k.repeat_interleave(self.n_rep, dim=1)
        v_exp = v.repeat_interleave(self.n_rep, dim=1)
        out = F.scaled_dot_product_attention(q, k_exp, v_exp, is_causal=(past_kv is None))
        return self.wo(out.transpose(1, 2).contiguous().view(B, T, -1)), new_kv`
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、FlashAttention：IO-Aware 分块计算如何打破 O(N²) 显存墙？',
          blocks: [
            {
              type: 'text',
              content: '很多人误以为 FlashAttention 是一种"近似算法"——**错！FlashAttention 在数学结果上 100% 精确等价于标准 Attention**，它的加速与省显存完全来自对 GPU 硬件存储层级的深刻洞察！\n\n一张 H100 的 **HBM 高带宽显存**有 80GB，带宽约 3.35 TB/s；而计算核心旁边的片上 **SRAM** 只有区区 ~50MB，带宽却高达 **~30 TB/s（快近 10 倍！）**。标准 PyTorch 写法 `P = softmax(Q @ K.T)` 会把巨大的 `N × N` 注意力矩阵反复写回慢速 HBM 再读出来做 Dropout 和乘 `V`，导致 **90% 的时间 GPU 算力都在干等 HBM 搬运数据**，且长序列下 `N × N` 矩阵直接炸显存！\n\n**FlashAttention 核心两板斧**：\n1. **Tiling（分块）**：把 `Q, K, V` 切成小块加载进高速片上 SRAM，全程在 SRAM 内融合完成 `Q·Kᵀ → Softmax → 乘 V`，**自始至终绝不把完整的 `N × N` 矩阵落盘写到 HBM**（显存从 $O(N^2)$ 暴降至 $O(N)$！）；\n2. **Online Softmax（在线流式归一化）**：逐块扫描 `K, V` 时动态维护当前行最大值 `m` 与指数和 `l` 并实时修正缩放因子，反向传播时则通过极轻量的重计算（Recomputation）省去保存 `N × N` 矩阵！'
            },
            {
              type: 'diagram',
              title: '图 14-1：标准 Attention (HBM 读写瓶颈) vs FlashAttention (SRAM 片上融合)',
              content: `[标准 Attention]  HBM 读写量 O(N²)，显存占用 O(N²)
  HBM(Q,K) --读--> SRAM算 S=QKᵀ --写回巨大的N×N矩阵--> HBM(S) --再读--> SRAM算Softmax --写回N×N--> HBM(P) --再读--> 乘V

[FlashAttention]  HBM 读写量 O(N²·d/M)，显存占用仅 O(N)，速度飙升 2~4×！
  HBM(分块 Q_i, K_j, V_j) ==一次读入==> GPU 片上高速 SRAM [融合计算 Q_i·K_jᵀ + Online Softmax + 累加 O_i] ==只写最终输出==> HBM(O_i)`
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、显存与算子深度追问',
          blocks: [
            {
              type: 'qa',
              items: [
                {
                  q: 'FlashAttention 虽然把显存复杂度从 O(N²) 降到了 O(N)，它的计算量 FLOPs 还是 O(N²) 吗？',
                  a: '是的！FlashAttention 并未改变标准 Attention 的总乘加计算量 $O(N^2 d)$（甚至因为反向传播重计算，理论 FLOPs 还略多一点）。但它把瓶颈从极慢的 HBM 显存搬运彻底转成了 GPU 最擅长的 Tensor Core 矩阵算力，所以端到端训练时间反而快了 2~4 倍，并且解锁了 64K~1M 的超长序列训练！'
                }
              ]
            }
          ]
        }
      ]
    },

    // ==================== Chapter 15 ====================
    {
      id: 'modern-llm-architecture',
      title: '15. 现代 LLM 架构全家桶：Pre-Norm、SwiGLU、MoE 与 Scaling Laws',
      difficulty: '高级',
      readTime: '28 分钟',
      summary: '一图看懂 GPT/Llama/Qwen/DeepSeek 现代架构演进、稀疏混合专家 MoE 如何实现超大知识容量与极低推理成本、Chinchilla 与推理期 Scaling Laws 及采样解码机制。',
      tags: ['Pre-RMSNorm', 'SwiGLU', 'MoE', 'Scaling Laws', 'Decoding Sampling'],
      books: ['Chinchilla Paper (Hoffmann et al.)', 'DeepSeek-V3 Technical Report', '《Build a LLM From Scratch》Ch.4-5'],
      enterpriseContext: '为什么 DeepSeek-V3 总参数高达 671B，API 价格却比许多 70B 稠密模型还便宜？为什么 8B 小模型喂 15T Token 远超 Chinchilla 理论配比？本章彻底讲清底层经济学。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、现代 Decoder-Only LLM 标准化 Block 解剖',
          blocks: [
            {
              type: 'text',
              content: '与 2017 年原始 Transformer 论文相比，2025–2026 年的工业界旗舰大模型（Llama 3/4、Qwen 2.5/3、DeepSeek-V3、Gemma）在宏观 Block 设计上已高度收敛于四大工程改进：\n- **Pre-RMSNorm 替代 Post-LayerNorm**：归一化放在子层输入前，保留干净无阻挡的残差直通路径，且 RMSNorm 去掉均值中心化省去 15~30% 归一化开销，训练百层大模型不再梯度爆炸；\n- **SwiGLU 门控 FFN 替代 ReLU FFN**：用三个无偏置线性矩阵 `W_out(SiLU(W_gate(x)) ⊙ W_val(x))`（隐藏维度通常取 `≈ 8/3 d_model` 对齐 256 倍数），显著降低困惑度；\n- **RoPE + GQA/MLA**：解决长上下文与 KV Cache 瓶颈；\n- **去除 Linear Bias**：现代主流权重矩阵普遍 `bias=False` 提升稳定性与算子融合效率。'
            },
            {
              type: 'diagram',
              title: '图 15-1：现代 LLM 单层 Transformer Block 数据流（Pre-RMSNorm + GQA + SwiGLU / MoE）',
              content: `输入 Hidden State x  [B, T, d_model]
   │
   ├──────────────────────────(干净残差直通连接)──────────────────────┐
   ▼                                                                 │
[RMSNorm] ──► [Q/K/V 线性投影 + RoPE 旋转 + GQA/MLA Attention] ──────► (+) ──► h
                                                                      │
   ┌──────────────────────────(干净残差直通连接)──────────────────────┘
   │
   ▼
[RMSNorm] ──► [Dense SwiGLU FFN]  或  [Sparse MoE Router + Top-K Experts + Shared Expert] ──► (+) ──► 输出 x_next`
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、稀疏混合专家 (MoE)：总参数与推理算力解耦的终极武器',
          blocks: [
            {
              type: 'text',
              content: '在稠密模型（Dense）中，每生成一个 Token 都必须激活全部 100% 权重——模型越大推理越贵。**Sparse Mixture-of-Experts (MoE)** 用多个并行的 FFN「专家网络」替换单一 FFN，并配一个轻量门控路由器（Router）：对于当前输入的每个 Token，Router 只选出相关性最高的 **Top-K 个专家**（例如 DeepSeek-V3 总共 256 个细粒度路由专家 + 1 个始终激活的共享专家 Shared Expert，每次仅激活 8 个，总参数 **671B** 但每个 Token 实际激活计算参数仅 **37B**！）。\n\n**MoE 最大工程难题：路由坍塌（Routing Collapse）**——训练早期路由器容易把 90% 的 Token 都塞给某 2 个热门专家导致其他专家荒废、GPU 通信严重负载不均。传统方案通过辅助负载均衡损失（Aux Loss）强行拉平，但会干扰主语言建模目标；DeepSeek-V3 提出的 **Auxiliary-Loss-Free Load Balancing** 通过动态微调各专家门控偏置项 `bias_i`（超载就微降偏置、空闲就微升偏置），在不污染梯度的前提下完美实现均衡！'
            },
            {
              type: 'callout',
              variant: 'warning',
              title: '⚠️ MoE 模型的显存陷阱（切勿与激活参数混淆！）',
              content: 'MoE 省的是**计算量 FLOPs 和推理延迟**，但**不省静态权重显存**！部署总参数 671B、激活 37B 的 MoE 模型时，你仍然必须把全部 671B 权重常驻加载到多卡集群显存（如 FP8 约需 ~671GB 权重显存，即至少单机 8×H200 或双机 16×H100），只是每个 Token 生成的速度媲美 37B 小模型！'
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、三大 Scaling Laws 与解码采样策略',
          blocks: [
            {
              type: 'text',
              content: '理解大模型的演化方向，必须掌握三个不同维度的 **Scaling Laws（缩放定律）**：\n1. **预训练 Compute-Optimal Scaling（Chinchilla 定律）**：在固定训练算力预算下，模型参数量 `N` 与训练数据量 `D` 应等比例放大，最优黄金比例约为 **`D ≈ 20 × N`**（例如 70B 模型需约 1.4T Tokens）；\n2. **推理成本驱动的 Over-Training 定律**：Chinchilla 只优化"训练花多少钱"，但工业界模型上线后会被调用数千亿次！因此 Llama 3 8B 故意"过度训练"了 **15T Tokens（远超 20×8B=160B 近百倍！）**——多花一次性训练电费，换取部署极便宜的 8B 模型拥有接近过去 70B 的智商！\n3. **Test-Time Compute Scaling（推理期缩放定律）**：在后训练通过强化学习让模型在回答难题前自主思考更多推理 Token（思考链 CoT / 验证回溯），以可调节的推理时间换取数学、代码与科研能力的断崖式跃升！'
            },
            {
              type: 'lab-link',
              labId: 'llm-sampling',
              title: '打开 AI 交互实验室：LLM 解码采样 (Temperature / Top-K / Top-P)',
              desc: '实时拖动 Temperature、Top-K、Top-P 滑块，观察 Softmax 概率分布、熵值变化与截断机制'
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、架构与采样深度追问',
          blocks: [
            {
              type: 'qa',
              items: [
                {
                  q: '如果把 Temperature 设为 0（Greedy Decoding），LLM 每次调用的输出一定 100% 确定完全一致吗？',
                  a: '在工业界线上 API 中**不一定完全 100% 一致**！主要原因有二：一是 GPU 浮点矩阵乘法在不同并发 Batch Size 下的非结合律舍入误差（`(a+b)+c != a+(b+c)`），当两个候选词 logit 极其接近时可能翻盘；二是 MoE 模型在动态批处理专家容量受限（Capacity Factor）时可能受同批次其他请求轻微影响。因此在金融/关键逻辑中，永远要用 Structured Output Schema + 确定性工具兜底。'
                }
              ]
            }
          ]
        }
      ]
    },

    // ==================== Chapter 16 ====================
    {
      id: 'llm-lifecycle-alignment',
      title: '16. LLM 完整训练生命周期：预训练、SFT 与对齐 (RLHF / DPO / GRPO)',
      difficulty: '专家',
      readTime: '30 分钟',
      summary: '完整打通大语言模型从「只会续写网页的基座」进化为「听懂指令且会深度反思推理的专家」的三阶段训练密码：Pre-training、SFT、PPO、DPO 与 DeepSeek-R1 GRPO/RLVR。',
      tags: ['Pre-training', 'SFT', 'RLHF', 'PPO', 'DPO', 'GRPO', 'RLVR'],
      books: ['RLHF Book (Nathan Lambert)', 'Direct Preference Optimization (Rafailov et al.)', 'DeepSeekMath & DeepSeek-R1 Technical Reports'],
      enterpriseContext: '为什么直接拿 Base 模型聊天它会胡乱接着你的问题往下续写？为什么 RLHF 必须加 KL 散度惩罚？为什么 2025-2026 的 GRPO/RLVR 能让开源模型涌现自我纠错的长思维链？',
      sections: [
        {
          id: 'sec-1',
          heading: '一、三阶段演进全景：知识注入 → 格式激活 → 偏好与推理对齐',
          blocks: [
            {
              type: 'diagram',
              title: '图 16-1：现代大语言模型完整生命周期（预训练 → SFT → RL 对齐）',
              content: `[阶段 1: Pre-training 预训练]  (占 95%+ 算力，数万亿 Tokens，Next-Token Prediction)
   海量网页/代码/书籍 --(清洗/MinHash去重/质量打分)--> Base Model (拥有世界知识，但只会续写文本)
                                                              │
[阶段 2: SFT 监督微调]         (数万~数十万条高质量对话/指令，仅对 Assistant 回复算 Loss！)
   精选多轮对话/工具调用/代码样例 -----------------------> Instruct Model (学会对话格式与遵循指令)
                                                              │
[阶段 3: Post-Training RL 对齐与推理激发]
   ├── 人类偏好对齐 (RLHF PPO / DPO)：学会诚实、有用、拒答有害请求、消除啰嗦奉承
   └── 可验证奖励强化学习 (RLVR / GRPO)：数学/代码/单测自动判对错 --> 涌现反思、回溯与长思维链！`
            },
            {
              type: 'callout',
              variant: 'book',
              title: '📚 黄金认知：预训练注入知识，后训练解锁能力与风格',
              content: 'Meta LIMA 论文与大量工业实验反复证实：模型绝大部分世界知识是在预训练阶段习得的；SFT 阶段即使只有几千到几万条极高信噪比、多样化的精选样本（远胜几百万条垃圾爬虫数据），就能彻底激活模型的对话与指令遵循能力。'
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、RLHF (PPO) 与 DPO：如何防止模型"钻空子" (Reward Hacking)？',
          blocks: [
            {
              type: 'text',
              content: 'SFT 只有"正样本"模仿，无法告诉模型「回答 A 比回答 B 更好，且回答 C 绝对不能说」。于是进入偏好对齐阶段：\n- **经典 RLHF (PPO)**：先收集人类成对偏好数据 `(prompt, chosen y_w, rejected y_l)` 训练一个**奖励模型（Reward Model）**，再用强化学习 PPO 算法优化策略模型 `π_θ` 最大化奖励分。但工程极复杂——显存里要同时塞进 **4 个模型**（Policy、Reference、Reward、Critic Value 模型）！\n- **为什么必须加 KL 散度惩罚 `−β · D_KL(π_θ || π_ref)`？** 如果只一味最大化 Reward Model 打分，模型很快会找到奖励模型的漏洞（**Reward Hacking**），例如输出一长串毫无意义但讨好打分器的套话或重复关键词！KL 散度像一根橡皮筋，拉住新模型不要偏离原始 SFT 参考模型太远。\n- **DPO（Direct Preference Optimization）**：通过精妙的数学解析推导，证明最优策略与奖励函数存在闭式映射，**彻底砍掉独立的 Reward Model 和 Critic 网络**，直接用简单的二元交叉熵风格监督损失函数在 `(y_w, y_l)` 上微调即可！显存减半、训练极稳，成为中小团队离线偏好对齐首选。'
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、RLVR 与 GRPO：DeepSeek-R1 引爆推理模型革命的底层公式',
          blocks: [
            {
              type: 'text',
              content: '离线 DPO 的天花板在于它只能学习已有静态数据集的偏好，而真正解决奥数、复杂算法与系统架构难题，需要**在线强化学习（Online RL）**让模型自己反复试错探索！\n\n**GRPO（Group Relative Policy Optimization）+ RLVR（可验证奖励强化学习）** 实现了两大颠覆：\n1. **用客观确定性验证器取代易被钻空子的神经网络 Reward Model**：数学题直接核对最终答案，代码题直接跑沙箱单元测试，格式对不对直接用正则校验——零 Reward Hacking！\n2. **彻底取消庞大的 Critic (Value) 网络（省掉近 50% 显存！）**：对同一个问题 `q`，让当前策略并发采样一组 `G` 个不同回答 `{o_1, o_2, ..., o_G}`（例如 `G=8` 或 `16`），分别拿到可验证奖励 `{r_1, ..., r_G}`，然后直接用**组内 Z-score 相对标准化**作为每个回答的优势函数（Advantage）：\n\n`A_i = (r_i - mean(r_1..r_G)) / (std(r_1..r_G) + eps)`\n\n答得比同组平均好的推理路径（`A_i > 0`）概率被拉高，答错的（`A_i < 0`）概率被压低！惊人的是，仅仅给结果对错奖励，模型在训练数千步后就自发涌现出了**自我检查（"Wait, let me double check..."）、主动回溯与分情况讨论**的「Aha Moment」！'
            },
            {
              type: 'code',
              lang: 'python',
              title: '20 行 PyTorch 透视 GRPO 组内相对优势与截断策略目标核心逻辑',
              content: `import torch

def grpo_step_loss(
    logp_new: torch.Tensor,      # 当前策略对组内 G 条回答的对数概率 (G,)
    logp_old: torch.Tensor,      # 采样旧策略对数概率 (G,)
    logp_ref: torch.Tensor,      # SFT 参考模型对数概率 (G,)
    rewards: torch.Tensor,       # 可验证规则奖励，如正确=1.0，错误=0.0 (G,)
    clip_eps: float = 0.2,
    beta_kl: float = 0.04,
) -> torch.Tensor:
    # 1. 组内相对优势（完全不需要 Critic Value 网络！）
    adv = (rewards - rewards.mean()) / (rewards.std() + 1e-8)

    # 2. PPO-style 重要性采样比率与截断防步子太大
    ratio = torch.exp(logp_new - logp_old)
    surr1 = ratio * adv
    surr2 = torch.clamp(ratio, 1.0 - clip_eps, 1.0 + clip_eps) * adv
    policy_loss = -torch.min(surr1, surr2).mean()

    # 3. 非负无偏 KL 近似估计器 (Schulman k3 estimator)，防止策略崩溃
    log_ratio_ref = logp_ref - logp_new
    kl_div = (torch.exp(log_ratio_ref) - log_ratio_ref - 1.0).mean()
    return policy_loss + beta_kl * kl_div`
            },
            {
              type: 'table',
              title: '后训练对齐四大算法全景对比',
              headers: ['算法', '需要独立 Reward Model？', '需要 Critic 网络？', '在线/离线', '最擅长场景'],
              rows: [
                ['**SFT**', '否', '否', '离线监督', '冷启动、教对话格式与基础领域技能'],
                ['**DPO**', '否（隐式奖励）', '否', '离线偏好', '资源有限团队做风格/安全/礼貌度快速对齐'],
                ['**RLHF (PPO)**', '是', '是（4模型同驻显存）', '在线探索', '主观开放式写作、综合对话质量打磨'],
                ['**GRPO (RLVR)**', '否（用规则/编译器/单测验证）', '**否（组内均值作基线）**', '**在线探索**', '**数学、编程、SQL、工具调用等可验证推理能力爆发！**']
              ]
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、后训练高频追问',
          blocks: [
            {
              type: 'qa',
              items: [
                {
                  q: 'SFT 微调时为什么必须把 User Prompt 部分的标签 `labels` 设为 `-100`（Loss Masking）？',
                  a: 'PyTorch `F.cross_entropy(..., ignore_index=-100)` 会自动忽略值为 `-100` 的位置。如果不做 Masking，模型会把大量梯度浪费在学习「如何复述用户的提问与冗长的 System Prompt」上，不仅拖慢收敛，还会导致模型在推理时经常把用户的提问原封不动重复一遍，严重损害指令遵循质量！'
                },
                {
                  q: '如果同组 G 个采样回答全部答错（`rewards` 全为 0）或全部答对（全为 1），GRPO 会怎样？',
                  a: '此时 `rewards - rewards.mean() == 0`，所有样本的 Advantage `A_i` 全为 0，该题不产生有效策略梯度（白白浪费采样算力）。因此现代改进版（如 DAPO Dynamic Sampling）会在训练中动态过滤全对或全错的 Prompt，集中算力攻克模型「半会半不会（正确率 20%~80%）」的黄金难度区间！'
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  exercises: [
    // Ch 13 (4 exercises)
    {
      id: 'ai-ex-p4-01',
      chapterId: 'tokenization-rope-embedding',
      type: 'single',
      difficulty: '中级',
      tags: ['BPE', 'Tokenization'],
      source: 'Stanford CS336 Lecture 1',
      question: '现代旗舰大语言模型（GPT-4o、Llama 3、Qwen 2.5）广泛采用 **Byte-Level BPE** 作为分词器，相比传统基于单词表的分词方案，它最核心的工程优势是？',
      options: [
        '每个汉字永远严格只占 1 个字节',
        '基础词表覆盖全部 256 个 UTF-8 字节，永远不会遇到未知词 `<UNK>`，同时将高频子词合并兼顾序列压缩率与多语言/代码通用性',
        '彻底让大模型能够完美数清任意长英文单词中每个字母的出现次数',
        '让词表大小缩减到 256，不再需要大 Embedding 矩阵'
      ],
      answer: 1,
      hint: 'Byte-Level BPE 的基础词表是 0..255，保证任何 UTF-8 字符都能无损分解编码。',
      explanation: 'Byte-Level BPE 既通过 256 字节兜底消除了 `<UNK>`，又通过词表合并（64K~200K）大幅缩短序列长度降低 Attention 开销；但子词合并反而让模型不直接看到单字母，导致数字母/拼写任务天然弱势。'
    },
    {
      id: 'ai-ex-p4-02',
      chapterId: 'tokenization-rope-embedding',
      type: 'code',
      difficulty: '高级',
      tags: ['RoPE', 'PyTorch', '旋转矩阵'],
      source: 'RoFormer / Llama 源码实现',
      question: '在 2D 平面旋转位置编码（RoPE）实现中，对于偶数维 `x1` 与奇数维 `x2`，按角度 `θ` 旋转后的两个输出分量满足 `out1 = x1 * cos - x2 * sin`。请写出第二个输出分量 `out2` 的表达式：',
      code: 'out1 = x1 * cos - x2 * sin\nout2 = ___________________',
      codeLang: 'python',
      placeholder: '例如：x1 * sin + x2 * cos',
      acceptedAnswers: ['x1 * sin + x2 * cos', 'x2 * cos + x1 * sin'],
      solutionCode: 'out1 = x1 * cos - x2 * sin\nout2 = x1 * sin + x2 * cos',
      hint: '回忆二维逆时针旋转矩阵 `[[cos, -sin], [sin, cos]] @ [x1, x2]`。',
      explanation: '二维旋转变换 `[cos, -sin; sin, cos]` 作用在向量 `(x1, x2)` 上得到 `(x1*cos - x2*sin, x1*sin + x2*cos)`。由于旋转矩阵是正交矩阵，`R(m)^T R(n) = R(n-m)`，使得点积天然只依赖相对距离！'
    },
    {
      id: 'ai-ex-p4-03',
      chapterId: 'tokenization-rope-embedding',
      type: 'scenario',
      difficulty: '高级',
      tags: ['长上下文', 'RoPE外推', '生产排障'],
      source: '企业长文档模型升级案例',
      question: '【工程诊断】团队把一个在 8K 长度预训练的开源模型直接修改 `max_position_embeddings = 65536` 用来分析 50K 长度的中文年报，结果超过 10K Token 后模型立刻开始输出乱码复读机。请勾选正确的根因与修复路径：',
      checklist: [
        { text: '模型在 8K 以上从未见过对应的大旋转角度分布，直接硬推导致 RoPE 位置外推崩盘（Perplexity 爆炸）', isKey: true },
        { text: '采用 **YaRN** 或调大 RoPE 基频 `rope_theta`（NTK-aware Scaling）并配合少量长文本继续预训练/微调平滑适配 64K 窗口', isKey: true },
        { text: '使用大海捞针测试（Needle-in-a-Haystack / RULER）验证模型在 64K 全长度各深度的有效检索回忆率', isKey: true },
        { text: '把 `temperature` 调成 `2.5` 就能强行消除 10K 后的位置外推乱码', isKey: false }
      ],
      hint: '修改配置上限数字并不会自动赋予模型处理未见过旋转位置分布的能力。',
      explanation: '单纯改大 `max_position_embeddings` 毫无意义，必须配合 RoPE 频谱缩放（ABF/NTK/YaRN）与针对性长文本适应训练，并用 RULER/Needle-in-a-Haystack 实测"有效上下文长度"而非轻信标称值！'
    },
    {
      id: 'ai-ex-p4-04',
      chapterId: 'tokenization-rope-embedding',
      type: 'multi',
      difficulty: '中级',
      tags: ['Tokenization', '成本优化'],
      source: '大模型企业成本治理',
      question: '关于 BPE 分词器对企业实际部署与成本的影响，以下哪些判断是正确的？（多选）',
      options: [
        '同样的中文业务文档，对中文优化过的 150K 词表模型往往比英文为主的 32K 词表模型节省 30%~50% Token 消耗与解码时间',
        'BPE 推理编码时必须严格按照训练阶段记录的合并顺序（Rank 优先）执行合并，而非按当前输入文本的局部频率',
        '给 JSON 或代码保留大量多余空格缩进会浪费宝贵的上下文窗口与 API 费用（若词表未合并多空格）',
        '所有不同厂商的大模型（GPT、Claude、Qwen、DeepSeek）共享完全相同的 Token ID 映射表'
      ],
      answer: [0, 1, 2],
      hint: '每个家族模型都有自己独立训练的 Tokenizer 词表！',
      explanation: 'A/B/C 均正确；D 错误，每家模型的 Tokenizer 词表大小与切分规则完全不同，做企业成本核算与限流切分时必须使用对应模型的官方 Tokenizer 精准计数。'
    },

    // Ch 14 (5 exercises)
    {
      id: 'ai-ex-p4-05',
      chapterId: 'attention-gqa-flash',
      type: 'single',
      difficulty: '中级',
      tags: ['Self-Attention', '梯度消失'],
      source: '《Attention Is All You Need》Section 3.2.1',
      question: '在 Scaled Dot-Product Attention 公式 `Softmax(Q·Kᵀ / √d_k) · V` 中，为什么要专门除以 `√d_k`？',
      options: [
        '为了把计算复杂度从 O(N²) 降到 O(N)',
        '当 `d_k` 较大时，点积结果方差按 `d_k` 倍放大，直接送入 Softmax 会进入梯度极小的饱和区导致梯度消失；除以 `√d_k` 可将方差稳定在 1 附近',
        '因为 GPU 不支持直接对大浮点数做加法',
        '为了让模型自动学会因果掩码不偷看未来'
      ],
      answer: 1,
      hint: '若独立随机变量均值为 0、方差为 1，则 `d_k` 项乘积之和的方差等于 `d_k`。',
      explanation: '除以 `√d_k` 使点积方差恒定为 1，避免 Softmax 分布过于尖锐（近似 one-hot）导致反向传播梯度消失。'
    },
    {
      id: 'ai-ex-p4-06',
      chapterId: 'attention-gqa-flash',
      type: 'code',
      difficulty: '专家',
      tags: ['KV Cache', 'GQA', '显存精算'],
      source: 'Stanford CS336 / 推理基础设施面试高频手算题',
      question: '某现代 GQA 模型参数：`num_layers = 32`，`num_q_heads = 32`，`num_kv_heads = 8`，`head_dim = 128`，采用 `BF16`（每元素 2 Bytes）。请问**单条序列长度为 4096 Token** 时，该请求的 KV Cache 总显存占用是多少 **MB**？（注意：1 MB = 1024 × 1024 Bytes，填纯整数）',
      code: '# 公式: 2 (K和V) * num_layers * num_kv_heads * head_dim * seq_len * bytes_per_elem / (1024 ** 2)\nkv_mb = 2 * 32 * 8 * 128 * 4096 * 2 / (1024 * 1024)\n# 请计算结果整数（单位 MB）：',
      codeLang: 'python',
      placeholder: '请输入整数 MB，例如 512',
      acceptedAnswers: ['512', '512mb', '512 mb'],
      solutionCode: '# 2 * 32 * 8 * 128 * 4096 * 2 = 536,870,912 Bytes = 512 MB\n# 若不是 GQA 4:1 而是传统 MHA (32 KV heads)，单请求就会飙升到 2048 MB (2 GB)！',
      hint: '用 2 的幂次速算：`2^1 * 2^5 * 2^3 * 2^7 * 2^12 * 2^1 = 2^29 Bytes`，除以 `2^20` (1MB) = `2^9` = ?',
      explanation: '`2^1 × 2^5 × 2^3 × 2^7 × 2^12 × 2^1 = 2^29 Bytes = 512 MB`！注意一定要用 **`num_kv_heads = 8`** 而不是 `num_q_heads = 32`！这正是 GQA 4:1 直接省下 75% KV Cache 显存的直观算账。'
    },
    {
      id: 'ai-ex-p4-07',
      chapterId: 'attention-gqa-flash',
      type: 'code',
      difficulty: '高级',
      tags: ['Causal Mask', 'PyTorch', 'Bug排查'],
      source: '《Build a LLM From Scratch》Ch.3',
      question: '下面手写 Causal Attention 掩码代码存在严重 Bug：它把未来位置填成了 `0.0`，导致经过 `Softmax` 后未来位置依然分走了 `exp(0)=1` 的非零注意力权重（数据泄露！）。请填入正确的 PyTorch 填充值修复该 Bug：',
      code: 'mask = torch.triu(torch.ones(T, T, device=scores.device), diagonal=1).bool()\nscores = scores.masked_fill(mask, ____________)\nattn = torch.softmax(scores, dim=-1)',
      codeLang: 'python',
      placeholder: '例如：float("-inf")',
      acceptedAnswers: ['float("-inf")', "float('-inf')", '-torch.inf', '-float("inf")', "-float('inf')"],
      solutionCode: 'scores = scores.masked_fill(mask, float("-inf"))\nattn = torch.softmax(scores, dim=-1)',
      hint: '什么数经过 `exp(x)` 后严格等于 `0`？',
      explanation: '`exp(-∞) = 0`，因此 Causal Mask 必须在 Softmax 之前把上三角（未来位置）填充为 `float("-inf")`（而在 `fp16` 下有时用 `-1e4` 或 `torch.finfo(scores.dtype).min` 防止整行被 mask 产生 NaN）。'
    },
    {
      id: 'ai-ex-p4-08',
      chapterId: 'attention-gqa-flash',
      type: 'single',
      difficulty: '高级',
      tags: ['FlashAttention', 'GPU硬件'],
      source: 'FlashAttention-2 Paper (Tri Dao)',
      question: '关于 **FlashAttention** 的底层原理，以下描述最准确的是？',
      options: [
        '通过丢弃 90% 的低权重 Token 近似计算 Attention，牺牲精度换取速度',
        '数学上精确等价于标准 Attention；通过将 Q/K/V 分块载入高速片上 SRAM 并利用 Online Softmax 融合计算，避免把 O(N²) 注意力矩阵写回慢速 HBM，从而大幅减少 HBM 访存并把显存降至 O(N)',
        '把全部 Attention 计算卸载到 CPU 内存执行以节省 GPU 显存',
        '将 Attention 的总 FLOPs 计算量从 O(N²) 降到了 O(N log N)'
      ],
      answer: 1,
      hint: 'FlashAttention 的核心关键词是：Exact（精确等价）、IO-Aware、SRAM Tiling、Online Softmax。',
      explanation: 'FlashAttention 不做任何近似，也不减少 FLOPs，而是消除最慢的 HBM 中间矩阵读写（Memory-Bound → Compute-Bound），实现又快又省显存的完美双赢！'
    },
    {
      id: 'ai-ex-p4-09',
      chapterId: 'attention-gqa-flash',
      type: 'scenario',
      difficulty: '专家',
      tags: ['KV Cache', 'MLA', '显存OOM诊断'],
      source: '生产高并发长上下文部署案例',
      question: '【架构诊断】团队用单张 A100 80GB 部署一个 32B GQA(4:1) 模型，平时短文本（1K Token）能轻松扛 40 并发；但业务接入 32K 长合同审核后，并发刚到 8 路就频繁触发 CUDA OOM / 队列排队卡死。请勾选正确的根因分析与有效解法：',
      checklist: [
        { text: '32B BF16 权重已占约 64GB，剩余仅 ~14GB 可用显存，32K 上下文下单请求 KV Cache 约 2GB，8 路并发即打爆 KV Cache 池', isKey: true },
        { text: '将模型权重从 BF16 量化为 **FP8 或 AWQ INT4**（权重显存从 64GB 暴降至 18~32GB），瞬间释放出 30~45GB 给 KV Cache！', isKey: true },
        { text: '开启 **KV Cache FP8 量化** + **vLLM Prefix Caching**（共享系统提示词与固定合同模板前缀复用 KV 块）', isKey: true },
        { text: '开启 FlashAttention 就能把推理期的 KV Cache 显存占用压缩为 0', isKey: false },
        { text: '选型采用更激进 KV 压缩（如 GQA 8:1 或 DeepSeek MLA 架构）的模型降低单 Token KV 体积', isKey: true }
      ],
      hint: '注意区分「训练/Prefill 时的 N×N 注意力矩阵显存（FlashAttention 解决）」与「推理期必须常驻缓存的 KV Cache 显存（GQA/MLA/量化/PagedAttention 解决）」！',
      explanation: '这是一个超高频的认知误区：FlashAttention 省的是 `N×N` 中间注意力矩阵，**并不会消除推理期的历史 KV Cache 存储需求**！解决长上下文并发显存瓶颈的组合拳是：权重量化 + KV Cache 量化 + Prefix Caching + GQA/MLA 架构选型。'
    },

    // Ch 15 (4 exercises)
    {
      id: 'ai-ex-p4-10',
      chapterId: 'modern-llm-architecture',
      type: 'single',
      difficulty: '高级',
      tags: ['MoE', '推理部署'],
      source: 'DeepSeek-V3 / Mixtral 架构分析',
      question: '关于稀疏混合专家模型（Sparse MoE，如总参数 671B、单 Token 激活参数 37B），以下说法最准确的是？',
      options: [
        '因为每次只激活 37B 参数，所以单张 80GB GPU 就能轻松装下全部 FP16 权重运行推理',
        'MoE 大幅降低了每个 Token 的计算量 FLOPs（推理速度接近 37B 稠密模型），但全部 671B 专家权重仍需加载到集群显存中',
        'MoE 不使用 Attention 层，全部改成了路由器网络',
        'MoE 训练时不需要考虑各专家之间的负载均衡问题'
      ],
      answer: 1,
      hint: '计算量看激活参数（Active Params），静态显存看总参数（Total Params）！',
      explanation: 'MoE 解耦了「知识容量（总参数）」与「计算开销（激活参数）」，大幅降低每百万 Token 算力成本，但静态权重仍需常驻全集群显存（通常需多卡 Expert Parallelism / Tensor Parallelism）。'
    },
    {
      id: 'ai-ex-p4-11',
      chapterId: 'modern-llm-architecture',
      type: 'code',
      difficulty: '中级',
      tags: ['RMSNorm', 'PyTorch'],
      source: 'Llama / Qwen 源码核心算子',
      question: '请补全现代 LLM 标配的 `RMSNorm` 前向计算代码（利用 `torch.rsqrt` 计算均方根倒数并乘以可学习缩放参数 `self.weight`）：',
      code: 'class RMSNorm(nn.Module):\n    def __init__(self, dim: int, eps: float = 1e-6):\n        super().__init__()\n        self.eps = eps\n        self.weight = nn.Parameter(torch.ones(dim))\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        rms_inv = torch.rsqrt(x.pow(2).mean(dim=-1, keepdim=True) + self.eps)\n        return ___________________',
      codeLang: 'python',
      placeholder: '例如：x * rms_inv * self.weight',
      acceptedAnswers: ['x * rms_inv * self.weight', 'x * self.weight * rms_inv', '(x * rms_inv) * self.weight'],
      solutionCode: 'return x * rms_inv * self.weight',
      hint: '把输入 `x` 乘以均方根倒数 `rms_inv`，再乘以缩放权重 `self.weight`。',
      explanation: 'RMSNorm 省略了 LayerNorm 的减均值操作（无平移不变性开销），仅用均方根缩放 `x / sqrt(mean(x²) + eps) * weight`，在实证上精度与 LayerNorm 持平且算子更快更省显存带宽。'
    },
    {
      id: 'ai-ex-p4-12',
      chapterId: 'modern-llm-architecture',
      type: 'multi',
      difficulty: '高级',
      tags: ['Scaling Laws', 'Chinchilla', 'Over-Training'],
      source: 'Chinchilla & Llama 3 Technical Report',
      question: '关于大语言模型的 Scaling Laws（缩放定律），以下哪些工程结论是正确的？（多选）',
      options: [
        'Chinchilla 定律指出在固定预训练算力下，计算最优的数据量约为参数量的 20 倍（`D ≈ 20N`）',
        '现代小尺寸开源模型（如 Llama 3 8B 训了 15T Tokens）刻意严重超配训练数据（Over-Training），是为了用一次性训练成本换取线上长期极低的推理部署成本',
        'Test-Time Compute Scaling 允许模型在推理阶段花更多思考 Token 换取复杂数学与编程题准确率的大幅跃升',
        '根据 Scaling Laws，只要把同一个 100MB 语料重复训练 1000 个 Epoch，模型智商就会无限上涨'
      ],
      answer: [0, 1, 2],
      hint: '过度重复低样性数据会迅速过拟合退化（通常预训练高质量数据重复超过 4~5 Epoch 后边际收益急剧衰减）。',
      explanation: 'A/B/C 准确概括了现代 AI 实验室的三套缩放账本；D 错误，数据重复过多会导致严重记忆过拟合，必须持续扩展高质量多样化语料或合成推理数据。'
    },
    {
      id: 'ai-ex-p4-13',
      chapterId: 'modern-llm-architecture',
      type: 'scenario',
      difficulty: '专家',
      tags: ['MoE', '路由坍塌', '训练诊断'],
      source: '大模型预训练故障排查',
      question: '【训练排障演练】你在预训练一个 16-Expert Top-2 MoE 模型时，监控发现：训练到第 2000 步时，Expert #3 和 Expert #7 接收了 78% 的 Token，导致对应 GPU 显存爆满且通信等待拖慢全集群 4 倍，而其他 10 个专家几乎没有梯度更新。请勾选正确的根因与修复策略：',
      checklist: [
        { text: '发生了典型的 **MoE 路由坍塌（Routing Collapse / 马太效应）**：早期略强一点的专家被选中更多→训练更充分→路由器更偏爱它形成恶性循环', isKey: true },
        { text: '引入负载均衡机制：传统做法加 **Auxiliary Load Balancing Loss**，前沿方案采用 DeepSeek-V3 **Auxiliary-Loss-Free 动态偏置调整**（超载专家微降路由 bias、空闲专家微升 bias）', isKey: true },
        { text: '在 Router 输入或门控阶段加入可控噪声/抖动（Router Z-Loss / Noise）防止 logits 数值爆炸，并监控各专家 Token 分配直方图', isKey: true },
        { text: '直接把 16 个专家里的 14 个删掉就能把 MoE 的知识容量提升 10 倍', isKey: false }
      ],
      hint: '这是 MoE 架构设计最核心的平衡难题：如何在不破坏主损失梯度的前提下让所有专家雨露均沾。',
      explanation: '路由坍塌是 MoE 训练的第一杀手。Aux-Loss-Free 动态偏置调节与 Router Z-Loss 已成为现代大规模 MoE 训练的标配护栏。'
    },

    // Ch 16 (5 exercises)
    {
      id: 'ai-ex-p4-14',
      chapterId: 'llm-lifecycle-alignment',
      type: 'code',
      difficulty: '高级',
      tags: ['GRPO', 'RLVR', 'DeepSeek-R1'],
      source: 'DeepSeekMath / DeepSeek-R1 Technical Report',
      question: '在 **GRPO** 中，对同一道数学题采样 `G=4` 个回答，可验证奖励分别为 `rewards = [1.0, 0.0, 1.0, 0.0]`（均值 `0.5`，标准差 `0.5`）。不依赖 Critic 网络，请填入下面计算组内相对优势 `adv` 的 PyTorch 表达式：',
      code: 'rewards = torch.tensor([1.0, 0.0, 1.0, 0.0])\nadv = _______________________________________',
      codeLang: 'python',
      placeholder: '例如：(rewards - rewards.mean()) / (rewards.std() + 1e-8)',
      acceptedAnswers: [
        '(rewards - rewards.mean()) / (rewards.std() + 1e-8)',
        '(rewards - rewards.mean()) / rewards.std()',
        '(rewards - rewards.mean()) / (rewards.std(unbiased=False) + 1e-8)'
      ],
      solutionCode: 'adv = (rewards - rewards.mean()) / (rewards.std() + 1e-8)',
      hint: '组内标准化 Z-Score：(每个样本奖励 − 组内均值) / (组内标准差 + 极小防除零项)。',
      explanation: 'GRPO 用组内采样的相对均值作为基线（Baseline）取代庞大难训的 Critic Value 网络，既省去近半显存，又完美适配数学/代码等可验证结果奖励场景。'
    },
    {
      id: 'ai-ex-p4-15',
      chapterId: 'llm-lifecycle-alignment',
      type: 'code',
      difficulty: '高级',
      tags: ['SFT', 'Loss Masking', 'PyTorch'],
      source: '指令微调工程实战',
      question: '在 SFT 监督微调构造对话样本 `labels` 时，我们希望仅对 Assistant 回复部分计算交叉熵损失，彻底屏蔽 User Prompt 与 System Prompt。在 PyTorch `F.cross_entropy` 默认配置下，应把需要忽略位置的 label 设为哪个特殊整数值？',
      code: '# 将 prompt_len 之前的 Token 标签全部屏蔽，不计入梯度\nlabels[:prompt_len] = ______\nloss = F.cross_entropy(logits.view(-1, vocab_size), labels.view(-1))',
      codeLang: 'python',
      placeholder: '请输入整数（带负号）',
      acceptedAnswers: ['-100'],
      solutionCode: 'labels[:prompt_len] = -100\nloss = F.cross_entropy(logits.view(-1, vocab_size), labels.view(-1))',
      hint: 'PyTorch `nn.CrossEntropyLoss` 的默认 `ignore_index` 参数值。',
      explanation: 'PyTorch `CrossEntropyLoss` 默认 `ignore_index=-100`。这就是为什么几乎所有 Hugging Face TRL / Axolotl / LLaMA-Factory 微调脚本都会把非回复区域标记为 `-100`！'
    },
    {
      id: 'ai-ex-p4-16',
      chapterId: 'llm-lifecycle-alignment',
      type: 'single',
      difficulty: '高级',
      tags: ['RLHF', 'KL散度', 'Reward Hacking'],
      source: 'RLHF Book (Nathan Lambert)',
      question: '在 RLHF (PPO / GRPO) 对齐训练的目标函数中，为什么要加入 `−β · D_KL(π_θ || π_ref)` 惩罚项？',
      options: [
        '加速模型彻底忘掉预训练阶段学到的语言能力',
        '约束新策略 `π_θ` 不要过度偏离初始 SFT 参考模型 `π_ref`，防止模型为了刷高奖励分发生 **Reward Hacking**（输出讨好打分器但胡言乱语的退化文本）',
        '强迫模型输出更短的回复以节省 Token 费用',
        '用来替代交叉熵损失函数'
      ],
      answer: 1,
      hint: '没有这根橡皮筋，RL 会迅速钻奖励模型漏洞让模型语言崩溃。',
      explanation: '任何学习得到的 Reward Model 都存在分布外盲区，若无 KL 约束，策略梯度会迅速把模型推向高分但人类完全看不懂的对抗乱码（Goodhart 定律在 RLHF 中的经典体现）。'
    },
    {
      id: 'ai-ex-p4-17',
      chapterId: 'llm-lifecycle-alignment',
      type: 'multi',
      difficulty: '高级',
      tags: ['DPO', 'PPO', 'GRPO'],
      source: '后训练算法工程选型',
      question: '对比 DPO、PPO 与 GRPO (RLVR) 三种主流后训练对齐技术，以下说法正确的是？（多选）',
      options: [
        'DPO 无需单独训练 Reward Model 和 Critic 网络，显存需求低、训练稳定，非常适合中小团队做离线偏好对齐',
        'GRPO 通过组内多个采样的相对奖励替代 Critic 网络，结合数学/代码单元测试等确定性验证器（RLVR），能激发模型自主反思与长思维链',
        '当一批 Prompt 在 GRPO 采样中全对或全错时，组内方差为 0，Advantage 退化为 0，需要动态采样过滤掉过易或过难样本',
        'DPO 属于强在线探索强化学习算法，每步都必须跑沙箱代码执行器'
      ],
      answer: [0, 1, 2],
      hint: '经典 DPO 是离线（Offline）监督式偏好优化，不需要每步在线采样与沙箱验证。',
      explanation: 'A/B/C 精准抓住了三种后训练范式的核心差异与工业坑点；D 把 DPO 与在线 RLVR 搞混了。'
    },
    {
      id: 'ai-ex-p4-18',
      chapterId: 'llm-lifecycle-alignment',
      type: 'scenario',
      difficulty: '专家',
      tags: ['RLHF', 'Reward Hacking', '后训练排障'],
      source: '大模型对齐真实线上排障',
      question: '【后训练事故复盘】团队使用神经网络 Reward Model 对 14B 客服模型跑 PPO 对齐。监控曲线显示 Reward 分数一路狂飙创历史新高，但人工抽检却发现模型变得极其啰嗦——无论用户问什么简单问题（比如"你好"），模型都会疯狂输出 1,200 字结构化废话和过度道歉！请勾选正确的根因分析与治理手段：',
      checklist: [
        { text: '发生了典型的 **Length Bias / Reward Hacking**：人工标注偏好数据时无意中偏爱更长的回答，导致 Reward Model 学到了"越长越礼貌=分越高"的捷径，被 PPO 无限放大', isKey: true },
        { text: '适当调大 KL 惩罚系数 `β` 监控 KL 散度，防止策略过度偏移参考分布', isKey: true },
        { text: '在偏好数据集中做长度去偏（Length-controlled / 收集"简短准确 > 冗长废话"的对比样本）或在奖励中加入长度惩罚项', isKey: true },
        { text: '将 `β`（KL 惩罚）降为 `0` 并继续多训 10 个 Epoch，Reward 越高说明模型越聪明', isKey: false }
      ],
      hint: 'Reward 分数飙升但人类体感崩坏，是 Reward Hacking 最经典的报警信号！',
      explanation: '长度偏置（Verbosity Bias）几乎是所有 RLHF 团队都会踩的第一个坑。记住：永远不能只盯着代理指标 Reward Curve，必须同步监控 KL 散度、平均回复长度以及独立人工/强模型盲测 Eval！'
    }
  ]
};
