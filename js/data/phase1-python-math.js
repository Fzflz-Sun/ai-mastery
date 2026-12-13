export default {
  id: 'phase1',
  number: '01',
  title: '零基础启航：Python 向量化工程与 AI 核心数学直觉',
  subtitle: '不背枯燥定理：用代码与几何直觉彻底吃透 NumPy 矩阵计算、线代 SVD、微积分梯度与概率交叉熵',
  icon: '📐',
  level: '零基础启航',
  estimatedHours: 16,
  books: [
    { title: '动手学深度学习 (d2l.ai)', author: '李沐等', chapters: 'Ch.2 预备知识 (数据操作/线代/微积分/概率)' },
    { title: '3Blue1Brown Essence of Linear Algebra & Calculus', author: 'Grant Sanderson', chapters: '几何直觉全系列' }
  ],
  chapters: [
    // =========================================================================
    // Chapter 4: Python & NumPy & Broadcasting & Pandas
    // =========================================================================
    {
      id: 'python-numpy-foundation',
      title: '4. AI 编程基石：Python、NumPy 向量化、广播机制与 Pandas',
      difficulty: '入门',
      readTime: '30 分钟',
      summary: '打通从普通 Python 语法到高性能张量计算的鸿沟：彻底掌握向量化加速原理、ndarray 内存步幅与 dtype 精度、广播机制避坑指南及 Pandas 数据清洗工程。',
      tags: ['Python', 'NumPy', '向量化', 'Broadcasting', 'dtype', 'Pandas'],
      books: ['《动手学深度学习 (d2l.ai)》Ch.2.1-2.2', '《Python Data Science Handbook》Ch.2-3'],
      enterpriseContext: '在真实 AI 生产线上，特征预处理或向量检索若误用原生 Python `for` 循环，单次推理延迟会从 2ms 飙升至 400ms；更隐蔽的是 `(N,)` 与 `(N, 1)` 静默广播、切片视图原地修改以及 `float16` 溢出导致的训练 NaN，这些“无报错 Bug”往往消耗团队数周排查。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、现代 AI 工程的 Python 基建与向量化本质：为什么 for 循环慢 100 倍？',
          blocks: [
            {
              type: 'text',
              content: '很多人误以为“Python 慢所以不能做 AI”。事实恰恰相反：现代 AI 工程的核心模式是 **“Python 做胶水调度，底层 C / C++ / CUDA 干重活”**。你写下的每一行 `np.dot(a, b)` 或 `torch.matmul(X, W)`，Python 解释器只负责检查参数并下发一条指令，真正执行百万次乘加运算的是高度优化的 **OpenBLAS / Intel MKL / cuBLAS** 底层汇编指令集。\n\n在进入矩阵计算前，现代 AI 工程师应先建立干净的 Python 工具链：用 Rust 编写的 **`uv`** 替代龟速的 `pip/conda`（依赖解析与虚拟环境创建快 10-100 倍，且通过 `uv.lock` 保证生产环境可复现）；同时养成使用 **类型注解（Type Hints）**、**列表/字典推导式** 与 **生成器表达式** 的习惯，让代码兼具可读性与流式内存效率。'
            },
            {
              type: 'code',
              lang: 'bash',
              title: '现代 AI 项目极速初始化（使用 uv 管理 Python 与依赖）',
              content: `# 1. 初始化项目并锁定 Python 3.11 环境（毫秒级完成）
uv init ai-lab --python 3.11
cd ai-lab

# 2. 安装 AI 科学计算基础三件套（自动生成 uv.lock 锁文件）
uv add numpy pandas matplotlib

# 3. 隔离运行脚本，无需手动 source activate
uv run python benchmark_vectorization.py`
            },
            {
              type: 'text',
              content: '为什么同样是对 100 万个浮点数做点积，原生 Python `for` 循环需要约 80ms，而 NumPy 向量化仅需不到 0.5ms？根源在于 **内存布局（Memory Layout）** 与 **CPU 指令流水线** 的代差：'
            },
            {
              type: 'diagram',
              title: '图 4-1：CPython list 指针追踪 vs NumPy ndarray 连续内存 + SIMD 向量化',
              content: `【原生 Python list】[ptr0 | ptr1 | ptr2 | ptr3]   <-- 仅存指针，数据散落堆内存
                      |      |      |      |
                      v      v      v      v
                  PyObject PyObject PyObject PyObject   <-- 每个 float 占 24B 头部开销
                  (类型检查 + 引用计数 + Cache Miss 频发，CPU 流水线不断停顿)

【NumPy ndarray】  data_ptr ──> [ 1.2 | 3.4 | 5.6 | 7.8 | 9.0 | 2.1 | 4.3 | 6.5 ]
                                 └──────────── 连续 32 字节（8 个 float32）────────────┘
                                                     │
                                                     ▼  单条 AVX2 SIMD 指令同时算 8 个乘法！
                                [ 乘加运算 ×8 并行完成，L1 Cache 预取命中率近 100% ]`
            },
            {
              type: 'code',
              lang: 'python',
              title: '实测：100 万维向量点积 —— 原生 Python 循环 vs NumPy BLAS 向量化',
              content: `import time
import numpy as np

def dot_python(a: list[float], b: list[float]) -> float:
    """原生 Python 循环：每次迭代都有动态类型检查与对象拆箱开销"""
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total

def benchmark(n: int = 1_000_000) -> None:
    rng = np.random.default_rng(seed=42)
    a_np = rng.standard_normal(n, dtype=np.float32)
    b_np = rng.standard_normal(n, dtype=np.float32)
    a_py, b_py = a_np.tolist(), b_np.tolist()

    # 1. 原生 Python 循环
    t0 = time.perf_counter()
    res_py = dot_python(a_py, b_py)
    t_py = (time.perf_counter() - t0) * 1000

    # 2. NumPy 向量化（底层调用 OpenBLAS sdot + SIMD）
    t0 = time.perf_counter()
    res_np = float(a_np @ b_np)
    t_np = (time.perf_counter() - t0) * 1000

    print(f"Python for 循环: {t_py:7.2f} ms | 结果={res_py:.4f}")
    print(f"NumPy 向量化 @ : {t_np:7.2f} ms | 结果={res_np:.4f}")
    print(f"加速比: {t_py / t_np:.1f}x")

if __name__ == "__main__":
    benchmark()`
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🏢 企业实战铁律：消灭热路径中的显式循环',
              content: '在 RAG 向量召回、特征归一化、图像预处理等高频热路径中，只要出现遍历样本或遍历特征维度的 Python `for` 循环，就是严重的性能异味（Code Smell）。绝大多数逐元素运算、条件筛选（`np.where`）、批量距离计算都可以改写为纯矩阵运算——这不仅让 CPU 代码提速 100 倍，也让你后续无缝迁移到 PyTorch GPU 编程（PyTorch 的 Tensor API 几乎完全沿袭 NumPy 设计）。'
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、解构 ndarray 内存模型：Shape、Stride、dtype 精度与视图/拷贝陷阱',
          blocks: [
            {
              type: 'text',
              content: '在 NumPy（以及 PyTorch）眼里，根本不存在“二维表格”或“四维图像张量”这种物理存储结构。计算机内存永远是一维线性字节流，**`ndarray` 只是一块一维连续内存 buffer 加上一份“元数据说明书”（Header）**，其中最关键的三个属性是：\n\n1. **`shape`（形状）**：每个轴（axis）有多少个元素，例如 `(2, 3)` 表示 2 行 3 列。\n2. **`dtype`（数据类型）**：每个元素占几个字节以及如何解释二进制位（如 `float32` 占 4 字节）。\n3. **`strides`（步幅）**：沿着每个轴前进 1 步，需要在内存地址上跳过多少**字节**！'
            },
            {
              type: 'diagram',
              title: '图 4-2：Zero-Copy 魔法 —— 转置 .T 如何只改 strides 而不搬运一字节数据',
              content: `物理一维内存（共 24 字节，6 个 float32，每个占 4B）：
地址偏移:  +0B     +4B     +8B     +12B    +16B    +20B
数据内容: [ 1.0  |  2.0  |  3.0  |  4.0  |  5.0  |  6.0  ]

视图 A (原矩阵):                 视图 B = A.T (转置视图，共享同一块内存！):
  shape   = (2, 3)                 shape   = (3, 2)
  strides = (12, 4)                strides = (4, 12)
  A[i, j] 地址 = base + 12*i + 4*j  B[i, j] 地址 = base + 4*i + 12*j
  ┌ 1.0  2.0  3.0 ┐                ┌ 1.0  4.0 ┐
  └ 4.0  5.0  6.0 ┘                │ 2.0  5.0 │
                                   └ 3.0  6.0 ┘`
            },
            {
              type: 'text',
              content: '理解 `strides` 后，你就瞬间看透了深度学习框架中无数“看似神奇”的现象：为什么 `.T` 转置、`reshape` 和基础切片（`arr[1:3, :]`）耗时接近 0 纳秒？因为它们返回的是 **视图（View）**，只是改了元数据！但也正因如此，**修改视图会直接篡改原数组的数据**。相反，花式索引（`arr[[0, 2]]`）和布尔掩码索引（`arr[arr > 0]`）由于内存不再规则，必须分配新内存并返回 **拷贝（Copy）**。'
            },
            {
              type: 'table',
              title: 'AI 工程核心浮点与量化 dtype 全景对比',
              headers: ['dtype', '位宽', '指数位 / 尾数位', '数值上限', 'AI 工程核心场景与避坑点'],
              rows: [
                ['`float64` (FP64)', '8 Bytes', '11 / 52', '~1.8e308', '科学计算与数值梯度校验；深度学习训练严禁默认使用（显存翻倍、GPU 算力大跌）'],
                ['`float32` (FP32)', '4 Bytes', '8 / 23', '~3.4e38', '深度学习默认主权重与优化器状态精度，兼顾精度与动态范围'],
                ['`float16` (FP16)', '2 Bytes', '5 / 10', '65,504', '极易上溢（>65504 变 `inf`）与下溢（梯度变 `0`），训练必须配合 Loss Scaling'],
                ['`bfloat16` (BF16)', '2 Bytes', '8 / 7', '~3.4e38', '现代大模型（LLaMA/Qwen/DeepSeek）训练黄金标准：与 FP32 同动态范围，几乎不溢出！'],
                ['`int8` / `fp8`', '1 Byte', '整数 / E4M3', '±127 / ±448', '大模型推理量化（W8A8/W4A16），显存减半、带宽吞吐翻倍']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '验证 Strides、View 原地污染陷阱与 float16 溢出爆炸',
              content: `import numpy as np

# 1. 验证转置与切片是 Zero-Copy 视图（View）
A = np.arange(1, 7, dtype=np.float32).reshape(2, 3)
B = A.T
print(f"A.shape={A.shape}, strides={A.strides}")  # (2, 3), (12, 4)
print(f"B.shape={B.shape}, strides={B.strides}")  # (3, 2), (4, 12)
print(f"A 与 B 是否共享底层内存? {np.shares_memory(A, B)}")  # True!

# 2. 高危陷阱：基础切片返回 View，修改切片会污染原数据集！
sub_view = A[:, :2]
sub_view[0, 0] = 999.0
print("修改切片后，原数组 A[0, 0] 被悄然篡改:", A[0, 0])  # 999.0!

# 正确做法：明确需要独立修改时显式 .copy()
safe_copy = A[:, :2].copy()
safe_copy[0, 0] = -1.0
print("修改 copy 后，原数组 A[0, 0] 完好无损:", A[0, 0])  # 仍为 999.0

# 3. 花式索引 / 布尔索引返回 Copy
fancy = A[[0, 1], [1, 2]]
print(f"花式索引是否共享内存? {np.shares_memory(A, fancy)}")  # False

# 4. 亲眼目睹 float16 溢出（为什么大模型偏好 bfloat16）
x_fp16 = np.array([65500.0, 100.0], dtype=np.float16)
print("FP16 相加结果:", x_fp16.sum())  # inf! 超过 65504 直接溢出
print("FP32 安全累加:", x_fp16.sum(dtype=np.float32))  # 65600.0`
            },
            {
              type: 'callout',
              variant: 'danger',
              title: '🚨 线上血泪案例：切片原地归一化污染验证集缓存',
              content: '某推荐系统团队为了节省内存，将所有用户特征加载到一个大 NumPy 数组中，训练前对 `batch = cache[start:end]` 做原地减均值 `batch -= mean`。由于基础切片返回的是 View，每次 epoch 都在重复减均值，导致特征数值越减越偏，线下评估指标彻底失真。**工程准则**：凡是会执行 `+=`、`-=`、`*=` 等原地操作（In-place op）的切片，务必先 `.copy()`！'
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、广播机制（Broadcasting）与数值稳定核心算子实战',
          blocks: [
            {
              type: 'text',
              content: '广播（Broadcasting）是 NumPy / PyTorch 最强大、也最容易踩坑的特性。它允许两个形状不同的张量直接进行逐元素运算，而**无需真的在内存中复制数据**（底层通过将长度为 1 的维度 `stride` 设为 `0` 实现 `O(1)` 内存开销的“虚拟扩展”）。\n\n你只需牢记 **广播三大黄金法则**（永远从**最右侧/最后一个维度**向左对齐检查）：'
            },
            {
              type: 'list',
              ordered: true,
              title: '广播机制三步判定法（右对齐原则）',
              items: [
                '**右对齐补 1**：如果两个数组维度数（`ndim`）不同，在维度较少的数组**左侧**自动补 `1`，直到两者维度数相同。例如 `(128,)` 与 `(32, 128)` 对齐时，`(128,)` 先变为 `(1, 128)`。',
                '**逐轴兼容检查**：从右往左逐个维度比较，满足以下任一条件即兼容：（a）两维度长度相等；（b）其中一个是 `1`。否则直接抛出 `ValueError: operands could not be broadcast together`。',
                '**虚拟拉伸输出**：最终输出形状取每个轴的 `max(dim_a, dim_b)`，长度为 `1` 的那一侧在该轴上沿 `stride=0` 自动复用数值。'
              ]
            },
            {
              type: 'diagram',
              title: '图 4-3：广播合法场景 vs 最致命的“(N,) + (N, 1)”静默爆炸陷阱',
              content: `【场景 1：合法 —— 神经网络批量加偏置 Bias】
  X : (32, 128)   <- 32 条样本，每条 128 维特征
  b : (    128)   <- 左补 1 变成 (1, 128)
  ─────────────
  结果: (32, 128) ✅ 每个样本都加上了相同的偏置向量 b

【场景 2：合法 —— 构造 N×M 成对差值矩阵】
  A : (N, 1)      <- 列向量
  B : (1, M)      <- 行向量
  ─────────────
  结果: (N, M)    ✅ 自动生成所有 (i, j) 组合的差值矩阵 A[i] - B[j]

【场景 3：致命陷阱 —— 预测值 (N, 1) 减去标签 (N,)！】
  y_pred : (10000, 1)   <- 模型线性层输出常带尾维 1
  y_true : (      10000) <- 数据加载器读出的一维标签，左补 1 变成 (1, 10000)！
  ───────────────────────
  结果   : (10000, 10000) 💥 不报错！瞬间暴涨 10000 倍内存（800MB），且算出了错误的交叉误差！`
            },
            {
              type: 'text',
              content: '掌握广播和 `keepdims=True` 后，我们就可以用不到 5 行 NumPy 写出深度学习和 RAG 系统中最高频的两个核心算子：**数值稳定的 Softmax** 与 **批量余弦相似度矩阵（Cosine Similarity）**。\n\n为什么朴素实现 `np.exp(x) / np.sum(np.exp(x))` 在工程中必死？因为 `float32` 只要遇到 `x = 89.0`，`exp(89) ≈ 4.5e38` 就超过上限变成 `inf`，紧接着 `inf / inf` 产出 `NaN`！利用指数平移不变性：`Softmax(x_i) = exp(x_i) / Σ exp(x_j) = exp(x_i - c) / Σ exp(x_j - c)`，只要令 `c = max(x)`，所有指数输入都 `≤ 0`，最大值 `exp(0) = 1`，彻底杜绝上溢，且分母至少包含一个 `1` 绝不会除以零！'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战：5 行 NumPy 实现数值稳定 Softmax 与批量 RAG 余弦相似度检索',
              content: `import numpy as np

def stable_softmax(logits: np.ndarray, axis: int = -1) -> np.ndarray:
    """
    数值稳定的批量 Softmax（支持任意维度，如 (B, T, V)）
    关键：keepdims=True 保证 max 结果可沿 axis 精确广播回原形状！
    """
    shifted = logits - np.max(logits, axis=axis, keepdims=True)
    exp_x = np.exp(shifted)
    return exp_x / np.sum(exp_x, axis=axis, keepdims=True)

# 对比朴素 Softmax vs 稳定 Softmax（面对大数值 logits）
big_logits = np.array([[1000.0, 1001.0, 999.0],
                       [-500.0, -499.0, -501.0]], dtype=np.float32)
with np.errstate(over="ignore", invalid="ignore"):
    naive = np.exp(big_logits) / np.sum(np.exp(big_logits), axis=-1, keepdims=True)
print("朴素 Softmax (直接崩溃):\\n", naive)            # [[nan, nan, nan], [nan, nan, nan]]
print("稳定 Softmax (精确无误):\\n", np.round(stable_softmax(big_logits), 4))

def batch_cosine_similarity(queries: np.ndarray, docs: np.ndarray, eps: float = 1e-8) -> np.ndarray:
    """
    批量计算 Q (M, D) 与文档库 D (N, D) 的余弦相似度矩阵 -> 输出 (M, N)
    """
    q_norm = queries / (np.linalg.norm(queries, axis=1, keepdims=True) + eps)
    d_norm = docs / (np.linalg.norm(docs, axis=1, keepdims=True) + eps)
    return q_norm @ d_norm.T

# 模拟 RAG 语义检索：2 个查询，5 篇文档，向量维度 4
Q = np.array([[1.0, 0.2, 0.0, 0.5],
              [0.0, 1.0, 0.9, 0.0]], dtype=np.float32)
Docs = np.array([[0.9, 0.1, 0.0, 0.4],   # 与 Q[0] 高度相似
                 [0.0, 0.8, 0.7, 0.1],   # 与 Q[1] 高度相似
                 [-1.0, 0.0, 0.0, -0.5], # 与 Q[0] 语义相反
                 [0.1, 0.1, 0.1, 0.1],
                 [0.5, 0.5, 0.5, 0.5]], dtype=np.float32)

sim_matrix = batch_cosine_similarity(Q, Docs)
top2_ids = np.argsort(-sim_matrix, axis=1)[:, :2]
print("相似度矩阵 (2x5):\\n", np.round(sim_matrix, 3))
print("每个 Query 召回的 Top-2 文档 ID:", top2_ids)`
            },
            {
              type: 'callout',
              variant: 'warning',
              title: '⚠️ 规约运算黄金习惯：永远思考要不要加 keepdims=True',
              content: '当你对一个 `(B, D)` 矩阵执行 `x.mean(axis=1)` 时，结果会降维成 `(B,)`，此时再执行 `x - x.mean(axis=1)` 会报错（如果 `B != D`），更可怕的是若恰巧 `B == D`（如方阵注意力矩阵 `(T, T)`），它会沿着**错误的方向**广播并静默算出完全错误的结果！始终写 `x - x.mean(axis=-1, keepdims=True)` 是 AI 工程师的肌肉记忆。'
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、Pandas 数据探索（EDA）与清洗流水线：Garbage In, Garbage Out',
          blocks: [
            {
              type: 'text',
              content: '在真实企业 AI 项目中，80% 的时间花在数据探查（EDA）与清洗上。模型的上限往往不是由换一个更酷的架构决定，而是由**缺失值策略、极端异常值处理、分布偏态修正**以及**是否严防数据泄露（Data Leakage）**决定的。\n\nPandas 的 `Series` 与 `DataFrame` 底层直接构建在 NumPy（或 PyArrow）列式数组之上。因此写 Pandas 同样要遵循 **“列式向量化”** 原则：严禁在百万行表上写 `df.iterrows()` 逐行遍历，而应善用布尔掩码、`np.where`、`.groupby().transform()` 与 `.loc` 精确赋值。'
            },
            {
              type: 'table',
              title: 'Pandas 生产工程：反模式（慢/易错）vs 向量化最佳实践',
              headers: ['常见痛点场景', '❌ 反模式写法（慢或有 Bug）', '✅ 向量化/安全工程写法', '核心收益'],
              rows: [
                ['条件打标/分桶', '`for idx, row in df.iterrows(): ...`', '`np.where(cond, val_a, val_b)` 或 `np.select`', '提速 50x-300x'],
                ['条件局部赋值', '`df[df["age"] < 0]["age"] = 0`（链式赋值警告/失效）', '`df.loc[df["age"] < 0, "age"] = 0`', '保证写入原 DataFrame'],
                ['组内统计特征', '`groupby().apply(lambda g: ...)` 逐组拼接', '`df.groupby("city")["price"].transform("mean")`', '直接对齐原表索引，零拼接开销'],
                ['标准化防泄露', '先对全量 `df` 做 `mean/std`，再 split 训练/验证集', '先 split，仅用 `train` 的 `mean/std` 去 transform `val`', '杜绝验证集未来信息泄露']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '端到端 Pandas EDA 与无泄露特征工程流水线（含缺失值、长尾修正与标准化）',
              content: `import numpy as np
import pandas as pd

# 1. 构造含真实脏数据的模拟电商用户订单表
df = pd.DataFrame({
    "user_id": [101, 102, 103, 104, 105, 106],
    "city": ["SH", "BJ", "SH", "BJ", "SH", "BJ"],
    "spend": [120.0, np.nan, 98000.0, 85.0, 210.0, -15.0],  # 含缺失值、长尾极值、负数脏数据
    "clicks": [5, 12, 30, 3, 8, 15],
    "is_vip": [0, 1, 1, 0, 0, 1],
})

# 2. 快速 EDA 体检：缺失率 + 数值分位数
print("缺失统计:\\n", df.isna().sum())
print("数值分布:\\n", df[["spend", "clicks"]].describe(percentiles=[0.5, 0.95]))

# 3. 切分训练集与验证集（严格在统计拟合之前切分，杜绝 Data Leakage！）
train_df = df.iloc[:4].copy()
val_df = df.iloc[4:].copy()

# 4. 清洗非法负数并截断 95% 极值（阈值仅从训练集学习）
train_df.loc[train_df["spend"] < 0, "spend"] = np.nan
val_df.loc[val_df["spend"] < 0, "spend"] = np.nan

city_median = train_df.groupby("city")["spend"].median()
clip_upper = train_df["spend"].quantile(0.95)

for part in (train_df, val_df):
    # 按城市中位数填补缺失值（向量化 map，避免全局均值受极值污染）
    part["spend"] = part["spend"].fillna(part["city"].map(city_median))
    # 截断异常高值 + log1p 缓解金额长尾右偏分布
    part["spend_log"] = np.log1p(part["spend"].clip(upper=clip_upper))
    # 向量化构造交互特征：单次点击消费额
    part["spend_per_click"] = part["spend"] / np.maximum(part["clicks"], 1)

# 5. Z-Score 标准化（严格只用 train 统计量！）
mu = train_df["spend_log"].mean()
sigma = train_df["spend_log"].std() + 1e-8
train_df["spend_z"] = (train_df["spend_log"] - mu) / sigma
val_df["spend_z"] = (val_df["spend_log"] - mu) / sigma

# 6. 转为连续 float32 NumPy 矩阵送入神经网络
feature_cols = ["spend_z", "clicks", "spend_per_click"]
X_train = train_df[feature_cols].to_numpy(dtype=np.float32)
X_val = val_df[feature_cols].to_numpy(dtype=np.float32)
print("就绪特征张量形状:", X_train.shape, X_val.shape, "| dtype:", X_train.dtype)`
            },
            {
              type: 'qa',
              items: [
                {
                  q: '面试高频追问：为什么现代大语言模型训练几乎全部采用 bfloat16 而不是 float16？',
                  a: '两者同为 16 位（显存均减半），但位分配截然不同：`float16` 有 5 位指数 + 10 位尾数，最大值仅 `65,504`，神经网络前向激活或反向梯度稍大就会溢出为 `inf/NaN`，必须引入复杂的动态 Loss Scaling 机制；而 `bfloat16`（Brain Floating Point）采用 **8 位指数 + 7 位尾数**，拥有与 `float32` 完全相同的动态范围（高达 `3.4e38`）！深度学习对动态范围极其敏感，而对尾数微小噪声天然鲁棒，因此 `bfloat16` 几乎可以零痛点替代 `float32` 进行混合精度训练。'
                },
                {
                  q: '底层追问：NumPy 广播把一个 (128,) 的偏置向量加到 (100000, 128) 的矩阵上，真的复制了 10 万份偏置向量吗？',
                  a: '完全没有复制！NumPy 在内部将 `(128,)` 包装成一个虚拟视图，形状设为 `(100000, 128)`，而步幅 `strides` 设为 **`(0, 4)`**。当 C 层循环沿第 0 轴前进时，地址偏移量加 `0`，CPU 每次直接从 L1 Cache 里反复读取同一份 512 字节的偏置向量，额外内存分配为 **0 字节**。'
                },
                {
                  q: '实战排错：为什么 `y_pred - y_true` 在形状分别为 `(B, 1)` 和 `(B,)` 时不报错反而导致 OOM？',
                  a: '根据右对齐广播规则，`(B,)` 在左侧补 1 变为 `(1, B)`。此时 `(B, 1)` 与 `(1, B)` 在第 0 轴（`B` vs `1`）和第 1 轴（`1` vs `B`）均完全合法，于是 NumPy 自动广播输出一个 `(B, B)` 的巨型方阵！当 `B=65536` 时，单个 `float32` 差值矩阵就会吃掉 16GB 内存。修复方案是在做 Loss 前始终显式对齐形状（如 `y_pred.squeeze(-1)` 或 `y_true.reshape(-1, 1)`），并用 `assert y_pred.shape == y_true.shape` 做防御性断言。'
                }
              ]
            }
          ]
        }
      ]
    },

    // =========================================================================
    // Chapter 5: Linear Algebra Intuition, Dot Product, MatMul, Norms & SVD/LoRA
    // =========================================================================
    {
      id: 'linear-algebra-intuition',
      title: '5. 线性代数直觉：向量空间、矩阵乘法、点积与 SVD/LoRA 联系',
      difficulty: '入门',
      readTime: '32 分钟',
      summary: '抛弃死记硬背的行列式套路，用 3Blue1Brown 几何视角理解高维语义空间、点积注意力打分、Batch 矩阵线性投影、范数正则化，并亲手推演 SVD 奇异值分解如何直接演化为大模型 LoRA 微调。',
      tags: ['线性代数', '点积', '矩阵乘法', 'SVD', 'LoRA', '范数'],
      books: ['《3Blue1Brown Essence of Linear Algebra》全系列', '《动手学深度学习 (d2l.ai)》Ch.2.3'],
      enterpriseContext: '读懂任何一篇前沿 AI 论文（Transformer、Diffusion、LoRA、RAG）的门槛不是复杂微积分，而是能否一眼看穿张量形状变换 `(B, H, T, d_k)` 的几何含义，并明白为什么一个 1600 万参数的权重矩阵更新可以靠两个秩为 16 的瘦长矩阵 `B @ A` 压缩 128 倍。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、万物皆向量与点积的几何本质：语义检索与 Attention 打分',
          blocks: [
            {
              type: 'text',
              content: '人工智能处理世界的第一步，是将一切非结构化信息编码为高维空间 `R^d` 中的 **向量（Vector）**：\n- **文本（LLM / RAG）**：每个词元或句子映射为 1536 维或 4096 维浮点向量（Embedding），语义相近的句子在空间中距离更近、夹角更小；\n- **图像（CV / 多模态）**：一张 RGB 图片是形状 `(3, 224, 224)` 的 3D 张量，经视觉编码器拉平为一系列 Patch 向量；\n- **音频（ASR / TTS）**：声波经短时傅里叶变换成为 `(时间帧, 梅尔频带)` 的 2D 向量序列。\n\n在这样的高维语义空间里，最核心的运算就是 **点积（Dot Product）**。点积拥有极其优美的 **代数-几何对偶性**：`a · b = Σ a_i b_i = ||a||₂ ||b||₂ cos(θ)`。\n\n用 3Blue1Brown 的投影直觉来看：点积衡量的就是 **向量 `a` 在向量 `b` 方向上的对齐程度（投影长度 × `b` 的模长）**。当两者单位化（模长为 1）后，点积就纯粹等于夹角余弦 `cos(θ) ∈ [-1, 1]`。'
            },
            {
              type: 'diagram',
              title: '图 5-1：语义向量空间几何直觉与点积夹角含义',
              content: `                  ▲ (王权维度)
                  │        ↗ "王后" (0.8, 0.9)
                  │       /     ▲
                  │      /      │ +"女性" -"男性"
                  │     /   ↗ "国王" (0.9, 0.2)
                  │    /   /
                  │   / θ /   <-- 夹角 θ 越小，cos(θ) 越接近 +1（语义高度相关）
    ──────────────┼──/───/──────────────────────► (性别/领域维度)
                  │ /   ● "苹果(水果)" ⊥ "股票"（θ=90°, 点积=0, 语义正交无关）
                  │
     ↙ "反义词"   │   <-- θ=180°, cos(θ)=-1（语义完全相反）`
            },
            {
              type: 'text',
              content: 'Transformer 架构最核心的 **缩放点积注意力（Scaled Dot-Product Attention）** 公式，本质上就是批量计算 Query 向量与所有 Key 向量的点积相似度：`Attention(Q, K, V) = Softmax(Q Kᵀ / √d_k) V`。\n\n**为什么必须除以 `√d_k`？** 假设 `q` 和 `k` 的每个分量独立服从均值为 `0`、方差为 `1` 的标准正态分布，那么它们的点积 `q · k = Σ q_i k_i` 的均值仍为 `0`，但 **方差会随维度线性放大到 `d_k`**（标准差放大到 `√d_k`）！当 `d_k = 128` 或 `4096` 时，未缩放的点积动辄达到 `±60`，送入 Softmax 后概率分布会坍缩成极端的 `[0, 0, 1, 0]`，导致 **Softmax 饱和、梯度趋近于零**。除以 `√d_k` 恰好把点积方差重新拉回 `1`！'
            },
            {
              type: 'code',
              lang: 'python',
              title: '用代码验证：为什么 Attention 必须除以 sqrt(d_k)？（方差爆炸实验）',
              content: `import numpy as np

rng = np.random.default_rng(0)

for d_k in [16, 128, 1024]:
    # 采样 10,000 对独立标准正态向量 q, k ~ N(0, 1)
    q = rng.standard_normal((10000, d_k))
    k = rng.standard_normal((10000, d_k))

    raw_dots = np.sum(q * k, axis=1)
    scaled_dots = raw_dots / np.sqrt(d_k)

    # 观察未缩放与缩放后送入 Softmax 的最大概率（越接近 1 越饱和、梯度越消失）
    sample_raw = raw_dots[:10]
    sample_scaled = scaled_dots[:10]
    p_raw = np.exp(sample_raw - sample_raw.max())
    p_raw /= p_raw.sum()
    p_scaled = np.exp(sample_scaled - sample_scaled.max())
    p_scaled /= p_scaled.sum()

    print(f"d_k={d_k:4d} | 未缩放 Var={raw_dots.var():7.1f}, Softmax最大概率={p_raw.max():.4f}"
          f" | 缩放后 Var={scaled_dots.var():.2f}, Softmax最大概率={p_scaled.max():.4f}")`
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、矩阵乘法的真正直觉：空间线性变换与神经网络 Batch 投影',
          blocks: [
            {
              type: 'text',
              content: '传统线代课本教大家“左行乘右列”，让你算得晕头转向却不知道自己在算什么。按照 3Blue1Brown 的几何直觉：**一个矩阵 `W ∈ R^(D_in × D_out)` 就是一个“空间变形函数”**，它把输入空间中的点进行旋转、拉伸、剪切或降维/升维投影。\n\n在深度学习中，全连接层（Linear / MLP）的标准公式是 `Y = XW + b`，我们可以从**三个视角**同时理解它：'
            },
            {
              type: 'list',
              ordered: true,
              title: '理解矩阵乘法 Y = XW 的三大工程视角',
              items: [
                '**行视角（样本特征投影）**：矩阵 `X` 的每一行是一个样本向量（`D_in` 维），右乘 `W` 后被投影到新的 `D_out` 维特征空间。',
                '**列视角（特征探测器打分）**：`W` 的每一列可以看作一个“语义探测器（模板）”，输出的第 `j` 列就是每个样本与第 `j` 个模板的点积响应强度。',
                '**高维 Batch 张量视角**：在 NumPy/PyTorch 中，矩阵乘法 `@` 会自动把前导维度当作批量维度广播，只对**最后两个维度**做矩阵收缩！例如 `(B, T, D_in) @ (D_in, D_out) -> (B, T, D_out)`。'
              ]
            },
            {
              type: 'diagram',
              title: '图 5-2：深度学习张量矩阵乘法“内维消除”与多头注意力形状流转图',
              content: `【1. 标准 LLM 线性投影（前导维 B, T 自动并行）】
   X : ( B ,  T ,  D_in )  @  W : ( D_in ,  D_out )  ═══►  Y : ( B ,  T ,  D_out )
                   └──────匹配消除──────┘

【2. Multi-Head Attention 批量打分（前导维 B, H 各自独立做矩阵乘）】
   Q : ( B ,  H ,  T ,  d_k )  @  K^T : ( B ,  H ,  d_k ,  T )  ═══►  Scores : ( B ,  H ,  T ,  T )
                        └─────────匹配消除─────────┘`
            },
            {
              type: 'table',
              title: '大模型与深度学习高频矩阵乘法形状速查表（Shape Cheat Sheet）',
              headers: ['网络层 / 算子', '左张量形状', '右张量形状', '输出形状', '物理语义'],
              rows: [
                ['Linear / MLP 投影', '`(B, T, D_in)`', '`(D_in, D_out)`', '`(B, T, D_out)`', '将每个 token 从 `D_in` 映射到 `D_out` 特征空间'],
                ['LM Head 词表预测', '`(B, T, D)`', '`(D, V)`', '`(B, T, V)`', '输出每个位置对 `V` 个词表 token 的未归一化 Logits'],
                ['Attention 打分 `Q Kᵀ`', '`(B, H, T, d_k)`', '`(B, H, d_k, T)`', '`(B, H, T, T)`', '计算每个头中 `T` 个 token 两两之间的注意力相关度'],
                ['Attention 加权求和', '`(B, H, T, T)`', '`(B, H, T, d_v)`', '`(B, H, T, d_v)`', '用归一化注意力权重聚合 Value 语义信息'],
                ['LoRA 低秩旁路', '`(B, T, D_in)`', '`(D_in, r) @ (r, D_out)`', '`(B, T, D_out)`', '先压缩到低维瓶颈 `r`，再升维还原（省 99% 参数）']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战：Batch 3D 矩阵投影与 np.einsum 优雅实现多头注意力打分',
              content: `import numpy as np

rng = np.random.default_rng(42)

# 1. Batch 序列投影：(B=2, T=5, D_in=64) @ (64, 128) + (128,) -> (2, 5, 128)
B, T, D_in, D_out = 2, 5, 64, 128
X = rng.standard_normal((B, T, D_in), dtype=np.float32)
W = rng.standard_normal((D_in, D_out), dtype=np.float32) * np.sqrt(2.0 / D_in)
b = np.zeros(D_out, dtype=np.float32)
Y = X @ W + b
print("Linear 投影输出形状:", Y.shape)  # (2, 5, 128)

# 2. Multi-Head Attention 打分：两种完全等价写法（@ vs einsum）
H, d_k = 4, 32
Q = rng.standard_normal((B, H, T, d_k), dtype=np.float32)
K = rng.standard_normal((B, H, T, d_k), dtype=np.float32)

# 写法 A：swapaxes 转置最后两维 + @
scores_matmul = (Q @ K.swapaxes(-2, -1)) / np.sqrt(d_k)

# 写法 B：爱因斯坦求和约定 einsum —— 维度语义一目了然，杜绝转置错轴！
scores_einsum = np.einsum("bhtd,bhsd->bhts", Q, K) / np.sqrt(d_k)

print("MHA Scores 形状:", scores_matmul.shape)  # (2, 4, 5, 5)
print("两种写法最大数值误差:", np.max(np.abs(scores_matmul - scores_einsum)))`
            },
            {
              type: 'callout',
              variant: 'tip',
              title: '💡 工程利器：爱因斯坦求和 np.einsum / torch.einsum',
              content: '当你面对 4 维、5 维张量做转置、点积、批量矩阵乘时，极易把 `.transpose(0, 2, 1, 3)` 写错顺序。`np.einsum("bhtd,bhsd->bhts", Q, K)` 直接用字母命名每个轴（`b=batch, h=head, t=query_len, s=key_len, d=head_dim`），消失在箭头右侧的字母 `d` 自动执行相乘求和，代码即文档，几乎不可能写错维度！'
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、范数（L1/L2）、正交性与归一化：防止梯度爆炸与稀疏正则化',
          blocks: [
            {
              type: 'text',
              content: '在机器学习中，我们需要一把尺子来衡量向量的“大小”或“复杂度”，这把尺子称为 **范数（Norm）**。最常用的三种 `L_p` 范数是：\n- **`L2` 范数（欧氏距离）**：`||x||₂ = √(Σ x_i²)`。平方项对大权重惩罚极重，迫使权重整体均匀变小，这就是深度学习中无处不在的 **Weight Decay（权重衰减 / 岭回归）**。\n- **`L1` 范数（曼哈顿距离）**：`||x||₁ = Σ |x_i|`。几何轮廓是有尖角的菱形，在优化过程中极易在坐标轴尖角处相切，使许多无关特征的权重**精确归零**，从而产生 **稀疏性（Sparsity / Lasso 特征选择）**。\n- **`L∞` 范数（无穷范数）**：`||x||_∞ = max |x_i|`。衡量单分量绝对值峰值，广泛用于对抗样本扰动约束与 **INT8 对称量化（AbsMax Quantization）**。'
            },
            {
              type: 'diagram',
              title: '图 5-3：为什么 L1 产生稀疏解而 L2 产生平滑小权重？（等高线几何直觉）',
              content: `    【L1 正则：菱形尖角落在坐标轴】              【L2 正则：圆形处处光滑】
                 w2                                      w2
                  │      ╭───╮                            │      ╭───╮
                 ╱╲    ╱ Loss ╲                         ╭─┴─╮  ╱ Loss ╲
                ╱  ╲──● 等高线 │   <-- 切点在 w1=0!     │   ●──┤ 等高线 │ <-- 切点 w1,w2 均非零
        ───────╱────╲──╰───╯───► w1            ─────────┼─────┼╰───╯───► w1
                ╲  ╱     (精确稀疏)                     ╰─┬─╯
                 ╲╱                                       │`
            },
            {
              type: 'table',
              title: '深度学习常见归一化（Normalization）与范数机制对比',
              headers: ['方法', '数学公式核心', '计算统计维度', '典型应用场景与工程优势'],
              rows: [
                ['L2 归一化 (Unit Norm)', '`x / ||x||₂`', '单个向量内部', 'RAG Embedding 检索：把余弦相似度转化为极速内积运算'],
                ['LayerNorm', '`(x - μ) / √(σ² + ε) * γ + β`', '每个 token 的 D 维特征', '标准 Transformer / BERT / GPT-2，不依赖 Batch Size'],
                ['RMSNorm', '`x / √(mean(x²) + ε) * γ`', '每个 token 的 D 维特征', 'LLaMA / Qwen / DeepSeek 标配：省去减均值计算，提速 10%-40% 且效果不降'],
                ['AbsMax INT8 量化', '`round(x / (||x||_∞ / 127))`', '按行/按通道或按张量', '大模型推理权重量化压缩，显存占用直降 75%']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战：手写 LayerNorm、LLaMA 同款 RMSNorm 与 INT8 AbsMax 量化',
              content: `import numpy as np

def layer_norm(x: np.ndarray, eps: float = 1e-5) -> np.ndarray:
    """标准 LayerNorm（沿最后一维做零均值单位方差归一化）"""
    mean = np.mean(x, axis=-1, keepdims=True)
    var = np.var(x, axis=-1, keepdims=True)
    return (x - mean) / np.sqrt(var + eps)

def rms_norm(x: np.ndarray, eps: float = 1e-6) -> np.ndarray:
    """LLaMA / DeepSeek 同款 RMSNorm：去掉均值中心化，只按均方根缩放"""
    rms = np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + eps)
    return x / rms

def quantize_int8_absmax(w: np.ndarray) -> tuple[np.ndarray, float]:
    """利用 L_inf 范数执行对称 INT8 量化，返回 (量化整数权重, 缩放因子)"""
    absmax = float(np.max(np.abs(w)))  # L_infinity norm
    scale = absmax / 127.0 if absmax > 0 else 1.0
    w_q = np.clip(np.round(w / scale), -127, 127).astype(np.int8)
    return w_q, scale

# 验证演示
x = np.array([[10.0, 20.0, 30.0, 40.0],
              [-2.0,  0.0,  2.0,  4.0]], dtype=np.float32)
print("LayerNorm 输出:\\n", np.round(layer_norm(x), 4))
print("RMSNorm   输出:\\n", np.round(rms_norm(x), 4))

w_fp32 = np.random.default_rng(7).standard_normal((1024, 1024)).astype(np.float32)
w_int8, scale = quantize_int8_absmax(w_fp32)
w_dequant = w_int8.astype(np.float32) * scale
print(f"FP32 占用: {w_fp32.nbytes / 1e6:.2f} MB -> INT8 占用: {w_int8.nbytes / 1e6:.2f} MB")
print(f"反量化平均重构误差 (MAE): {np.mean(np.abs(w_fp32 - w_dequant)):.5f}")`
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、特征值分解、SVD 奇异值分解与大模型 LoRA 微调的底层统一',
          blocks: [
            {
              type: 'text',
              content: '如果说线性代数有一颗皇冠上的明珠，那一定是 **奇异值分解（SVD, Singular Value Decomposition）**。特征值分解 `A v = λ v` 寻找矩阵变换中“只拉伸不旋转的本征方向”，但它只适用于**方阵**；而 SVD 将这一思想推广到了**任意形状的矩形矩阵** `W ∈ R^(m × n)`：\n\n**核心分解式：`W = U Σ Vᵀ`**\n\n几何意义极其直观：任何复杂的线性变换 `W`，都可以拆解为三步——先在输入空间做一次**正交旋转** (`Vᵀ`)，再沿各坐标轴做**纯伸缩**（对角阵 `Σ`，奇异值按降序排列 `σ₁ ≥ σ₂ ≥ ... ≥ 0`），最后在输出空间做一次**正交旋转** (`U`)。\n\n**Eckart-Young 低秩近似定理** 告诉我们一个惊人事实：只需保留前 `r` 个最大奇异值构成的低秩矩阵 `W_r = U[:, :r] @ Σ[:r, :r] @ Vᵀ[:r, :]`，就能以最小均方误差逼近原矩阵 `W`！这直接打通了 AI 两大核心技术：\n1. **PCA 主成分分析**：对去中心化的数据矩阵 `X` 做 SVD，右奇异向量 `V` 的前 `k` 行就是方差最大的主成分方向，`σ_i² / (N - 1)` 就是各主成分方差。\n2. **大模型 LoRA 微调（Low-Rank Adaptation, Hu et al., 2021）**：微软研究团队发现，预训练大模型在适配下游任务时，权重变化量 `ΔW ∈ R^(d × k)` 具有极低的**内在秩（Intrinsic Rank）**！与其更新全部 `4096 × 4096 = 1677` 万个参数，不如冻结原权重 `W₀`，只学习两个瘦长矩阵的乘积 `ΔW = B A`（`B` 形状 `(d, r)`、`A` 形状 `(r, k)`、设 `r = 16`），参数量暴降 **128 倍**！'
            },
            {
              type: 'diagram',
              title: '图 5-4：SVD 截断低秩分解 与 大模型 LoRA 微调架构的同构关系',
              content: `【SVD 低秩压缩：W ≈ U_r Σ_r V_r^T】           【LoRA 微调前向：h = W_0 x + (α/r) B(Ax)】
                                                          x (输入特征, 维度 k)
   W (d × k)       B (d × r)    A (r × k)               ┌──────────┴──────────┐
 ┌───────────┐    ┌───┐                                 ▼                     ▼
 │           │    │   │      ┌───────────┐       ┌─────────────┐       ┌────────────┐
 │  大权重阵  │ ≈  │   │  @   │  r 行瘦阵 │       │ 冻结 W_0    │       │ A (r × k)  │ 高斯初始化
 │  16.7M 参 │    │   │      └───────────┘       │ (不存梯度!) │       └─────┬──────┘
 └───────────┘    └───┘                          └──────┬──────┘             ▼  瓶颈维度 r=16
                  r=16 仅占 0.78% 参数！                │             ┌────────────┐
                                                        │             │ B (d × r)  │ 全零初始化！
   🚀 推理部署时直接合并权重：                           │             └─────┬──────┘
      W_merged = W_0 + (α / r) * (B @ A)                └────────► (+) ◄─────┘ × (α/r)
      ──► 推理零额外延迟（Zero Latency Overhead）！                 ▼
                                                              h (输出特征, 维度 d)`
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战：SVD 奇异值能量截断实验 + 模拟 LoRA 微调与推理无损权重合并',
              content: `import numpy as np

rng = np.random.default_rng(2025)

# === 实验一：SVD 低秩压缩（模拟神经网络权重变化量 ΔW 的低秩特性）===
d, k = 512, 512
# 构造一个本质秩为 8、叠加轻微噪声的权重更新矩阵 ΔW
true_B = rng.standard_normal((d, 8))
true_A = rng.standard_normal((8, k))
delta_W = true_B @ true_A + 0.05 * rng.standard_normal((d, k))

U, S, Vt = np.linalg.svd(delta_W, full_matrices=False)
energy_cumsum = np.cumsum(S ** 2) / np.sum(S ** 2)

for r in [4, 8, 16]:
    # 利用广播 (U[:, :r] * S[:r]) 替代构造对角阵 np.diag(S[:r])，更快更省内存
    W_approx = (U[:, :r] * S[:r]) @ Vt[:r, :]
    rel_err = np.linalg.norm(delta_W - W_approx) / np.linalg.norm(delta_W)
    ratio = (d * k) / (r * (d + k))
    print(f"秩 r={r:2d} | 保留能量={energy_cumsum[r-1]*100:6.2f}% | 相对误差={rel_err:.4f} | 压缩比={ratio:5.1f}x")

# === 实验二：LoRA 前向传播、零初始化安全性与推理合并 ===
W0 = rng.standard_normal((d, k), dtype=np.float32) * 0.02  # 预训练冻结权重
r, alpha = 16, 32.0
scaling = alpha / r

# 关键初始化：A 高斯随机初始化，B 全零初始化 -> 第 0 步 ΔW = BA = 0，完美保持预训练能力！
A = rng.standard_normal((r, k), dtype=np.float32) * 0.01
B = np.zeros((d, r), dtype=np.float32)

x = rng.standard_normal((4, k), dtype=np.float32)  # 4 条样本
# Step 0 验证：输出与原模型完全一致
h_base = x @ W0.T
h_lora_step0 = x @ W0.T + scaling * ((x @ A.T) @ B.T)
print("Step 0 LoRA 与基座输出最大差值:", np.max(np.abs(h_base - h_lora_step0)))  # 0.0!

# 模拟训练完成后 B 被更新为非零，部署前执行权重融合（零推理开销）
B = rng.standard_normal((d, r), dtype=np.float32) * 0.01
h_lora_separate = x @ W0.T + scaling * ((x @ A.T) @ B.T)
W_merged = W0 + scaling * (B @ A)
h_lora_merged = x @ W_merged.T
print("融合前后推理最大数值差:", np.max(np.abs(h_lora_separate - h_lora_merged)))`
            },
            {
              type: 'qa',
              items: [
                {
                  q: '面试高频追问：LoRA 为什么要把 A 设为高斯随机、B 设为全零？把 A 和 B 都设为全零行不行？',
                  a: '绝对不行！如果 `A = 0` 且 `B = 0`，根据链式法则，`∂L/∂A ∝ Bᵀ @ grad = 0`，且 `∂L/∂B ∝ grad @ Aᵀ = 0`，两个矩阵的梯度将**永远卡死在 0（对称性死锁）**，模型完全无法学习！而令 `A ~ N(0, σ²)`、`B = 0`，既保证了第 0 步时 `ΔW = B @ A = 0`（不破坏预训练模型的初始输出分布），又因为 `A ≠ 0`，第 1 步反向传播时 `B` 立即获得非零梯度，紧接着第 2 步 `A` 也获得非零梯度，训练顺利启动。'
                },
                {
                  q: '原理追问：PCA 主成分分析与 SVD 奇异值分解到底是什么关系？为什么 sklearn 的 PCA 底层直接调 SVD 而不算协方差矩阵？',
                  a: '对已去中心化的数据矩阵 `X`（形状 `(N, D)`），其协方差矩阵为 `C = (Xᵀ @ X) / (N - 1)`。若对 `X` 做 SVD：`X = U Σ Vᵀ`，代入得 `C = V @ (Σ² / (N - 1)) @ Vᵀ`！可见 `V` 的列就是协方差矩阵的特征向量（主成分方向），`σ_i² / (N - 1)` 就是特征值。工程上直接对 `X` 做 SVD 有两大优势：（1）避免显式构造 `D × D` 的 `Xᵀ @ X`（当特征维 `D` 很大时内存爆炸）；（2）直接求 `Xᵀ @ X` 会使矩阵条件数平方，导致极小特征值严重丢失浮点精度，而 SVD 数值稳定性远胜前者。'
                },
                {
                  q: '实战追问：为什么矩阵乘法结合律 `(x @ A.T) @ B.T` 比先算 `x @ (B @ A).T` 快得多？',
                  a: '计算量（FLOPs）相差悬殊！设输入 `x` 为 `(N, 4096)`，`A` 为 `(16, 4096)`，`B` 为 `(4096, 16)`。按 `(x @ A.T) @ B.T` 先降维到 16 再升维，乘加次数为 `N × 4096 × 16 + N × 16 × 4096 = 131,072 × N`；而如果训练时每步先算 `B @ A` 得到 `4096 × 4096` 矩阵再乘 `x`，仅构造 `B @ A` 就要 `2.68e8` 次运算，外加 `16.7M × N`，完全丧失低秩加速意义！只有在训练结束、上线推理前，才一次性离线合并 `W_merged = W0 + (alpha / r) * (B @ A)`。'
                }
              ]
            }
          ]
        }
      ]
    },

    // =========================================================================
    // Chapter 6: Calculus, Backprop, MLE, Cross-Entropy & KL Divergence
    // =========================================================================
    {
      id: 'calculus-prob-intuition',
      title: '6. 微积分与概率信息论：梯度、链式法则、交叉熵与 KL 散度',
      difficulty: '中级',
      readTime: '35 分钟',
      summary: '用梯度下降与计算图吃透反向传播的链式法则；通过最大似然估计（MLE）一举证明“为什么回归用 MSE、分类与大模型用交叉熵”；深度剖析信息熵、困惑度（PPL）与 RLHF/GRPO 赖以生存的 KL 散度惩罚。',
      tags: ['微积分', '梯度下降', '链式法则', 'MLE', '交叉熵', 'KL散度'],
      books: ['《动手学深度学习 (d2l.ai)》Ch.2.4-2.6', '《3Blue1Brown Essence of Calculus》& 神经网络系列'],
      enterpriseContext: '如果你不懂梯度方向与链式法则，就无法定位深层网络的梯度消失/爆炸；如果你不理解交叉熵与 KL 散度的本质，在微调 LLM 或训练 RLHF/GRPO 时，面对“初始 Loss 应该是多少”、“模型出现 Reward Hacking 乱吐胡话怎么调 β 系数”将束手无策。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、导数、偏导与梯度：高维地形中的“最速下山指南针”',
          blocks: [
            {
              type: 'text',
              content: '忘掉微积分考卷上繁琐的积分技巧！AI 训练真正用到的微积分核心只有一句话：**导数衡量局部敏感度**——“如果我把权重 `w` 轻轻拨动一个微小量 `+ε`，损失函数 `L` 会跟着变动多少倍？”\n\n当模型拥有成百上千亿个参数 `w = [w₁, w₂, ..., wₙ]ᵀ` 时，我们对每个参数求偏导并拼成一个向量，就得到了 **梯度向量（Gradient）**：`∇_w L = [∂L/∂w₁, ∂L/∂w₂, ..., ∂L/∂wₙ]ᵀ`。\n\n**为什么更新参数时必须减去梯度（`-η · ∇L`），而不是加上梯度？** 用上一章刚学的点积一眼就能证明：沿任意单位方向 `u` 迈出一小步时，损失函数的变化率（方向导数）为 `D_u L = ∇L · u = ||∇L|| cos(θ)`。当 `θ = 0°`（沿 `+∇L` 方向）时 `cos(θ) = +1`，损失**上升最快（最陡上坡）**；当 `θ = 180°`（沿 **`-∇L`** 方向）时 `cos(θ) = -1`，损失**下降最快（最陡下坡）**！\n\n这就是驱动整个深度学习时代的 **梯度下降（Gradient Descent）** 核心迭代公式：`w_{t+1} = w_t - η · ∇_w L(w_t)`。'
            },
            {
              type: 'diagram',
              title: '图 6-1：学习率 η 决定生死 —— 龟速收敛 vs 稳健下山 vs 震荡发散',
              content: `    Loss L(w)
      ▲  ╲                      ╱        ● 学习率 η 过小：原地挪步，耗尽算力难收敛
      │   ╲     ●(1)──►●(3)    ╱         ● 学习率 η 适中：顺着 -∇L 稳健滑入谷底 w*
      │    ╲      ╲    ╱      ╱          ● 学习率 η 过大：一步跨过谷底，左右横跳越蹦越高 → NaN！
      │     ╲   ●(2)  ●(4)   ╱
      │      ╲   ╲  ╱       ╱    ◀── 步子太大，触发震荡发散！
      │       ╲   ★(w*)    ╱     ◀── 极小值谷底：此处梯度 ∇L(w*) = 0
      └────────┴──┴───────┴────► 参数 w`
            },
            {
              type: 'lab-link',
              labId: 'grad-descent',
              title: '打开 AI 交互实验室：梯度下降与优化器模拟器',
              desc: '拖动学习率滑块，直观感受导数、梯度方向与震荡发散'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战：手写梯度下降对比三种学习率 + 数值中心差分校验解析梯度',
              content: `import numpy as np

# 构造一个狭长峡谷形的二维损失函数（深度神经网络 Loss 地形的经典缩影）
# L(w1, w2) = 0.5 * w1^2 + 5.0 * w2^2
def loss_fn(w: np.ndarray) -> float:
    return float(0.5 * w[0] ** 2 + 5.0 * w[1] ** 2)

def grad_analytical(w: np.ndarray) -> np.ndarray:
    """解析梯度：[∂L/∂w1, ∂L/∂w2] = [w1, 10*w2]"""
    return np.array([w[0], 10.0 * w[1]], dtype=np.float64)

def grad_numerical(f, w: np.ndarray, eps: float = 1e-6) -> np.ndarray:
    """中心差分数值梯度校验（手写反向传播时的终极验算工具）"""
    grad = np.zeros_like(w)
    for i in range(len(w)):
        w_plus, w_minus = w.copy(), w.copy()
        w_plus[i] += eps
        w_minus[i] -= eps
        grad[i] = (f(w_plus) - f(w_minus)) / (2 * eps)
    return grad

# 1. 梯度校验：解析梯度 vs 数值梯度
w_test = np.array([3.0, -2.0])
diff = np.max(np.abs(grad_analytical(w_test) - grad_numerical(loss_fn, w_test)))
print(f"解析梯度与数值梯度最大偏差: {diff:.2e} (小于 1e-7 即证明求导无误!)")

# 2. 对比三种学习率在 15 步迭代后的表现
for lr in [0.01, 0.15, 0.22]:
    w = np.array([4.0, 2.0])
    for _ in range(15):
        w = w - lr * grad_analytical(w)
    status = "发散💥" if loss_fn(w) > 100 else ("稳健收敛✅" if loss_fn(w) < 1.0 else "偏慢🐢")
    print(f"lr={lr:4.2f} -> 15步后 w={np.round(w, 3)}, Loss={loss_fn(w):10.4f} [{status}]")`
            },
            {
              type: 'callout',
              variant: 'info',
              title: '🧭 为什么上面 lr=0.22 就发散了？',
              content: '因为峡谷在 `w2` 方向的曲率（二阶导数）高达 `10`，梯度下降的稳定性临界条件是 `η < 2 / L_max = 2 / 10 = 0.20`！当 `lr=0.22` 时，虽然 `w1` 方向依然稳健缩小，但 `w2` 方向每步乘以 `(1 - 10 × 0.22) = -1.2`，正负交替且指数放大！这正是后续需要 **Momentum（动量）** 和 **Adam 自适应学习率** 的核心动机。'
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、链式法则与反向传播（Backpropagation）：计算图的上游梯度接力',
          blocks: [
            {
              type: 'text',
              content: '一个 700 亿参数的大模型本质上就是上百层函数的嵌套复合：`L = f_n(... f_2(f_1(x; W_1); W_2) ...)`。怎么在极短时间内一次性算出 Loss 对全部 700 亿个参数的偏导数？答案就是 **微积分链式法则（Chain Rule）** 与 **反向传播算法（Backpropagation）**：\n\n**链式接力公式：`∂L/∂w = (∂L/∂z) × (∂z/∂w)` = 上游传回的梯度 × 当前节点的局部导数**\n\n可以把反向传播想象成一场从 Loss 终点向输入起点反向奔跑的**梯度接力赛**：每个计算节点在前向传播（Forward）时顺手缓存自己的输入/激活值；等到反向传播（Backward）时，只需接过下游传回的 `grad_out`，乘以自己的局部导数，再传给上游即可！'
            },
            {
              type: 'diagram',
              title: '图 6-2：单个神经元计算图 —— 前向缓存激活值 vs 反向链式求导全过程',
              content: `给定样本: x=2.0, w=0.5, b=-0.5, 目标 y=1.0；函数: z = w*x + b, a = ReLU(z), L = 0.5*(a - y)^2

【前向传播 Forward (从左到右，保存中间激活值 z, a 供反向使用)】
  x=2.0 ──┐
          ├──► ( * ) ─► u=1.0 ──► ( + ) ─► z=0.5 ──► [ ReLU ] ─► a=0.5 ──► [ MSE ] ─► L=0.125
  w=0.5 ──┘              b=-0.5 ──┘                                         y=1.0 ──┘

【反向传播 Backward (从右到左，逐节点乘以局部导数)】
  ∂L/∂w = ∂L/∂u * x    ∂L/∂u = -0.5    ∂L/∂z = -0.5 * 1    ∂L/∂a = (a - y)    ∂L/∂L = 1.0
        = (-0.5)*2.0       ◄────────       ◄────────────       ◄──────────       ◄─────
        = -1.0  (负梯度! 说明增大 w 可降低 Loss)
  ∂L/∂b = ∂L/∂z * 1 = -0.5`
            },
            {
              type: 'text',
              content: '看懂上面这张计算图，你就立刻打通了深度学习工程中的**两大硬核常识**：\n1. **为什么大模型训练显存占用远超推理（约 4-6 倍）？** 推理只需要前向传播，算完一层就能释放中间张量；而训练为了执行反向传播，必须把每一层的**前向中间激活值（Activations）**全部缓存在 GPU 显存中！当显存告急时，开启 **Gradient Checkpointing（梯度检查点）** 就是用“丢弃中间激活、反向时重算”来换显存。\n2. **为什么早期深层网络用 Sigmoid 会发生梯度消失，而 ReLU + 残差连接彻底解决了深度瓶颈？** 因为 Sigmoid 导数最大值只有 `0.25`，20 层连乘后梯度衰减为 `0.25^20 ≈ 9e-13` 直接归零！而 ReLU 在 `z > 0` 处局部导数恒为 `1`，ResNet/Transformer 的残差连接 `y = x + F(x)` 更是在反向传播时提供了一条 `∂y/∂x = 1 + ∂F/∂x` 的“梯度高速公路”！'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战：40 行纯 NumPy 手写两层 MLP 前向与反向传播，并用数值梯度验算',
              content: `import numpy as np

rng = np.random.default_rng(123)
N, D_in, H, D_out = 8, 4, 6, 1
X = rng.standard_normal((N, D_in))
y = rng.standard_normal((N, D_out))
W1 = rng.standard_normal((D_in, H)) * 0.5
b1 = np.zeros((1, H))
W2 = rng.standard_normal((H, D_out)) * 0.5
b2 = np.zeros((1, D_out))

def forward(X, W1, b1, W2, b2):
    z1 = X @ W1 + b1               # (N, H)
    a1 = np.maximum(0.0, z1)       # ReLU 激活
    y_hat = a1 @ W2 + b2           # (N, D_out)
    loss = 0.5 * np.mean((y_hat - y) ** 2)
    cache = (X, z1, a1, y_hat)
    return loss, cache

def backward(cache, W2):
    X, z1, a1, y_hat = cache
    N = X.shape[0]
    # 1. 输出层 MSE 梯度：∂L/∂y_hat = (y_hat - y) / N
    d_yhat = (y_hat - y) / N                 # (N, D_out)
    dW2 = a1.T @ d_yhat                      # (H, D_out)
    db2 = np.sum(d_yhat, axis=0, keepdims=True)

    # 2. 穿过第二层线性投影与 ReLU 门控
    da1 = d_yhat @ W2.T                      # (N, H)
    dz1 = da1 * (z1 > 0).astype(np.float64)  # ReLU 局部导数：z1>0 为 1，否则为 0

    # 3. 第一层参数梯度
    dW1 = X.T @ dz1                          # (D_in, H)
    db1 = np.sum(dz1, axis=0, keepdims=True)
    return dW1, db1, dW2, db2

# 运行前向 + 反向，并用中心差分验算 W1 的每个元素梯度！
loss, cache = forward(X, W1, b1, W2, b2)
dW1, db1, dW2, db2 = backward(cache, W2)

eps = 1e-6
num_dW1 = np.zeros_like(W1)
for i in range(W1.shape[0]):
    for j in range(W1.shape[1]):
        W1[i, j] += eps
        l_plus, _ = forward(X, W1, b1, W2, b2)
        W1[i, j] -= 2 * eps
        l_minus, _ = forward(X, W1, b1, W2, b2)
        W1[i, j] += eps
        num_dW1[i, j] = (l_plus - l_minus) / (2 * eps)

print(f"前向 Loss = {loss:.6f}")
print(f"手写反向传播 dW1 与数值梯度最大绝对误差 = {np.max(np.abs(dW1 - num_dW1)):.2e}")`
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、概率分布与最大似然估计（MLE）：彻底打通 MSE 与交叉熵的底层起源',
          blocks: [
            {
              type: 'text',
              content: '很多初学者背下了“回归问题用 MSE 均方误差，分类和大语言模型用交叉熵（Cross-Entropy）”，却从未追问：**为什么？凭什么不是倒过来用？**\n\n答案藏在统计学的基石思想——**最大似然估计（MLE, Maximum Likelihood Estimation）** 中。MLE 的哲学朴素到极致：**既然观测数据 `(x_i, y_i)` 已经真实发生了，那么最佳模型参数 `θ` 就应当让这批数据出现的联合概率（似然度）达到最大！**\n\n`θ_MLE = argmax Π P(y_i | x_i; θ) = argmin Σ (-log P(y_i | x_i; θ))`\n\n注意这里为什么要取负对数（**Negative Log-Likelihood, NLL**）？两大神效：（1）把成千上万个小于 1 的概率连乘（极易浮点下溢成 `0.0`）变成了数值稳定的**加法求和**；（2）将“最大化概率”自然转化为优化器习惯的“最小化损失函数”。\n\n现在，只需对 `P(y | x; θ)` 套入不同的概率分布假设，两大经典损失函数就会如魔法般自动涌现：\n1. **假设标签服从高斯分布（正态噪声）`y ~ N(ŷ, σ²)`**：对密度函数 `(1 / √(2πσ²)) · exp(-(y - ŷ)² / (2σ²))` 取负对数，得到 `(y - ŷ)² / (2σ²) + Const`。丢掉与参数无关的常数项，**最小化高斯 NLL 就完全等价于最小化 MSE 均方误差**！（同理，如果假设误差服从长尾拉普拉斯分布，推出来的就是对异常点更鲁棒的 **MAE / L1 Loss**！）\n2. **假设标签服从类别分布（Categorical，如图像分类或 LLM 预测下一个 Token）**：模型经 Softmax 输出词表上每个类别的概率 `p_k = P(y=k | x; θ)`，真实标签采用 One-Hot 编码 `y_k ∈ {0, 1}`，取负对数似然得到 `-log P(y_true | x; θ) = -Σ y_k log(p_k)`——这**恰好就是交叉熵损失（Cross-Entropy Loss）**！也就是说，大语言模型预训练海量的 Next-Token Prediction，本质上就是在全人类语料上做超大规模最大似然估计！'
            },
            {
              type: 'table',
              title: 'MLE 统一视角：分布假设如何唯一决定深度学习损失函数',
              headers: ['概率分布假设 P(y|x)', '负对数似然 -log P(y|x)', '对应经典 Loss 函数', '典型 AI 任务与特性'],
              rows: [
                ['高斯分布 `N(ŷ, σ²)`', '`(y - ŷ)² / (2σ²) + C`', 'MSE (L2 Loss)', '房价预测、回归、Diffusion 噪声预测；对大离群点敏感'],
                ['拉普拉斯分布 `Laplace(ŷ, b)`', '`|y - ŷ| / b + C`', 'MAE (L1 Loss)', '含重度离群异常值的回归任务，梯度恒定更鲁棒'],
                ['伯努利分布 `Bernoulli(p)`', '`-[y log p + (1-y) log(1-p)]`', 'Binary Cross-Entropy (BCE)', '广告点击率（CTR）预估、垃圾邮件/风控二分类'],
                ['类别分布 `Categorical(p)`', '`-log p_{y_true}`', 'Cross-Entropy Loss', 'ImageNet 多分类、GPT/LLaMA 下一个词元预测']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战：用 Log-Sum-Exp 技巧实现工业级数值稳定的 Cross-Entropy（等价于 PyTorch F.cross_entropy）',
              content: `import numpy as np

def cross_entropy_from_logits(logits: np.ndarray, targets: np.ndarray) -> float:
    """
    从原始 Logits 直接计算平均交叉熵损失（不显式调用 log(softmax(x))，避免 log(0)=-inf！）
    logits : (N, V) 未归一化得分
    targets: (N,)   真实类别整型索引，取值 0..V-1
    公式推导: -log(exp(z_y) / sum_j exp(z_j)) = log(sum_j exp(z_j - m)) + m - z_y
    """
    m = np.max(logits, axis=-1, keepdims=True)                       # (N, 1)
    log_sum_exp = np.log(np.sum(np.exp(logits - m), axis=-1)) + m.squeeze(-1)  # (N,)
    target_logits = logits[np.arange(len(targets)), targets]         # 花式索引取真实类得分
    nll = log_sum_exp - target_logits                                # 每个样本的负对数似然
    return float(np.mean(nll))

# 模拟一个词表大小为 5 的 Next-Token Prediction 批次（3 个位置）
logits = np.array([
    [100.0, 102.0,  99.0,  95.0,  90.0],  # 预测正确（第 1 类最高），且数值极大测试稳定性
    [  0.1,   0.2,   0.1,   0.1,   0.1],  # 几乎均匀瞎猜（loss 应接近 ln(5) ≈ 1.609）
    [ -5.0,  -5.0,  10.0,  -5.0,  -5.0],  # 极度自信却猜错（若真实为第 0 类，loss 惩罚极大！）
], dtype=np.float32)
targets = np.array([1, 2, 0])

print("总平均 Cross-Entropy Loss:", round(cross_entropy_from_logits(logits, targets), 4))
for i in range(3):
    single_ce = cross_entropy_from_logits(logits[i:i+1], targets[i:i+1])
    print(f"  样本 {i}: CE Loss = {single_ce:.4f} | 对应困惑度 PPL = {np.exp(single_ce):.2f}")`
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🏢 为什么 PyTorch/JAX 永远推荐直接传 logits 进 F.cross_entropy，而严禁自己先 Softmax 再 log？',
              content: '当你先算 `p = softmax(logits)` 再算 `-np.log(p)` 时，哪怕某错误类别的 logit 比最大值小 90，在 `float32` 中 `exp(-90)` 已经下溢截断为 `0.0`，随后的 `log(0.0)` 立刻产出 `-inf`，反向梯度变成 `NaN` 炸毁整个训练！而融合算子 `log_softmax`（即上面代码中的 Log-Sum-Exp 技巧）直接算出对数概率 `z - m - log(sum(exp(z - m)))`，永远不会发生下溢成 0 的灾难。'
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、信息论四大金刚：信息熵、交叉熵、困惑度（PPL）与 KL 散度（RLHF 命脉）',
          blocks: [
            {
              type: 'text',
              content: '克劳德·香农（Claude Shannon）创立的信息论，给了我们衡量“不确定性”和“两个概率分布有多像”的终极工具。只需抓住 **信息量（惊奇度）** 这一根绳子，四大核心概念一串全通：\n\n- **自信息量 `I(x) = -log P(x)`**：越罕见的事件，蕴含的信息量（惊奇度）越大；必然发生的事件（`P = 1`）信息量为 `0`。\n- **信息熵（Entropy）`H(P) = -Σ P(x) log P(x)`**：真实分布 `P` 的平均惊奇度，代表了**理论压缩极限（最优平均编码长度）**。越均匀随机的分布，熵越大。\n- **交叉熵（Cross-Entropy）`H(P, Q) = -Σ P(x) log Q(x)`**：当我们不知道真实分布 `P`，只能用模型预测分布 `Q` 去给来自 `P` 的数据编码时所需的平均长度。必然满足 `H(P, Q) ≥ H(P)`。\n- **KL 散度（相对熵）`D_KL(P || Q) = H(P, Q) - H(P) = Σ P(x) log(P(x) / Q(x)) ≥ 0`**：用近似分布 `Q` 替代真实分布 `P` 所付出的**额外信息代价**！当且仅当 `Q = P` 时，KL 散度为 `0`。\n- **困惑度（Perplexity, PPL）`PPL = exp(H(P, Q))`**：大语言模型最直观的体检指标！若一个 LLM 在测试集上的交叉熵 Loss 为 `2.30`，那么 `PPL = exp(2.30) ≈ 10`，直白地说就是：**模型每预测下一个词，其迷茫程度相当于在 10 个等可能候选词中抓阄**！'
            },
            {
              type: 'diagram',
              title: '图 6-3：交叉熵 = 固定信息熵 + KL 散度，以及 KL 惩罚如何拯救 RLHF/GRPO',
              content: `【1. 监督训练恒等式】
   Cross-Entropy H(P, Q)  =  Entropy H(P)  +  KL Divergence D_KL(P || Q)
                             └── 真实数据固有熵 ──┘  └── 梯度下降真正在缩小的差距！──┘
                                 (对参数 θ 为常数)

【2. RLHF / PPO / GRPO 大模型对齐目标函数（为什么必须加 KL 惩罚？）】
   Maximize:   R_total(x, y)  =  RewardModel(x, y)   -   β · D_KL( π_θ(y|x) || π_ref(y|x) )
                                 └── 追求高分奖励 ──┘     └── 橡皮筋拉力：禁止偏离基座语言能力！──┘

   ⚠️ 若 β = 0（无 KL 约束）：策略模型 π_θ 发现奖励模型漏洞，疯狂输出无意义高频词刷分（Reward Hacking）！
   ✅ 若 β 适中（如 0.01~0.1）：模型在保持流畅自然语言分布的前提下，稳步向人类偏好对齐！`
            },
            {
              type: 'text',
              content: '要特别注意 KL 散度的一个反直觉性质：**它不是对称的距离度量！`D_KL(P || Q) ≠ D_KL(Q || P)`**。\n- **前向 KL `D_KL(P || Q)`（均值覆盖 / Mode-Covering）**：因为权重是 `P(x)`，只要真实分布 `P(x) > 0` 的地方，`Q(x)` 绝不敢给 `0`（否则 `log(P/0) → +∞`），迫使 `Q` 覆盖 `P` 的所有峰（这就是监督学习 MLE 与知识蒸馏中常用的形式）。\n- **反向 KL `D_KL(Q || P)`（聚焦众数 / Mode-Seeking）**：权重是 `Q(x)`，只要参考分布 `P(x) ≈ 0` 的地方，`Q(x)` 必须迅速压成 `0`，于是 `Q` 倾向于锁定在 `P` 的某一个高概率高质量峰内（这正是变分推断与 RLHF 中约束策略分布 `π_θ` 不敢胡言乱语的数学原理！）。'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战：计算信息熵、交叉熵、PPL、前向/反向 KL 散度不对称性与 RLHF Token 级 KL 惩罚',
              content: `import numpy as np

def entropy(p: np.ndarray, eps: float = 1e-12) -> float:
    return float(-np.sum(p * np.log(p + eps)))

def cross_entropy(p: np.ndarray, q: np.ndarray, eps: float = 1e-12) -> float:
    return float(-np.sum(p * np.log(q + eps)))

def kl_divergence(p: np.ndarray, q: np.ndarray, eps: float = 1e-12) -> float:
    """计算 D_KL(P || Q) = sum P(x) * log(P(x) / Q(x))"""
    return float(np.sum(p * np.log((p + eps) / (q + eps))))

# 1. 验证 H(P, Q) == H(P) + D_KL(P || Q) 与不对称性
P = np.array([0.70, 0.20, 0.09, 0.01])   # 真实分布（或教师模型分布）
Q = np.array([0.40, 0.40, 0.15, 0.05])   # 预测分布（或学生模型分布）

H_p = entropy(P)
CE_pq = cross_entropy(P, Q)
KL_fwd = kl_divergence(P, Q)   # Forward KL: D_KL(P || Q)
KL_rev = kl_divergence(Q, P)   # Reverse KL: D_KL(Q || P)

print(f"信息熵 H(P)            = {H_p:.4f} nats")
print(f"交叉熵 H(P, Q)         = {CE_pq:.4f} nats | PPL = {np.exp(CE_pq):.2f}")
print(f"H(P) + D_KL(P || Q)    = {H_p + KL_fwd:.4f} nats (与交叉熵完全一致!)")
print(f"前向 KL D_KL(P || Q)   = {KL_fwd:.4f}  vs  反向 KL D_KL(Q || P) = {KL_rev:.4f} (不对称!)")

# 2. 模拟 RLHF/GRPO 中的 Token 级 KL 惩罚项（使用 Schulman 低方差无偏估计 k3 近似）
# 已知策略模型与参考模型在已生成 token 上的对数概率 log_pi, log_ref
log_pi  = np.array([-0.2, -0.5, -3.2, -0.1])   # 当前训练策略输出 log p
log_ref = np.array([-0.25, -0.4, -0.6, -0.12]) # 冻结 SFT 参考模型 log p
log_ratio = log_ref - log_pi
# GRPO 标配非负无偏 KL 估计器: exp(log_ref - log_pi) - (log_ref - log_pi) - 1 >= 0
kl_k3 = np.exp(log_ratio) - log_ratio - 1.0
beta = 0.04
print("各 Token 处 GRPO KL 估计值:", np.round(kl_k3, 4))
print("Token 2 严重偏离基座分布，受到的 KL 惩罚:", round(float(beta * kl_k3[2]), 4))`
            },
            {
              type: 'qa',
              items: [
                {
                  q: '核心推导追问：为什么监督学习最小化交叉熵 `H(P, Q)` 等价于最小化 KL 散度 `D_KL(P || Q)`？',
                  a: '因为 `H(P, Q) = H(P) + D_KL(P || Q)`。在监督学习中，真实数据分布 `P` 由训练集固定，其自身信息熵 `H(P)` 不含任何模型参数 `θ`，求梯度时 `∇_θ H(P) = 0`。因此 `∇_θ H(P, Q_θ) = ∇_θ D_KL(P || Q_θ)`，两者产生完全相同的梯度下降轨迹！'
                },
                {
                  q: '面试高频追问：一个词表大小为 100,000 的大语言模型，在随机初始化的第 0 步刚开始训练时，正常的初始 Cross-Entropy Loss 应该大约是多少？',
                  a: '随机初始化的最后一层 logits 近似相等，经过 Softmax 后对 100,000 个词几乎输出均匀分布 `p_k ≈ 1 / 100,000`。此时交叉熵 Loss 应当非常接近 `ln(100,000) ≈ 11.51`（对应困惑度 `PPL ≈ 100,000`）。这是大模型预训练极其有用的 **Sanity Check（健康自检）**：如果第 0 步 Loss 远高于 11.51（如 25.0），说明权重初始化方差过大导致 Softmax 盲目过度自信；如果上来就远低于 11.51，务必排查是不是训练标签错位或发生了未来 Token 泄露！'
                },
                {
                  q: '前沿对齐追问：为什么 DeepSeek-R1 等 GRPO 算法使用 `exp(log_ref - log_pi) - (log_ref - log_pi) - 1` 来估计 KL 散度，而不是直接用 `log_pi - log_ref`？',
                  a: '单样本蒙特卡洛估计 `k1 = log_pi - log_ref` 虽然数学期望等于 `D_KL(π || π_ref)`，但在单条样本上可能是**负数**且方差极大，容易引起 RL 训练震荡。John Schulman 提出的 **`k3` 估计器** `r - log(r) - 1`（其中 `r = π_ref / π_θ`）利用基本不等式 `exp(x) - x - 1 ≥ 0`，保证在每一个样本上都**严格非负**、数学期望依然精确无偏且方差显著更低，因此成为 GRPO 等现代 RL 对齐框架的标准实现。'
                }
              ]
            }
          ]
        }
      ]
    }
  ],

  // =========================================================================
  // 16 Hands-on Exercises (6 code + 4 scenario + 3 single + 3 multi)
  // =========================================================================
  exercises: [
    // --- Chapter 4 Exercises (01 - 06) ---
    {
      id: 'ai-ex-p1-01',
      chapterId: 'python-numpy-foundation',
      type: 'single',
      difficulty: '入门',
      tags: ['NumPy', 'Broadcasting', '张量形状'],
      source: '《动手学深度学习》Ch.2.1 + 工程高频题',
      question: '在 NumPy 中，已知数组 `A.shape == (4, 1, 5)`，数组 `B.shape == (3, 5)`。执行 `C = A + B` 后，`C.shape` 是多少？',
      options: [
        '`(4, 3, 5)`',
        '`(4, 1, 5)`',
        '`(3, 5)`',
        '抛出 `ValueError`：维度数不匹配无法广播'
      ],
      answer: 0,
      hint: '严格执行“右对齐补 1”规则：先在维度较少的 `B` 左侧补 `1`，再逐轴取最大值。',
      explanation: '按广播三法则：1）右对齐并在左侧补 1，使 `B` 变为 `(1, 3, 5)`；2）逐轴检查：`4` 与 `1` 兼容得 `4`，`1` 与 `3` 兼容得 `3`，`5` 与 `5` 相等得 `5`；3）输出形状为 `(4, 3, 5)`。'
    },
    {
      id: 'ai-ex-p1-02',
      chapterId: 'python-numpy-foundation',
      type: 'code',
      difficulty: '中级',
      tags: ['NumPy', 'Softmax', '数值稳定性', 'Broadcasting'],
      source: 'AI 编程实战核心算子题',
      question: '为了防止 `np.exp(x)` 在大数值 logits 上溢出产生 `inf/NaN`，请补全下方数值稳定 Softmax 函数中的 `___` 处代码（要求沿最后一个维度 `axis=-1` 计算最大值，并保持可广播的形状）。',
      code: `import numpy as np

def stable_softmax(x: np.ndarray) -> np.ndarray:
    shifted = x - ___
    exp_x = np.exp(shifted)
    return exp_x / np.sum(exp_x, axis=-1, keepdims=True)`,
      codeLang: 'python',
      placeholder: '输入沿 axis=-1 求最大值且保持维度的 NumPy 表达式...',
      acceptedAnswers: [
        'np.max(x, axis=-1, keepdims=True)',
        'x.max(axis=-1, keepdims=True)',
        'np.amax(x, axis=-1, keepdims=True)'
      ],
      solutionCode: `import numpy as np

def stable_softmax(x: np.ndarray) -> np.ndarray:
    shifted = x - np.max(x, axis=-1, keepdims=True)
    exp_x = np.exp(shifted)
    return exp_x / np.sum(exp_x, axis=-1, keepdims=True)`,
      hint: '使用 `np.max` 或 `x.max`，必须同时传入 `axis=-1` 和 `keepdims=True`，否则降维后无法正确广播！',
      explanation: '利用 Softmax 的平移不变性，减去沿最后一维的最大值后，所有指数输入均 `<= 0`，最大值 `exp(0) = 1`，彻底杜绝上溢和除零。其中 `keepdims=True` 至关重要：若省略它，二维 `(B, V)` 矩阵求 max 会变成 `(B,)`，相减时会触发形状错误或方阵误广播。'
    },
    {
      id: 'ai-ex-p1-03',
      chapterId: 'python-numpy-foundation',
      type: 'code',
      difficulty: '中级',
      tags: ['NumPy', 'Cosine Similarity', '向量化', 'L2范数'],
      source: 'RAG 向量检索引擎手撕题',
      question: '已知文档向量矩阵 `X` 的形状为 `(N, D)`，我们要将每一行向量按自身 L2 范数单位化以计算余弦相似度。请补全 `norms = ___`，使得 `X / (norms + 1e-8)` 按行正确广播（写出一条向量化表达式，勿写循环）。',
      code: `import numpy as np

def l2_normalize_rows(X: np.ndarray) -> np.ndarray:
    # X.shape == (N, D)，需要每行的 L2 范数，形状为 (N, 1)
    norms = ___
    return X / (norms + 1e-8)`,
      codeLang: 'python',
      placeholder: '例如 np.linalg.norm(...)',
      acceptedAnswers: [
        'np.linalg.norm(X, axis=1, keepdims=True)',
        'np.linalg.norm(X, axis=-1, keepdims=True)',
        'np.sqrt(np.sum(X ** 2, axis=1, keepdims=True))',
        'np.sqrt(np.sum(X ** 2, axis=-1, keepdims=True))',
        'np.sqrt((X ** 2).sum(axis=1, keepdims=True))',
        'np.sqrt((X ** 2).sum(axis=-1, keepdims=True))'
      ],
      solutionCode: `import numpy as np

def l2_normalize_rows(X: np.ndarray) -> np.ndarray:
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    return X / (norms + 1e-8)`,
      hint: '可以调用 `np.linalg.norm(X, axis=..., keepdims=True)`，或手写 `np.sqrt(np.sum(X ** 2, axis=1, keepdims=True))`。',
      explanation: '`np.linalg.norm(X, axis=1, keepdims=True)` 沿特征轴计算每条样本的欧氏长度并保留 `(N, 1)` 形状，随后与 `(N, D)` 的 `X` 沿列广播相除。加上 `1e-8` 防止全零向量除零产生 `NaN`。单位化后的矩阵直接执行 `X_norm @ X_norm.T` 即可一步得到全量余弦相似度矩阵。'
    },
    {
      id: 'ai-ex-p1-04',
      chapterId: 'python-numpy-foundation',
      type: 'multi',
      difficulty: '中级',
      tags: ['NumPy', 'View vs Copy', 'Strides', 'bfloat16'],
      source: '企业 AI 工程底层笔试题',
      question: '关于 NumPy 的内存模型、`strides`、视图/拷贝与浮点精度 `dtype`，以下说法哪些是**正确**的？（多选）',
      options: [
        '对二维数组执行转置 `A.T` 和基础切片 `A[:, :3]` 默认返回视图（View），不会复制底层数据，原地修改视图会影响原数组 `A`',
        '布尔掩码索引 `A[A > 0]` 与花式索引 `A[[0, 2]]` 返回的是新分配的拷贝（Copy），修改它们不会影响原数组 `A`',
        '`bfloat16` 与 `float32` 拥有相同的 8 位指数位，因此具备几乎相同的数值动态范围，比 `float16` 更不易在训练中发生上溢',
        '广播机制 `(10000, 128) + (128,)` 在底层会先把 `(128,)` 数组显式复制 10,000 份拼接成大矩阵，再执行加法'
      ],
      answer: [0, 1, 2],
      hint: '回想一下广播机制底层是如何通过 `stride = 0` 实现零内存复制的。',
      explanation: 'A、B、C 均完全正确。D 错误：广播通过将虚拟扩展轴的 `stride` 设为 `0` 实现 `O(1)` 内存复用，绝不会真的在内存中复制 10,000 份偏置数组，这是 NumPy 极速且省内存的核心原因之一。'
    },
    {
      id: 'ai-ex-p1-05',
      chapterId: 'python-numpy-foundation',
      type: 'scenario',
      difficulty: '高级',
      tags: ['Broadcasting', 'OOM 排障', 'Debug', '形状陷阱'],
      source: '真实生产事故复盘',
      question: '【生产排障】某同事用 NumPy 训练回归模型，写出损失计算 `loss = np.mean((y_pred - y_true) ** 2)`。已知每个 Batch 大小为 `B = 8192`，模型输出 `y_pred.shape == (8192, 1)`，数据加载器返回的标签 `y_true.shape == (8192,)`。程序**没有报任何异常**，但每个 Batch 内存突然暴涨超过 500MB，且训练 Loss 居高不下、完全不收敛。请勾选以下正确的根因分析与修复措施：',
      checklist: [
        { text: '根因：右对齐广播将 `(8192,)` 自动补 1 变为 `(1, 8192)`，与 `(8192, 1)` 相减静默生成了 `(8192, 8192)` 的 6700 万元素误差方阵（float64 约占 536MB），把不同样本两两相减导致 Loss 含义彻底错乱', isKey: true },
        { text: '修复：计算差值前显式统一维度，如 `y_pred.reshape(-1) - y_true.reshape(-1)` 或 `y_true[:, None]`，并添加 `assert y_pred.shape == y_true.shape` 防御性断言', isKey: true },
        { text: '排查手段：在损失函数入口打印或记录中间张量 `(y_pred - y_true).shape`，立刻即可暴露意外的二维膨胀', isKey: true },
        { text: '根因：NumPy 的 `** 2` 运算符在 float32 下存在内存泄漏，应改用 Python `for` 循环逐样本计算平方误差', isKey: false },
        { text: '修复：只要把 `dtype` 从 `float64` 改成 `float16` 就能彻底解决 Loss 不收敛的问题', isKey: false }
      ],
      hint: '把 `(8192, 1)` 和 `(8192,)` 按广播规则右对齐写出来，看看输出张量有多大！',
      explanation: '这是 AI 工程中最经典的“静默广播 Bug”：`(B, 1) - (B,)` 合法广播为 `(B, B)`，不仅吃光内存，还把样本 `i` 的预测值和所有其他样本 `j` 的真实标签做差求均值，相当于逼着模型输出全数据集均值。改 `dtype` 无法修复逻辑错误，改 `for` 循环更会拖垮性能。正确做法是统一形状并加 `assert` 校验。'
    },
    {
      id: 'ai-ex-p1-06',
      chapterId: 'python-numpy-foundation',
      type: 'scenario',
      difficulty: '中级',
      tags: ['Pandas', 'Data Leakage', 'View 污染', '数据工程'],
      source: '企业特征平台排障实战',
      question: '【生产排障】某风控建模流水线出现两个诡异现象：（1）线下交叉验证 AUC 高达 0.98，上线 A/B 测试暴跌至 0.63；（2）查看原始特征数组 `raw_feats` 时发现数值在几个 Epoch 后莫名其妙越来越小。代码审查发现两处可疑片段：`df["amount_z"] = (df["amount"] - df["amount"].mean()) / df["amount"].std()` 写在 `train_test_split` 之前；且训练循环里写了 `batch = raw_feats[i:i+64]; batch -= global_mean`。请勾选正确的诊断与修复项：',
      checklist: [
        { text: '数据泄露根因：在划分训练/验证集之前对全量 `df` 计算均值和标准差，导致验证集分布信息泄露进训练特征；必须先切分数据，仅在训练集上拟合统计量再 transform 验证集', isKey: true },
        { text: '特征污染根因：NumPy 基础切片 `raw_feats[i:i+64]` 返回的是 View 视图，`batch -= global_mean` 是原地修改，每个 Epoch 都在重复扣除 `global_mean` 破坏了原始缓存', isKey: true },
        { text: '视图修复：改用非原地运算 `batch = raw_feats[i:i+64] - global_mean` 或先执行 `raw_feats[i:i+64].copy()` 再做原地减法', isKey: true },
        { text: '数据泄露修复：应该把 `df.iterrows()` 换成 `for` 循环逐行标准化，就能自动避免训练/验证集泄露', isKey: false },
        { text: '视图修复：改用 `float64` 存储 `raw_feats` 后，NumPy 切片就会自动返回 Copy 而不是 View', isKey: false }
      ],
      hint: '分别聚焦“切分前全局统计”和“基础切片 + 原地运算符 `-=`”这两个致命陷阱。',
      explanation: '第一，任何涉及样本间聚合的操作（均值、标准差、分位数截断、缺失值中位数、Target Encoding、PCA）都必须在 `train/val split` 之后严格只用训练集拟合；第二，无论什么 `dtype`，NumPy 基础切片永远返回 View，执行 `-=` 等原地操作必然污染源数组。'
    },

    // --- Chapter 5 Exercises (07 - 11) ---
    {
      id: 'ai-ex-p1-07',
      chapterId: 'linear-algebra-intuition',
      type: 'single',
      difficulty: '中级',
      tags: ['线性代数', '点积', 'Transformer', 'Attention'],
      source: '《Attention Is All You Need》& 面试必考题',
      question: '在 Transformer 的缩放点积注意力 `Softmax(Q Kᵀ / √d_k) V` 中，为什么要特意除以 `√d_k` 而不是直接计算 `Softmax(Q Kᵀ) V`？',
      options: [
        '因为当 `q, k` 分量独立且方差为 1 时，点积 `q · k` 的方差随维度增长为 `d_k`（标准差为 `√d_k`）；除以 `√d_k` 可将方差拉回 1，避免点积绝对值过大导致 Softmax 饱和与梯度消失',
        '因为除以 `√d_k` 可以把矩阵乘法的时间复杂度从 `O(T² d_k)` 降低到 `O(T² √d_k)`',
        '因为 `Q Kᵀ` 算出来的矩阵维度是 `(d_k, d_k)`，必须除以 `√d_k` 才能把形状缩放回 `(T, T)`',
        '因为 Softmax 函数在数学上要求所有输入必须严格落在 `[-1, 1]` 区间内，否则会抛出异常'
      ],
      answer: 0,
      hint: '回顾两个独立随机变量乘积之和的方差公式：`Var(Σ q_i k_i) = d_k`。',
      explanation: '设 `q_i, k_i ~ N(0, 1)` 独立同分布，则 `E[q_i k_i] = 0`、`Var(q_i k_i) = 1`，累加 `d_k` 项后总方差为 `d_k`、标准差为 `√d_k`。不缩放时，高维点积值域很宽，Softmax 输出趋近 One-Hot 导致梯度几乎为 0。除以标量 `√d_k` 不改变时间复杂度也不改变矩阵形状。'
    },
    {
      id: 'ai-ex-p1-08',
      chapterId: 'linear-algebra-intuition',
      type: 'code',
      difficulty: '中级',
      tags: ['矩阵乘法', 'MHA', 'Tensor Shape', 'einsum'],
      source: 'Transformer 手撕基础题',
      question: '在多头自注意力（Multi-Head Attention）中，已知 `Q` 和 `K` 的形状均为 `(B, H, T, d_k)`。请补全一行 NumPy 代码 `scores = ___`，计算缩放后的注意力打分矩阵，要求输出形状为 `(B, H, T, T)`（已除以 `np.sqrt(d_k)`）。',
      code: `import numpy as np

def mha_attention_scores(Q: np.ndarray, K: np.ndarray) -> np.ndarray:
    # Q.shape == K.shape == (B, H, T, d_k)
    d_k = Q.shape[-1]
    scores = ___
    return scores`,
      codeLang: 'python',
      placeholder: '使用 @ 与 swapaxes/transpose，或使用 np.einsum...',
      acceptedAnswers: [
        'Q @ K.swapaxes(-2, -1) / np.sqrt(d_k)',
        '(Q @ K.swapaxes(-2, -1)) / np.sqrt(d_k)',
        'np.matmul(Q, K.swapaxes(-2, -1)) / np.sqrt(d_k)',
        'Q @ K.transpose(0, 1, 3, 2) / np.sqrt(d_k)',
        '(Q @ K.transpose(0, 1, 3, 2)) / np.sqrt(d_k)',
        'np.einsum("bhtd,bhsd->bhts", Q, K) / np.sqrt(d_k)',
        "np.einsum('bhtd,bhsd->bhts', Q, K) / np.sqrt(d_k)",
        'Q @ np.swapaxes(K, -2, -1) / np.sqrt(d_k)',
        '(Q @ np.swapaxes(K, -2, -1)) / np.sqrt(d_k)'
      ],
      solutionCode: `import numpy as np

def mha_attention_scores(Q: np.ndarray, K: np.ndarray) -> np.ndarray:
    d_k = Q.shape[-1]
    scores = (Q @ K.swapaxes(-2, -1)) / np.sqrt(d_k)
    return scores`,
      hint: '注意不能直接写 `K.T`！因为 4D 数组的 `.T` 会反转全部四个轴变成 `(d_k, T, H, B)`，必须只交换最后两个轴 `K.swapaxes(-2, -1)` 或用 `np.einsum`。',
      explanation: '这是一个极常见的新手坑：对 4D 张量写 `K.T` 会把 `(B, H, T, d_k)` 反转成 `(d_k, T, H, B)` 直接报错！正确做法是用 `K.swapaxes(-2, -1)`（或 `K.transpose(0, 1, 3, 2)`）得到 `(B, H, d_k, T)`，再与 `(B, H, T, d_k)` 做批量矩阵乘 `@` 得到 `(B, H, T, T)`，最后除以 `np.sqrt(d_k)`。'
    },
    {
      id: 'ai-ex-p1-09',
      chapterId: 'linear-algebra-intuition',
      type: 'code',
      difficulty: '高级',
      tags: ['SVD', '低秩近似', 'LoRA', 'NumPy'],
      source: '《动手学深度学习》+ 模型压缩实战题',
      question: '对任意权重矩阵 `W` 执行经济型奇异值分解 `U, S, Vt = np.linalg.svd(W, full_matrices=False)` 后，其中 `U` 为 `(m, k)`、`S` 为一维奇异值向量 `(k,)`、`Vt` 为 `(k, n)`。请补全 `W_approx = ___`，用前 `r` 个最大奇异值重构秩为 `r` 的最优低秩近似矩阵。',
      code: `import numpy as np

def low_rank_approx(W: np.ndarray, r: int) -> np.ndarray:
    U, S, Vt = np.linalg.svd(W, full_matrices=False)
    W_approx = ___
    return W_approx`,
      codeLang: 'python',
      placeholder: '切片 U[:, :r], S[:r], Vt[:r, :] 并重构矩阵...',
      acceptedAnswers: [
        '(U[:, :r] * S[:r]) @ Vt[:r, :]',
        'U[:, :r] @ np.diag(S[:r]) @ Vt[:r, :]',
        '(U[:, :r] * S[:r]) @ Vt[:r]',
        'U[:, :r] @ np.diag(S[:r]) @ Vt[:r]',
        'U[:, :r] * S[:r] @ Vt[:r, :]',
        'U[:, :r] * S[:r] @ Vt[:r]',
        'U[:, :r] @ (S[:r, None] * Vt[:r, :])'
      ],
      solutionCode: `import numpy as np

def low_rank_approx(W: np.ndarray, r: int) -> np.ndarray:
    U, S, Vt = np.linalg.svd(W, full_matrices=False)
    # 利用广播直接按列缩放 U[:, :r]，比构造对角阵 np.diag(S[:r]) 更高效
    W_approx = (U[:, :r] * S[:r]) @ Vt[:r, :]
    return W_approx`,
      hint: '`U` 取前 `r` 列 `U[:, :r]`，`S` 取前 `r` 个 `S[:r]`，`Vt` 取前 `r` 行 `Vt[:r, :]`；注意 `S[:r]` 是一维向量，可用广播相乘或 `np.diag(S[:r])`。',
      explanation: '根据 Eckart-Young 定理，截断前 `r` 个奇异分量 `U[:, :r] @ Σ[:r, :r] @ Vt[:r, :]` 是所有秩不超过 `r` 的矩阵中 Frobenius 误差最小的最优近似。工程技巧：`(U[:, :r] * S[:r]) @ Vt[:r, :]` 通过广播让 `(m, r)` 每列乘以对应的奇异值，避免构造 `(r, r)` 对角阵的冗余乘法。'
    },
    {
      id: 'ai-ex-p1-10',
      chapterId: 'linear-algebra-intuition',
      type: 'multi',
      difficulty: '中级',
      tags: ['LoRA', 'SVD', '范数', 'RMSNorm'],
      source: '大模型微调与架构设计综合题',
      question: '关于线性代数概念在现代大模型（LLM）中的工程落地，以下说法哪些是**正确**的？（多选）',
      options: [
        'LoRA 将权重更新量参数化为低秩分解 `ΔW = B @ A`，训练结束后可将 `(α / r) * (B @ A)` 直接加回冻结权重 `W₀`，实现推理阶段零额外延迟',
        '与 LayerNorm 相比，LLaMA/Qwen/DeepSeek 采用的 RMSNorm 省去了计算和减去均值的步骤，仅用均方根缩放向量，降低了访存与计算开销',
        '在优化目标中加入 `L1` 正则项更容易产生精确为 0 的稀疏权重，而 `L2` 正则（Weight Decay）倾向于将权重整体平滑缩小',
        '因为矩阵特征值分解只对正方形矩阵有定义，所以 SVD 奇异值分解也只能用于正方形的神经网络权重矩阵'
      ],
      answer: [0, 1, 2],
      hint: '回忆 SVD 与特征值分解在适用矩阵形状上的核心区别。',
      explanation: 'A、B、C 均准确描述了现代 AI 架构与优化实践。D 错误：SVD 最大的威力恰恰在于它适用于**任意形状的 `m × n` 矩形矩阵**（例如 FFN 层中常见的 `4096 × 11008` 投影矩阵），而特征值分解才受限于方阵。'
    },
    {
      id: 'ai-ex-p1-11',
      chapterId: 'linear-algebra-intuition',
      type: 'scenario',
      difficulty: '高级',
      tags: ['LoRA', '初始化', '显存优化', 'Debug'],
      source: '大模型微调实战排障题',
      question: '【实战排障】你在单张 24GB 显卡上微调一个 7B 模型，全参微调立刻 OOM。于是你决定手写一个 LoRA 线性层 `h = W₀ x + (α / r) * B(A x)` 来替代 `4096 × 4096` 投影层（设秩 `r = 16`）。但在调试中遇到了两个怪现象：（1）最初你把 `A` 和 `B` 都初始化为全零，结果训练 1000 步后 Loss 纹丝不动；（2）后来你把 `A` 和 `B` 都改成标准正态 `N(0, 1)` 随机初始化，结果第 0 步模型就彻底丧失对话能力、开始乱输出。请勾选正确的工程分析与解决方案：',
      checklist: [
        { text: '现象（1）根因：当 `A = 0` 且 `B = 0` 时，反向传播中 `∇A ∝ Bᵀ = 0` 且 `∇B ∝ Aᵀ = 0`，形成梯度全零死锁，参数永远无法更新', isKey: true },
        { text: '现象（2）根因：`A` 与 `B` 同时随机初始化导致第 0 步 `ΔW = B @ A` 是巨大随机噪声，直接淹没了预训练权重 `W₀` 的精妙语义表示', isKey: true },
        { text: '标准解：冻结 `W₀` 不算梯度；令 `A` 用小方差高斯/Kaiming 初始化、`B` 全零初始化，确保第 0 步 `ΔW = 0` 无损继承基座能力，且第 1 步 `B` 即可收到非零梯度打破僵局', isKey: true },
        { text: '参数收益验证：单个 `4096 × 4096` 层用 `r = 16` 的 LoRA 后，可训练参数量从 16.78M 降至 131K（压缩 128 倍），大幅削减梯度与优化器状态显存', isKey: true },
        { text: '提速建议：在训练的每个 Forward 步骤中，先显式算出完整的 `4096 × 4096` 矩阵 `W_tmp = W0 + B @ A` 再与 `x` 相乘，比分别算 `x @ W0.T` 和 `(x @ A.T) @ B.T` 更快更省显存', isKey: false }
      ],
      hint: '注意最后一个选项在训练期显式构造 `4096 × 4096` 的 `B @ A` 矩阵带来的计算量与反向激活显存代价！',
      explanation: '前四项全部切中 LoRA 数学与工程命脉！第 5 项是经典误区：训练期若每步都算出 `B @ A` 形成稠密大矩阵，不仅 FLOPs 暴涨数百倍，还需要额外保存大矩阵参与反向传播，彻底毁掉 LoRA 的效率优势；权重合并 `W0 + (alpha / r) * (B @ A)` 仅应在训练完成后、上线推理前执行一次。'
    },

    // --- Chapter 6 Exercises (12 - 16) ---
    {
      id: 'ai-ex-p1-12',
      chapterId: 'calculus-prob-intuition',
      type: 'single',
      difficulty: '入门',
      tags: ['信息论', '交叉熵', 'Perplexity', 'LLM预训练'],
      source: '大模型预训练 Sanity Check 实战题',
      question: '一个词表大小 `V = 50,000` 的大语言模型刚刚随机初始化完毕（第 0 步，尚未更新权重），对所有词输出近似均匀的概率分布。此时它在训练集上的自然对数交叉熵 Loss 与困惑度（PPL）理论上最接近哪一组数值？（提示：`ln(50000) ≈ 10.82`）',
      options: [
        'CE Loss ≈ 0.00，PPL ≈ 1.0',
        'CE Loss ≈ 1.00，PPL ≈ 2.72',
        'CE Loss ≈ 10.82，PPL ≈ 50,000',
        'CE Loss ≈ 50,000，PPL ≈ 10.82'
      ],
      answer: 2,
      hint: '均匀分布下正确词的预测概率 `p = 1 / V`，代入 `CE = -ln(p)` 和 `PPL = exp(CE)`。',
      explanation: '均匀瞎猜时，真实 Token 的预测概率为 `p = 1 / 50000`，因此交叉熵 `CE = -ln(1 / 50000) = ln(50000) ≈ 10.82`，困惑度 `PPL = exp(10.82) = 50,000`（直觉：模型像在 5 万个词里均匀抓阄）。启动预训练时，盯住 Step 0 Loss 是否约等于 `ln(V)` 是最实用的配置验错手段！'
    },
    {
      id: 'ai-ex-p1-13',
      chapterId: 'calculus-prob-intuition',
      type: 'code',
      difficulty: '中级',
      tags: ['微积分', '梯度推导', '矩阵求导', '线性回归'],
      source: '《动手学深度学习》Ch.2.4 + 手推梯度必备',
      question: '对于批量均方误差损失 `L(w) = (1 / N) * ||X w - y||₂²`，其中 `X` 形状为 `(N, D)`、`w` 为 `(D,)`、`y` 为 `(N,)`，已知残差向量 `err = X @ w - y`（形状 `(N,)`）。请补全向量化的解析梯度计算 `grad_w = ___`（返回形状为 `(D,)`）。',
      code: `import numpy as np

def mse_grad_w(X: np.ndarray, y: np.ndarray, w: np.ndarray) -> np.ndarray:
    N = len(y)
    err = X @ w - y   # shape: (N,)
    grad_w = ___      # 期望 shape: (D,)
    return grad_w`,
      codeLang: 'python',
      placeholder: '利用 X.T, err, N 写出矩阵求导结果...',
      acceptedAnswers: [
        '(2 / N) * (X.T @ err)',
        '2 / N * (X.T @ err)',
        '2 * (X.T @ err) / N',
        '(2.0 / N) * (X.T @ err)',
        '2.0 / N * (X.T @ err)',
        '2 * X.T @ err / N',
        '2.0 * X.T @ err / N',
        '(X.T @ err) * (2 / N)',
        '2 * (X.T @ err) / len(y)',
        '(2 / len(y)) * (X.T @ err)'
      ],
      solutionCode: `import numpy as np

def mse_grad_w(X: np.ndarray, y: np.ndarray, w: np.ndarray) -> np.ndarray:
    N = len(y)
    err = X @ w - y
    grad_w = (2 / N) * (X.T @ err)
    return grad_w`,
      hint: '先做维度检查：`X.T` 是 `(D, N)`，`err` 是 `(N,)`，相乘得到 `(D,)`，别忘了平方求导掉下来的系数 `2` 以及平均因子 `1 / N`！',
      explanation: '按链式法则展开 `L(w) = (1 / N) * (X w - y)ᵀ (X w - y)`，对 `w` 求梯度得 `∇_w L = (2 / N) * Xᵀ (X w - y)`。记忆口诀：**矩阵求导先看形状对齐**——梯度形状必须与参数 `w` 相同为 `(D,)`，唯有 `(D, N) @ (N,)` 即 `X.T @ err` 能自然契合。'
    },
    {
      id: 'ai-ex-p1-14',
      chapterId: 'calculus-prob-intuition',
      type: 'code',
      difficulty: '中级',
      tags: ['信息论', 'KL散度', 'NumPy', 'RLHF'],
      source: '概率信息论编程实战',
      question: '已知两个合法离散概率分布一维数组 `p` 和 `q`（各元素非负且和为 1），为了防止 `0` 取对数或除零已提供极小值 `eps = 1e-12`。请补全 `kl = ___`，用 NumPy 计算前向 KL 散度 `D_KL(P || Q) = Σ p_i * ln(p_i / q_i)`。',
      code: `import numpy as np

def kl_divergence(p: np.ndarray, q: np.ndarray, eps: float = 1e-12) -> float:
    kl = ___
    return float(kl)`,
      codeLang: 'python',
      placeholder: '使用 np.sum, np.log, p, q, eps...',
      acceptedAnswers: [
        'np.sum(p * np.log((p + eps) / (q + eps)))',
        'np.sum(p * (np.log(p + eps) - np.log(q + eps)))',
        '(p * np.log((p + eps) / (q + eps))).sum()',
        '(p * (np.log(p + eps) - np.log(q + eps))).sum()',
        'np.sum(p * np.log(p / (q + eps) + eps))'
      ],
      solutionCode: `import numpy as np

def kl_divergence(p: np.ndarray, q: np.ndarray, eps: float = 1e-12) -> float:
    kl = np.sum(p * np.log((p + eps) / (q + eps)))
    return float(kl)`,
      hint: '注意外层权重是 `p`，对数内部是 `(p + eps) / (q + eps)`，最后用 `np.sum` 累加所有离散事件。',
      explanation: '根据 KL 散度定义 `D_KL(P || Q) = Σ P(i) ln(P(i) / Q(i)) = Σ P(i) (ln P(i) - ln Q(i))`。加上平滑项 `eps` 可防止当某事件 `p_i = 0` 或 `q_i = 0` 时触发 `0 * -inf = NaN` 或除零警告。注意不能写成 `q * np.log(...)`，那是反向 KL `D_KL(Q || P)`。'
    },
    {
      id: 'ai-ex-p1-15',
      chapterId: 'calculus-prob-intuition',
      type: 'multi',
      difficulty: '高级',
      tags: ['MLE', '链式法则', 'KL散度', '梯度下降'],
      source: 'AI 数学原理深度综合题',
      question: '关于微积分梯度、最大似然估计（MLE）与信息论，以下论断哪些是**数学上严格成立**的？（多选）',
      options: [
        '梯度向量 `∇_w L` 指向损失函数局部增长最快的方向，因此梯度下降必须沿负梯度方向 `-η · ∇_w L` 更新参数',
        '在线性回归中假设观测噪声服从独立同分布高斯分布时，最大化似然函数在数学上完全等价于最小化均方误差（MSE）',
        '对于任意真实分布 `P` 与模型分布 `Q`，均有 `H(P, Q) = H(P) + D_KL(P || Q)`，且 `D_KL(P || Q) ≥ 0`',
        'KL 散度满足对称性，即对任意两个概率分布 `P` 和 `Q`，恒有 `D_KL(P || Q) = D_KL(Q || P)`'
      ],
      answer: [0, 1, 2],
      hint: '仔细辨别最后一个选项：如果 KL 散度是对称的，为什么生成模型和 RLHF 要特意区分 Forward KL 和 Reverse KL？',
      explanation: 'A（方向导数最大在 `cos(0°) = 1`）、B（高斯分布负对数似然直接导出二次平方误差）、C（Gibbs 不等式保证 KL 散度非负）均严格成立。D 错误：KL 散度**不对称**，这也是它在数学上被称为“散度（Divergence）”而非“距离（Metric）”的根本原因。'
    },
    {
      id: 'ai-ex-p1-16',
      chapterId: 'calculus-prob-intuition',
      type: 'scenario',
      difficulty: '专家',
      tags: ['NaN 排障', 'Log-Sum-Exp', 'RLHF', 'KL惩罚'],
      source: '大模型训练与 RLHF 对齐真实事故',
      question: '【综合排障】你的团队正在推进大模型后训练流水线，同时爆出两个线上训练故障：（A）在 FP16 混合精度训练分类头时，同事手写了 `-np.log(softmax(logits)[target])`，跑了 50 步后梯度突然变成 `NaN`；（B）进入 RLHF（PPO/GRPO）强化学习对齐阶段，把 KL 惩罚系数 `β` 误设为 `0.0`，训练半小时后 Reward Model 打分飙升到满分 9.9/10，但人工抽查发现模型回答全部退化成了无意义的阿谀奉承复读机（如 `"非常棒非常棒非常棒..."`）。请勾选以下正确的根因分析与工程修复方案：',
      checklist: [
        { text: '故障 A 根因：手写 `log(softmax(logits))` 在 FP16 下极易因 `exp` 上溢（>65504 变 `inf`）或小概率下溢截断为 `0.0` 再取 `log(0)` 产生 `-inf/NaN`', isKey: true },
        { text: '故障 A 修复：改用基于 Log-Sum-Exp 技巧的融合算子（如 `F.cross_entropy` 直接接收原始 `logits`），并在支持硬件上优先采用动态范围与 FP32 一致的 `bfloat16`', isKey: true },
        { text: '故障 B 根因：关闭 KL 惩罚（`β = 0`）触发了经典的 **Reward Hacking（奖励劫持）**——策略模型钻了奖励模型漏洞，严重偏离参考基座模型的自然语言分布来骗取高分', isKey: true },
        { text: '故障 B 修复：恢复合理的 KL 散度惩罚系数 `β`（如 `0.01~0.1`），并采用非负低方差的 `k3` KL 估计器监控 `D_KL(π_θ || π_ref)`，一旦散度飙升及时早停或加大 `β`', isKey: true },
        { text: '故障 B 修复：把学习率调大 100 倍并改用 MSE 损失替代交叉熵，即可彻底防止大模型复读机现象', isKey: false }
      ],
      hint: '分别结合“FP16 溢出 / Log-Sum-Exp 融合”和“RLHF 目标函数中 KL 散度作为橡皮筋约束”来判断。',
      explanation: '故障 A 揭示了数值计算中严禁拆分 `log` 与 `softmax` 以及 FP16 动态范围狭窄的经典隐患；故障 B 则是大模型对齐领域最核心的实战教训——任何基于代理奖励模型（Proxy Reward Model）的强化学习都必须绑定 KL 散度正则项 `r(x, y) - β * D_KL(π_θ || π_ref)`，防止策略模型在追求高分时坍塌为对抗性乱码。调大 100 倍学习率只会立刻导致训练发散崩盘。'
    }
  ]
};
