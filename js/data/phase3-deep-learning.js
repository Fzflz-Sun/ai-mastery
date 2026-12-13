export default {
  id: 'phase3',
  number: '03',
  title: '深度学习核心与 PyTorch 工业级实战',
  subtitle: '手写自动微分 Micrograd、精通 PyTorch 2.x 混合精度训练与 CNN/RNN/Attention 演进脉络',
  icon: '🔥',
  level: '核心突破',
  estimatedHours: 18,
  books: [
    { title: '动手学深度学习 (d2l.ai)', author: '李沐等', chapters: 'Ch.3-Ch.10 MLP/CNN/RNN/Optimization' },
    { title: 'Andrej Karpathy: Zero to Hero', author: 'Andrej Karpathy', chapters: 'micrograd & makemore series' },
    { title: 'Deep Learning (花书)', author: 'Goodfellow / Bengio / Courville', chapters: 'Ch.6-Ch.8 Optimization & Regularization' }
  ],
  chapters: [
    // =========================================================================
    // Chapter 10: 神经网络、反向传播与稳定深层训练的四大支柱
    // =========================================================================
    {
      id: 'nn-backprop-micrograd',
      title: '10. 神经网络、反向传播与稳定深层训练的四大支柱',
      difficulty: '中级',
      readTime: '32 分钟',
      summary: '从第一性原理打破深度神经网络黑盒：吃透非线性激活函数演进（Sigmoid → ReLU → GELU → SwiGLU）、60 行手写自动微分引擎 Micrograd，以及支撑 100+ 层网络稳定收敛的四大支柱。',
      tags: ['反向传播', 'Micrograd', 'SwiGLU', 'ResNet', 'RMSNorm'],
      books: [
        '《动手学深度学习》Ch.4–Ch.5 & Ch.7',
        '《Andrej Karpathy: Zero to Hero》micrograd & makemore',
        '《Deep Learning (花书)》Ch.6–Ch.8'
      ],
      enterpriseContext: '在工业界训练深度视觉模型或百亿参数大模型时，绝大多数"Loss 纹丝不动、梯度 NaN 炸飞、深层网络越叠越差"的事故，根因都直指激活饱和、初始化方差失控、梯度高速公路断裂与归一化位置错误。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、为什么线性层堆叠会坍塌？激活函数的四代演进',
          blocks: [
            {
              type: 'text',
              content: '很多初学者容易误以为"深度学习的威力来自于把矩阵乘法叠得很深"。但只要把公式写开，就会发现一个残酷的线性代数事实：假设我们连续堆叠 3 个没有激活函数的全连接层（暂略偏置以突出本质），输出为 `y = W₃(W₂(W₁x))`。\n\n由于矩阵乘法满足结合律，它严格等价于 `y = (W₃W₂W₁)x = W_eff · x`。哪怕你堆叠 100 层线性层，它本质上依然退化为**单层线性变换**，连最简单的二维异或（XOR）分类边界都画不出来！**非线性激活函数（Activation Function）**的本质，是在每一层做完仿射变换（旋转、缩放、平移）后，把特征空间"折叠/弯曲"，让深层网络具备逐层组合复杂流形边界的万能逼近能力（Universal Approximation）。'
            },
            {
              type: 'table',
              title: '表 10-1：四代主流激活函数数学性质与工程演进对比',
              headers: ['代际与名称', '数学表达式', '导数特性与核心痛点 / 优势', '代表模型与时代'],
              rows: [
                [
                  '**第一代：Sigmoid / Tanh**',
                  '`σ(x) = 1 / (1 + e⁻ˣ)`',
                  '导数 `σ(x)(1 - σ(x))` 最大值仅 **0.25**；当 `|x| > 4` 进入饱和区导数趋近 0。深层连乘 `0.25¹⁰ ≈ 9.5e-7`，导致**梯度消失（Vanishing Gradient）**；且 Sigmoid 输出非零中心。',
                  '早期 MLP、RNN 门控（仅保留在需要 `[0,1]` 概率/门控的场景）'
                ],
                [
                  '**第二代：ReLU**',
                  '`max(0, x)`',
                  '正半轴导数恒为 **1**，彻底打破正区间的梯度消失，且计算极快。痛点：负半轴梯度恒为 0，若学习率过大导致某神经元权重偏负，可能永远不再激活，即 **Dead ReLU（神经元死亡）**。',
                  'AlexNet、VGG、ResNet 及大批经典 CNN'
                ],
                [
                  '**第三代：GELU / SiLU (Swish)**',
                  '`GELU(x) ≈ x · Φ(x)`\n`SiLU(x) = x · σ(x)`',
                  '在 0 附近**处处平滑可微**，负半轴允许小幅非单调负梯度回流，消除了 ReLU 硬折角与 Dead Neuron；同时带有输入自适应门控直觉。',
                  'BERT、GPT-2/GPT-3、ViT、ConvNeXt、Stable Diffusion'
                ],
                [
                  '**第四代：SwiGLU（大模型标配）**',
                  '`SwiGLU(x) = (SiLU(xW_g) ⊙ xW_u) W_d`',
                  '将激活升级为**双路门控线性单元**：一路 `SiLU(xW_g)` 充当动态语义阀门，逐元素乘（Hadamard 积 `⊙`）筛选另一路特征 `xW_u`。在同等算力下显著降低语言模型困惑度（PPL）。',
                  'PaLM、LLaMA 1/2/3、Qwen 2/2.5、DeepSeek-V2/V3、Mistral'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🚀 生产工程视角：为什么 LLaMA / Qwen 的 SwiGLU 中间维度是 8/3·d 而不是 4·d？',
              content: '传统 Transformer 的 FFN 只有两个投影矩阵（`W_up: d → 4d` 与 `W_down: 4d → d`），总参数量为 `8d²`。而 **SwiGLU** 引入了门控分支，需要 **3 个矩阵**（`W_gate`, `W_up`, `W_down`）。如果中间维度仍设为 `4d`，参数量会膨胀到 `12d²`（暴增 50%）。\n\n为了与传统 FFN 保持**完全相同的参数预算与 FLOPs**，Shazeer (2020) 与 LLaMA 论文将隐藏维度缩减为原来的 `2/3`，即 `4d × (2/3) = (8/3)d`，并在工程上向上取整到 **256 的倍数**，以最大化 GPU Tensor Core 的内存对齐吞吐。'
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 2.x 实战：实测 Sigmoid 梯度消失 vs 工业级 LLaMA SwiGLU 模块实现',
              content: `import torch
import torch.nn as nn
import torch.nn.functional as F


# 1. 实验验证：12 层网络中 Sigmoid 与 ReLU 第一层梯度量级对比
def probe_first_layer_grad(act_cls, depth: int = 12, width: int = 256) -> float:
    torch.manual_seed(42)
    layers = []
    for _ in range(depth):
        layers.extend([nn.Linear(width, width), act_cls()])
    net = nn.Sequential(*layers)

    x = torch.randn(32, width)
    loss = net(x).pow(2).mean()
    loss.backward()
    return net[0].weight.grad.norm().item()


print(f"Sigmoid 12-layer Layer-0 grad norm: {probe_first_layer_grad(nn.Sigmoid):.3e}")
print(f"ReLU    12-layer Layer-0 grad norm: {probe_first_layer_grad(nn.ReLU):.3e}")
print(f"SiLU    12-layer Layer-0 grad norm: {probe_first_layer_grad(nn.SiLU):.3e}")


# 2. 工业级 SwiGLU FFN（对齐 LLaMA-3 / Qwen / DeepSeek 架构规范）
class SwiGLUFFN(nn.Module):
    def __init__(self, d_model: int, multiple_of: int = 256):
        super().__init__()
        # 传统 4*d 的 2/3 -> (8/3)*d，并向上对齐至 multiple_of 以迎合 Tensor Core
        hidden_dim = int(2 * (4 * d_model) / 3)
        hidden_dim = multiple_of * ((hidden_dim + multiple_of - 1) // multiple_of)

        # 现代大模型线性层普遍关闭 bias（已有 RMSNorm 与门控，去 bias 提速且更稳）
        self.w_gate = nn.Linear(d_model, hidden_dim, bias=False)
        self.w_up = nn.Linear(d_model, hidden_dim, bias=False)
        self.w_down = nn.Linear(hidden_dim, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # 门控流 SiLU(xW_g) 与 特征流 (xW_u) 逐元素相乘后再降维
        return self.w_down(F.silu(self.w_gate(x)) * self.w_up(x))


ffn = SwiGLUFFN(d_model=1024)
out = ffn(torch.randn(2, 128, 1024))
print("SwiGLU output shape:", tuple(out.shape), "hidden_dim:", ffn.w_gate.out_features)`
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、反向传播与计算图本质：60 行手写 Micrograd 自动微分引擎',
          blocks: [
            {
              type: 'text',
              content: 'PyTorch 的 `loss.backward()` 看起来像黑魔法，但其内核就是**反向模式自动微分（Reverse-Mode Autodiff）**：前向传播时，引擎把每一个基础算子（加、乘、幂、tanh、矩阵乘）动态编织成一张**有向无环图（DAG）**并缓存前向中间值；反向传播时，按 DAG 的**逆拓扑序**从 Loss 出发，逐节点套用链式法则：\n\n`下游梯度（传给输入） += 上游梯度（∂L/∂out） × 局部导数（∂out/∂in）`\n\n为什么深度学习界普遍使用"反向模式"而不是"前向模式"？因为训练目标是**单个标量 Loss**，而参数量高达数百万乃至上千亿。反向模式只需**一次前向 + 一次反向**，就能同时算出 Loss 对所有十亿参数的偏导数，时间复杂度与单次前向同阶（约 2~3× 前向耗时）；若用数值有限差分逐个参数扰动，则需要做十亿次前向传播！'
            },
            {
              type: 'diagram',
              title: '图 10-1：标量计算图前向求值与反向梯度回传（含 DAG 多分支梯度累加）',
              content: `场景 A：单神经元前向与反向（局部导数 × 上游梯度）
  x1 =  2.0 ──┐
              ├──[*]──▶ x1w1 = -6.0 ──┐
  w1 = -3.0 ──┘                       │
     (∂L/∂w1 = x1 · 0.5 = +1.0)       ├──[+]──▶ s = -6.0 + 0.0 ──[+]──▶ n = 0.8814 ──[tanh]──▶ o = 0.7071
                                      │                          ▲                            (∂L/∂o = 1.0)
  x2 =  0.0 ──┐                       │                     b = 6.8814                        ∂o/∂n = 1 - o² = 0.5
              ├──[*]──▶ x2w2 =  0.0 ──┘                    (∂L/∂b = 0.5)                      ──▶ ∂L/∂n = 0.5
  w2 =  1.0 ──┘
     (∂L/∂w2 = x2 · 0.5 = 0.0)

场景 B：多分支复用同一变量 a 时的致命陷阱（必须使用 += 累加梯度！）
         ┌──(路径1: 乘以自身)──┐
  a=3.0 ─┤                     ├──[*]──▶ u=9.0 ──┐
         └──(路径2: 直接相加)──┘                 ├──[+]──▶ L = a² + a = 12.0
                                                 │
         正确反向传播：∂L/∂a = (∂L/∂u · 2a) + (∂L/∂L · 1) = 6.0 + 1.0 = 7.0
         ❌ 若写成 a.grad = ... 而非 a.grad += ...，后执行的路径会覆盖前一条路径，算成 1.0！`
            },
            {
              type: 'code',
              lang: 'python',
              title: '60 行手写 Micrograd 自动微分引擎（附数值梯度与 PyTorch 双重校验）',
              content: `import math
import torch


class Value:
    """极简标量自动微分节点（Andrej Karpathy micrograd 核心精髓）"""
    def __init__(self, data: float, _children=(), _op: str = ''):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(_children)
        self._op = _op

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other), '+')

        def _backward():
            # 加法是"梯度路由器"：原封不动把上游梯度同时派发给两个输入
            self.grad += 1.0 * out.grad
            other.grad += 1.0 * out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), '*')

        def _backward():
            # 乘法是"梯度交换器"：把对方的前向值乘以上游梯度回传
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def __pow__(self, power: float):
        out = Value(self.data ** power, (self,), f'**{power}')

        def _backward():
            self.grad += (power * (self.data ** (power - 1))) * out.grad
        out._backward = _backward
        return out

    def tanh(self):
        t = math.tanh(self.data)
        out = Value(t, (self,), 'tanh')

        def _backward():
            self.grad += (1.0 - t ** 2) * out.grad
        out._backward = _backward
        return out

    def relu(self):
        out = Value(max(0.0, self.data), (self,), 'ReLU')

        def _backward():
            self.grad += (1.0 if out.data > 0 else 0.0) * out.grad
        out._backward = _backward
        return out

    def backward(self):
        # 1. 后序 DFS 构造拓扑序：确保每个节点在所有消费它的下游节点之后被访问
        topo, visited = [], set()

        def build_topo(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build_topo(child)
                topo.append(v)

        build_topo(self)
        # 2. 设终点梯度 ∂L/∂L = 1.0，逆拓扑序触发局部反向钩子
        self.grad = 1.0
        for node in reversed(topo):
            node._backward()


# === 与 PyTorch 精确对拍验证（包含多分支复用节点 a！） ===
a = Value(3.0)
b = Value(-2.0)
loss = ((a * a + a * b).relu() + a).tanh()
loss.backward()

ta = torch.tensor(3.0, requires_grad=True)
tb = torch.tensor(-2.0, requires_grad=True)
tloss = (torch.relu(ta * ta + ta * tb) + ta).tanh()
tloss.backward()

assert abs(loss.data - tloss.item()) < 1e-6
assert abs(a.grad - ta.grad.item()) < 1e-6
assert abs(b.grad - tb.grad.item()) < 1e-6
print(f"验证通过! a.grad={a.grad:.6f} (PyTorch={ta.grad.item():.6f}), b.grad={b.grad:.6f}")`
            },
            {
              type: 'callout',
              variant: 'warning',
              title: '⚠️ 手写 Autograd 与自定义 PyTorch Function 最常见的两大坑',
              content: '1. **忘记多分支 `+=` 累加**：在 ResNet 残差连接（`x` 同时进入主干和 Shortcut）或 Transformer 权重共享中，同一个张量会扇出给多个算子。多变量链式法则规定总偏导等于各条路径偏导之和，因此反向传播必须用 `+=` 累积而非 `=` 覆盖。\n2. **原地操作（In-place Op）破坏前向缓存**：例如 `x += 1` 或 `relu_(x)` 直接改写了反向计算需要依赖的中间张量，PyTorch 会通过 `version_counter` 立即抛出 `RuntimeError: one of the variables needed for gradient computation has been modified by an inplace operation`。'
            },
            {
              type: 'lab-link',
              labId: 'grad-descent',
              title: '打开交互实验室：梯度下降、动量与损失地形可视化',
              desc: '亲手调节学习率与优化器，在病态峡谷与鞍点地形上实时观察反向传播梯度如何驱动参数收敛或发散'
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、让百层深网可训练的四大支柱（上）：初始化与残差高速公路',
          blocks: [
            {
              type: 'text',
              content: '2012 年之前的深度学习极难把网络堆到 20 层以上——并不是显卡不够快，而是深层网络一旦堆叠，前向信号方差会在几层内指数爆炸到 `Inf` 或坍缩到 `0`，反向梯度也在连乘中灰飞烟灭。现代深度学习之所以能轻松训练 100 层 ResNet 乃至 128 层大模型，全靠**四大工程与数学支柱**的协同护航。本节先拆解前两大支柱：**方差保持初始化**与**残差连接**。'
            },
            {
              type: 'list',
              ordered: true,
              title: '支柱一 & 支柱二的核心数学机理',
              items: [
                '**支柱一：Xavier 与 Kaiming (He) 权重初始化（管住前向与反向方差）**：考虑线性层 `y = Wx`（输入维度 `d_in`），若 `x` 与 `W` 均零均值且独立，则 `Var(y) = d_in · Var(W) · Var(x)`。要让信号逐层传递既不爆炸也不消失，必须令 `d_in · Var(W) = 1`，即标准差为 `1 / √d_in`（**Xavier/Glorot 初始化**取输入输出折中 `Var(W) = 2 / (d_in + d_out)`，适配 Tanh/线性层）。而对于 **ReLU**，它会把负半轴全部置零，直接砍掉一半方差！因此何恺明提出 **Kaiming 初始化**：`Var(W) = 2 / d_in`（乘以增益系数 2 补回被砍掉的方差）。此外，在 GPT-2 / LLaMA 中，进入残差主干的最后一层投影矩阵权重还要额外乘以 `1 / √(2 · N_layers)`，防止多路残差相加导致激活方差随深度线性增长。',
                '**支柱二：残差连接 Residual Connection（打造无损梯度高速公路）**：ResNet 不再强迫网络块直接拟合目标映射 `H(x)`，而是拟合残差 `F(x) = H(x) - x`，令输出为 `y = x + F(x)`。它的魔力在反向传播时一览无余：`∂L/∂x = ∂L/∂y · (I + ∂F(x)/∂x)`。即使深层权重 `∂F(x)/∂x` 非常微小，单位矩阵 `I` 依然保证上游梯度 `∂L/∂y` 可以**无衰减地直达第一层**！同时，若某层多余，网络只需把 `F(x)` 学成 `0`（权重趋零）就能轻松退化为恒等映射，彻底终结了深层网络的"退化现象"（Degradation Problem）。'
              ]
            },
            {
              type: 'diagram',
              title: '图 10-2：普通深层网络（梯度连乘衰减）vs 残差网络（恒等梯度高速公路）',
              content: `普通 50 层深网（Plain Net）：
  x ─▶ [Block 1] ─▶ [Block 2] ─▶ ... ─▶ [Block 50] ─▶ Loss
  反向梯度：∂L/∂x = ∂L/∂y · J₅₀ · J₄₉ · ... · J₁   (若每层 ||J|| ≈ 0.8，0.8⁵⁰ ≈ 1.4e-5 梯度彻底消失！)

残差 50 层深网（ResNet / Transformer Backbone）：
            ┌─────── 恒等捷径 (Identity Shortcut，梯度无损直通 +1) ───────┐
            │                                                            ▼
  x ────────┴──▶ [Norm → Linear/Conv → Act → Linear/Conv: F(x)] ───────▶ (+) ──▶ y = x + F(x)

  反向梯度展开：∂L/∂x = ∂L/∂y · ( I  +  ∂F/∂x )
                                 ▲       ▲
                     无损高速通道 │       └── 局部非线性精修通道`
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 2.x 诊断实验：对比 50 层网络中初始化与残差连接对信号/梯度的拯救作用',
              content: `import math
import torch
import torch.nn as nn


def run_depth_experiment(mode: str, depth: int = 50, dim: int = 256):
    torch.manual_seed(0)
    layers = nn.ModuleList([nn.Linear(dim, dim, bias=False) for _ in range(depth)])

    for layer in layers:
        if mode == "naive_std1":
            # 灾难做法：标准正态 N(0, 1)，每层方差放大 256 倍！
            nn.init.normal_(layer.weight, mean=0.0, std=1.0)
        elif mode == "kaiming_plain":
            # Kaiming 初始化：std = sqrt(2 / dim) 精准抵消 ReLU 砍半效应
            nn.init.kaiming_normal_(layer.weight, nonlinearity="relu")
        elif mode == "kaiming_residual":
            # 残差分支末尾按 1/sqrt(depth) 缩放，保持全网主干方差稳定在 O(1)
            nn.init.normal_(layer.weight, mean=0.0, std=math.sqrt(2.0 / dim) / math.sqrt(depth))

    x = torch.randn(32, dim, requires_grad=True)
    h = x
    for layer in layers:
        out = torch.relu(layer(h))
        h = (h + out) if mode == "kaiming_residual" else out

    loss = h.pow(2).mean()
    loss.backward()
    print(f"[{mode:16s}] final_act_std={h.std().item():.4e} | input_grad_norm={x.grad.norm().item():.4e}")


for m in ["naive_std1", "kaiming_plain", "kaiming_residual"]:
    run_depth_experiment(m)`
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、让百层深网可训练的四大支柱（下）：归一化演进与正则化铁律',
          blocks: [
            {
              type: 'text',
              content: '即便做好了初始化与残差连接，随着参数不断更新，深层激活分布依然会剧烈漂移、部分通道的数值尺度可能相差几个数量级，导致损失曲面呈现极端狭长的"病态峡谷"，迫使学习率一降再降。**支柱三：归一化（Normalization）**通过把激活分布重新拉回稳定尺度，极大平滑了优化地形（Santurkar et al., 2018 证明其核心贡献是显著降低梯度 Lipschitz 常数，让大步长学习率成为可能）。\n\n而在架构演进史上，归一化经历了从 **BatchNorm → LayerNorm → RMSNorm** 的清晰代际升级，同时在 Transformer 中完成了从 **Post-LN** 到 **Pre-LN** 的关键迁移。'
            },
            {
              type: 'table',
              title: '表 10-2：BatchNorm vs LayerNorm vs GroupNorm vs RMSNorm 全方位工程对比',
              headers: ['归一化方式', '统计量计算维度（以张量形状为例）', '依赖 Batch Size？', 'Train / Eval 行为差异', '典型主战场'],
              rows: [
                [
                  '**BatchNorm**',
                  '跨批次与空间 `(N, H, W)` 求均值方差，每个通道 `C` 独立',
                  '**强依赖**（Batch ≤ 4 时统计噪声巨大导致掉点）',
                  '**有差异**：训练用当前 Batch 统计并更新 EMA；推理改用全局 `running_mean/var`',
                  '经典 CNN（ResNet / YOLO，需大 Batch 或 SyncBN）'
                ],
                [
                  '**GroupNorm**',
                  '在单样本内把 `C` 分成 `G` 组，对 `(C/G, H, W)` 归一化',
                  '不依赖（单张图也能稳定跑）',
                  '完全一致',
                  '目标检测/分割小 Batch 视觉任务、Diffusion U-Net'
                ],
                [
                  '**LayerNorm**',
                  '在单个 Token 内部沿特征维 `D` 求均值 `μ` 与方差 `σ²`',
                  '完全不依赖，天然适配变长序列与流式解码',
                  '完全一致（无 running stats 污染风险）',
                  'BERT、GPT-2/3、ViT、ConvNeXt'
                ],
                [
                  '**RMSNorm**',
                  '去掉均值中心化！仅用均方根 `RMS(x) = √(mean(x²) + ε)` 缩放，保留可学习增益 `γ`',
                  '完全不依赖',
                  '完全一致，且省去一次均值归约通信，算子提速 **15%–40%**',
                  '**现代 LLM 绝对主流**：LLaMA 1/2/3、Qwen、DeepSeek、Gemma、Mistral'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'ℹ️ 为什么现代大模型全员采用 Pre-LN 而非原始 Transformer 的 Post-LN？',
              content: '原始 2017 Transformer 使用 **Post-LN**：`y = LayerNorm(x + SubLayer(x))`。注意 LayerNorm 挡在了残差主干上！反向传播经过 LayerNorm 时梯度会被其 Jacobian 缩放，导致靠近输入层的梯度极不稳定，必须极度精细地调整 Warmup，稍有不慎就训练发散。\n\n现代 GPT-2 / LLaMA 全面改用 **Pre-LN**：`y = x + SubLayer(RMSNorm(x))`。此时归一化只在子层内部，**残差主干 `x → y` 上没有任何阻碍，梯度真正 100% 无损直达底层**，让千亿参数模型即便极短 Warmup 也能丝滑收敛。'
            },
            {
              type: 'text',
              content: '**支柱四：正则化双剑客（Dropout 与 Weight Decay）**。\n\n- **Inverted Dropout（反向缩放丢弃）**：训练时以概率 `p` 随机将神经元置零，并把存活神经元乘以 `1 / (1 - p)`，保证训练与推理期激活期望值严格相等（因此推理期关闭 Dropout 时无需任何额外乘数）。需要注意的是，**大规模 LLM 预训练阶段通常设 `dropout = 0.0`**——因为万亿 Token 数据几乎只过 1 个 Epoch，模型处于欠拟合而非过拟合状态，Dropout 反而浪费宝贵容量；但在小数据微调（SFT）、视觉分类与表格模型中，Dropout 依然是防过拟合利器。\n- **Weight Decay（权重衰减）**：持续把权重拉向原点，惩罚过大的参数范数，压平决策边界。下一章我们将深入剖析为什么现代优化必须使用 **AdamW 的解耦权重衰减**。'
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 2.x 手写工业级 RMSNorm 与 Pre-LN 残差块（对标 PyTorch 2.4+ nn.RMSNorm）',
              content: `import torch
import torch.nn as nn


class RMSNorm(nn.Module):
    """LLaMA / Qwen / DeepSeek 同款 RMSNorm（计算均方根时升精度到 fp32 防止下溢）"""
    def __init__(self, dim: int, eps: float = 1e-6):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(dim))

    def _norm(self, x: torch.Tensor) -> torch.Tensor:
        # rsqrt = 1 / sqrt，单条融合指令比 1.0 / torch.sqrt() 更快更省显存
        return x * torch.rsqrt(x.pow(2).mean(dim=-1, keepdim=True) + self.eps)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # 混合精度训练关键技巧：在 fp32 下完成平方与均值归约，再转回原 dtype (bf16/fp16)
        out = self._norm(x.float()).type_as(x)
        return out * self.weight


class PreNormResidualBlock(nn.Module):
    """Pre-LN 结构：主干通道无遮挡，确保百层深网梯度畅通无阻"""
    def __init__(self, dim: int, dropout: float = 0.1):
        super().__init__()
        self.norm = RMSNorm(dim)
        self.ffn = nn.Sequential(
            nn.Linear(dim, dim * 4, bias=False),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(dim * 4, dim, bias=False),
            nn.Dropout(dropout),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x + self.ffn(self.norm(x))


x = torch.randn(4, 32, 512, dtype=torch.bfloat16)
custom_norm = RMSNorm(512).to(torch.bfloat16)
official_norm = nn.RMSNorm(512, eps=1e-6).to(torch.bfloat16)
max_diff = (custom_norm(x) - official_norm(x)).abs().max().item()
print(f"Custom RMSNorm vs PyTorch nn.RMSNorm max diff: {max_diff:.2e}")`
            },
            {
              type: 'qa',
              items: [
                {
                  q: '为什么说 ResNet 把目标改写成 F(x) = H(x) - x 后，学习恒等映射变得更容易？',
                  a: '如果没有残差连接，要让 2 层非线性网络输出恒等于输入 `x`，优化器必须精确协同权重矩阵和偏置，在 ReLU 截断下把 `x` 无损重建出来，这在高维非线性空间里极其困难。有了 `y = x + F(x)` 之后，只要让该块的权重趋近于 `0`（Weight Decay 天然就偏向小权重！），`F(x) → 0`，输出就自动变成精准的恒等映射 `y = x`。这相当于给深度网络设置了"最差也不比浅层差"的保底先验。'
                },
                {
                  q: 'RMSNorm 去掉了均值减法（Re-centering），为什么大模型效果不仅没降，反而训练更快？',
                  a: 'Zhang & Sennrich (2019) 通过消融实验发现，LayerNorm 真正带来训练稳定性的核心功臣是**重新缩放不变性（Re-scaling Invariance）**，即控制激活向量的 L2 范数尺度，而减去均值的平移不变性贡献微乎其微。在 GPU 上，LayerNorm 需要两次全向量规约（先算均值再算方差）带来额外的显存同步开销；RMSNorm 只需一次平方和归约，显著降低了 Memory-bound 瓶颈，在大模型千亿级 Token 训练中直接省下可观的算力成本。'
                },
                {
                  q: '既然 BatchNorm 在视觉领域很强，为什么目标检测（Faster R-CNN / Mask R-CNN）或小 Batch 微调经常弃用普通 BatchNorm？',
                  a: '高分辨率目标检测和实例分割每张图占显存极大，单卡 Batch Size 往往只有 1~4 张。BatchNorm 在 Batch=2 时估算出的批均值和批方差噪声极大，与推理阶段全局 `running_mean/var` 严重失配，导致 mAP 暴跌。工程上有两种标准解法：一是改用不依赖 Batch 维度的 **GroupNorm / LayerNorm**；二是在多卡训练中启用 **SyncBatchNorm**（通过 `AllReduce` 跨所有 GPU 聚合全局 Batch 统计量，但会引入额外通信延迟）。'
                }
              ]
            }
          ]
        }
      ]
    },

    // =========================================================================
    // Chapter 11: PyTorch 2.x 工业级工程实战、显存管理与经典 Bug 排雷
    // =========================================================================
    {
      id: 'pytorch-training-template',
      title: '11. PyTorch 2.x 工业级工程实战、显存管理与经典 Bug 排雷',
      difficulty: '高级',
      readTime: '36 分钟',
      summary: '跨越"能跑通 demo"与"工业级训练管线"之间的鸿沟：吃透 GPU 显存构成与 Autograd 上下文、高吞吐 DataLoader、AdamW 解耦权重衰减、bf16/fp16 混合精度、梯度累积裁剪与 torch.compile，彻底消灭 PyTorch Top 7 静默致命 Bug。',
      tags: ['PyTorch 2.x', 'AMP 混合精度', 'AdamW', '显存管理', 'Bug 排雷'],
      books: [
        '《动手学深度学习》Ch.5 & Ch.11–Ch.12',
        '《Deep Learning (花书)》Ch.8 Optimization',
        'PyTorch 2.x Official Performance Tuning Guide'
      ],
      enterpriseContext: '在真实 AI 团队中，80% 的训练故障并非算法创意错了，而是 DataLoader 把百万级 GPU 喂成了 12% 利用率、fp16 忘记 unscale 导致梯度裁废、或一行 `total_loss += loss` 跑了几个小时后突发 CUDA OOM。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、Tensor 显存解剖、Autograd 上下文与高吞吐 DataLoader 管线',
          blocks: [
            {
              type: 'text',
              content: '精通 PyTorch 工程的第一步，是对**每一字节 GPU 显存的去向**与**张量内存视图机制**了如指掌。一个 PyTorch `Tensor` 底层由连续内存块 `Storage` 和轻量元信息（`shape`、`stride`、`dtype`、`device`）组成。`transpose()` / `permute()` 只修改 `stride`（零拷贝），导致张量变为**非连续（Non-contiguous）**；此时调用 `view()` 会直接报错，而 `reshape()` 会在必要时隐式触发 `.contiguous()` 拷贝。\n\n在评估、特征提取或目标网络（如 RL/EMA）计算时，必须精准选用 Autograd 控制上下文，避免白白保留庞大的前向计算图：'
            },
            {
              type: 'table',
              title: '表 11-1：detach() vs torch.no_grad() vs torch.inference_mode() 底层差异',
              headers: ['API', '作用范围', '是否构建计算图', '额外性能优势与注意事项'],
              rows: [
                [
                  '`tensor.detach()`',
                  '单个张量',
                  '截断该张量与历史计算图的梯度回传',
                  '与原张量**共享底层内存**（零拷贝）。常用于 GAN 判别器阻断生成器梯度、EMA 权重更新、记录脱离计算图的张量。'
                ],
                [
                  '`with torch.no_grad():`',
                  '上下文内所有算子',
                  '不构建计算图，大幅节省激活显存',
                  '保留张量版本追踪，允许后续退出上下文后继续参与求导运算。适用于验证集评估、冻结 Backbone 抽特征。'
                ],
                [
                  '`with torch.inference_mode():`',
                  '上下文内所有算子（PyTorch 1.9+）',
                  '不构建计算图，且彻底关闭 View 追踪与 Version Counter 维护',
                  '**线上推理与纯验证首选（比 `no_grad` CPU 调度开销更低）**！注意：在内部创建的张量无法在外部直接参与任何 Autograd 原地修改。'
                ]
              ]
            },
            {
              type: 'diagram',
              title: '图 11-1：混合精度训练下 GPU 显存四大组成（以 N 参数量、AdamW 优化器为例）',
              content: `┌────────────────────────────────────────────────────────────────────────────┐
│                        GPU HBM 显存四大组成总览                              │
├─────────────────────────────┬──────────────────────────────────────────────┤
│ 1. 模型权重 (Parameters)     │ bf16/fp16 副本: 2N Bytes                     │
├─────────────────────────────┼──────────────────────────────────────────────┤
│ 2. 梯度缓冲 (Gradients)      │ bf16/fp16 梯度: 2N Bytes (或 fp32 4N Bytes)   │
├─────────────────────────────┼──────────────────────────────────────────────┤
│ 3. AdamW 优化器状态          │ fp32 Master 权重(4N) + 一阶矩 m(4N) + 二阶矩 v(4N) │
│    (静态显存最大头！)        │ 合计高达 12N Bytes！                          │
│                             │ ──▶ 静态总计约 16N Bytes (7B 模型光静态就占 112GB!) │
├─────────────────────────────┼──────────────────────────────────────────────┤
│ 4. 前向中间激活值            │ 与 Batch Size × 序列长度 × 层数 成正比！       │
│    (Activations - 动态大头)  │ 反向传播需复用；可通过 Activation Checkpointing 换算力 │
└─────────────────────────────┴──────────────────────────────────────────────┘`
            },
            {
              type: 'text',
              content: '显存管住了，第二个决定训练速度的命门是 **CPU → GPU 数据供给管线**。默认 `DataLoader(num_workers=0)` 会在主进程同步读盘与数据增强，GPU 算完一个 Batch 只能干等 CPU 喂下一批，导致 `nvidia-smi` 利用率惨跌至 10%~20%。工业级管线必须打通四件套：\n1. **`num_workers > 0`**（通常设为 `4 ~ 8 × 每卡 CPU 核数比例`，通过多进程提前预取解码）；\n2. **`pin_memory=True`**（把 CPU 张量分配在不可换出的页锁定内存中，开启 GPU DMA 引擎直传，跳过一次主机内存拷贝）；\n3. **`persistent_workers=True`**（避免每个 Epoch 结束销毁并重建 Worker 进程带来的数秒卡顿）；\n4. **`batch.to(device, non_blocking=True)`**（让主机到显卡的 H2D 拷贝与 GPU 计算流异步重叠）。'
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 2.x 高吞吐 Dataset / DataLoader 异步传输与显存监测范式',
              content: `import torch
from torch.utils.data import Dataset, DataLoader


class FastTensorDataset(Dataset):
    """工业实践：重型 I/O 或 Tokenization 应提前离线预处理为内存映射文件 (memmap/parquet)"""
    def __init__(self, n_samples: int = 10000, seq_len: int = 256, vocab_size: int = 8192):
        self.tokens = torch.randint(0, vocab_size, (n_samples, seq_len + 1), dtype=torch.long)

    def __len__(self) -> int:
        return len(self.tokens)

    def __getitem__(self, idx: int):
        chunk = self.tokens[idx]
        return chunk[:-1], chunk[1:]  # (input_ids, labels)


def build_dataloader(dataset: Dataset, batch_size: int, is_train: bool) -> DataLoader:
    use_cuda = torch.cuda.is_available()
    num_workers = 4 if use_cuda else 0
    return DataLoader(
        dataset,
        batch_size=batch_size,
        shuffle=is_train,
        drop_last=is_train,            # 防止最后一个极小残留 Batch 导致编译重编译或 BN 抖动
        num_workers=num_workers,
        pin_memory=use_cuda,           # 页锁定内存：加速 CPU -> GPU DMA 传输
        persistent_workers=num_workers > 0,
        prefetch_factor=2 if num_workers > 0 else None,
    )


def report_vram(tag: str = ""):
    if torch.cuda.is_available():
        alloc = torch.cuda.memory_allocated() / (1024 ** 2)
        peak = torch.cuda.max_memory_allocated() / (1024 ** 2)
        print(f"[VRAM {tag}] current={alloc:.1f} MB | peak={peak:.1f} MB")


# 异步拷贝用法（须配合 pin_memory=True 才会真正异步）
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
loader = build_dataloader(FastTensorDataset(), batch_size=32, is_train=True)
x, y = next(iter(loader))
x = x.to(device, non_blocking=True)
y = y.to(device, non_blocking=True)
report_vram("after_h2d_transfer")`
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、优化器演进（SGD → Momentum → Adam → AdamW）与黄金学习率调度',
          blocks: [
            {
              type: 'text',
              content: '优化器的本质，是如何利用带噪声的小批量梯度 `g_t` 在亿维非凸地形中又快又稳地走向泛化极小值。从经典 SGD 到如今一统大模型的 **AdamW**，每一步升级都精准切中了前代的痛点：'
            },
            {
              type: 'table',
              title: '表 11-2：主流优化器核心更新公式、直觉与适用场景对比',
              headers: ['优化器', '核心状态与更新直觉', '核心优势 / 缺陷', '工业界适用场景'],
              rows: [
                [
                  '**SGD**',
                  '`θ ← θ - η · g_t`',
                  '无额外显存开销；但在狭长峡谷地形剧烈震荡，且对所有参数统一学习率，极易卡在鞍点。',
                  '仅作基线或教学演示'
                ],
                [
                  '**SGD + Momentum**',
                  '维护速度动量 `v_t = βv_{t-1} + g_t`，`θ ← θ - η · v_t`',
                  '像滚下山坡的重球，抑制垂直方向震荡并加速沿峡谷主方向前进；往往具有极佳的视觉泛化能力，但超参敏感、收敛慢。',
                  '经典 CNN 图像分类/检测（ResNet、YOLO 仍常用）'
                ],
                [
                  '**Adam**',
                  '同时维护一阶矩 `m_t`（动量）与二阶矩 `v_t`（历史梯度平方均值），偏差修正后 `θ ← θ - η · m̂_t / (√v̂_t + ε)`',
                  '为每个参数自动缩放步长，开箱即用收敛飞快。**隐蔽缺陷**：若在 Loss 里加 L2 正则（`g_t ← g_t + λθ`），衰减项会被 `√v̂_t` 除掉，梯度大的权重反而衰减得少，**L2 正则不再等价于真正的权重衰减**！',
                  '已被 AdamW 全面替代'
                ],
                [
                  '**AdamW（现代绝对标准）**',
                  '将权重衰减与自适应梯度彻底**解耦**：先按原始梯度做 Adam 更新，再直接按比例收缩权重：`θ ← (1 - ηλ)θ - η · m̂_t / (√v̂_t + ε)`',
                  '每个参数都获得恒定、可预测的权重衰减力度，泛化能力全面反超原生 Adam（Loshchilov & Hutter, ICLR 2019）。',
                  '**Transformer、LLM、ViT、Diffusion 及绝大多数深度学习任务默认首选**'
                ]
              ]
            },
            {
              type: 'text',
              content: '配齐了 AdamW，还必须遵循两条工业界铁律：\n\n1. **按维度做参数分组（Parameter Groups）**：绝对不要把 `model.parameters()` 一锅端塞进 `AdamW(..., weight_decay=0.1)`！**只有 2D 及以上的权重矩阵**（Linear/Conv/Embedding）应该施加权重衰减；所有 **1D 参数**（`bias`、`LayerNorm.weight`、`RMSNorm.weight`）的缩放因子本身就围绕 `1.0` 或 `0.0` 微调，强行拉向 `0` 会破坏归一化通道尺度，必须归入 `weight_decay = 0.0` 组。\n2. **Linear Warmup + Cosine Annealing（线性预热 + 余弦退火）**：训练最开始的几百步，模型权重是随机的、梯度方向混乱，同时 Adam 的二阶矩估计 `v_t` 采样不足，若直接上高学习率极易把注意力权重打飞（发散成 NaN）。**前 2%~5% 的 Step 从 0 线性升温到 `max_lr`**，度过危险期后按**余弦曲线平滑降温至 `min_lr`（通常为 `0.1 × max_lr`）**，让参数在后期安稳落入宽阔平坦的极小值盆地。'
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 2.x 工业标准：AdamW 参数分组（Karpathy nanoGPT 范式）+ Warmup Cosine 调度器',
              content: `import math
import torch
import torch.nn as nn


def configure_adamw(
    model: nn.Module,
    lr: float = 3e-4,
    weight_decay: float = 0.1,
    betas: tuple[float, float] = (0.9, 0.95),
) -> torch.optim.AdamW:
    """将 >=2D 权重矩阵与 1D Bias/Norm 分离，并自动启用 CUDA Fused AdamW 加速"""
    param_dict = {n: p for n, p in model.named_parameters() if p.requires_grad}

    decay_params = [p for n, p in param_dict.items() if p.ndim >= 2]
    no_decay_params = [p for n, p in param_dict.items() if p.ndim < 2]

    optim_groups = [
        {"params": decay_params, "weight_decay": weight_decay},
        {"params": no_decay_params, "weight_decay": 0.0},
    ]
    print(f"Decay tensors: {len(decay_params)} | No-decay (1D bias/norm): {len(no_decay_params)}")

    # PyTorch 2.x 在 CUDA 上启用 fused=True 可把所有参数更新融合成单次内核启动，提速显著
    use_fused = torch.cuda.is_available()
    return torch.optim.AdamW(optim_groups, lr=lr, betas=betas, eps=1e-8, fused=use_fused)


def get_cosine_warmup_lr(step: int, warmup_steps: int, total_steps: int, max_lr: float, min_lr: float) -> float:
    # 阶段 1：线性预热（防止初始大方差梯度把深层网络打飞）
    if step < warmup_steps:
        return max_lr * (step + 1) / max(1, warmup_steps)
    # 阶段 2：超过总步数后维持底薪学习率
    if step >= total_steps:
        return min_lr
    # 阶段 3：余弦退火平滑收敛
    progress = (step - warmup_steps) / max(1, total_steps - warmup_steps)
    coeff = 0.5 * (1.0 + math.cos(math.pi * progress))
    return min_lr + coeff * (max_lr - min_lr)


demo_model = nn.Sequential(nn.Linear(256, 512), nn.LayerNorm(512), nn.GELU(), nn.Linear(512, 10))
optimizer = configure_adamw(demo_model, lr=3e-4, weight_decay=0.1)
print("Step 0/100/500/1000 LRs:", [round(get_cosine_warmup_lr(s, 100, 1000, 3e-4, 3e-5), 6) for s in (0, 100, 500, 1000)])`
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、训练加速三板斧：AMP（bf16/fp16）、梯度累积裁剪与 torch.compile',
          blocks: [
            {
              type: 'text',
              content: '在现代 NVIDIA GPU（Ampere A100/RTX 3090、Hopper H100、Ada RTX 4090）上，Tensor Core 的低精度矩阵乘算力是 FP32 的 **2~8 倍**，同时激活显存减半。要吃满硬件红利同时保证数值绝不崩盘，必须掌握工业级三板斧：**AMP 自动混合精度**、**梯度累积 + 梯度裁剪**与 **`torch.compile` 算子融合**。'
            },
            {
              type: 'table',
              title: '表 11-3：FP32 vs FP16 vs BF16 浮点位宽结构与训练稳定性对比',
              headers: ['精度格式', '位宽分布（符号/指数/尾数）', '最大可表示正数（动态范围）', '是否需要 GradScaler？', '工程选型建议'],
              rows: [
                [
                  '**FP32**',
                  '1 / 8 / 23（32 bit）',
                  '`~3.4 × 10³⁸`',
                  '不需要',
                  '主权重 Master Copy、Norm/Softmax 归约、Loss 计算保持 FP32'
                ],
                [
                  '**FP16**',
                  '1 / **5** / 10（16 bit）',
                  '仅 **`65,504`**（极易上溢成 `Inf/NaN` 或梯度下溢成 `0`！）',
                  '**强制需要 `GradScaler`**（动态放大 Loss 防下溢，溢出时自动跳过步进并缩半倍数）',
                  '仅在不支持 bf16 的老卡（T4 / V100 / RTX 20 系列）使用'
                ],
                [
                  '**BF16 (Brain Float 16)**',
                  '1 / **8** / 7（16 bit）',
                  '**`~3.4 × 10³⁸`**（与 FP32 动态范围完全一致！）',
                  '**不需要 `GradScaler`**（几乎不会上溢或梯度下溢）',
                  '**Ampere (A100/3090) 及以上显卡无脑首选！** 兼得 16-bit 速度与 FP32 稳定性'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🚀 必背执行顺序：AMP (fp16) + 梯度累积 + 梯度裁剪的精确协作流程',
              content: '1. **梯度累积缩放**：若目标全局 Batch = 256，但单卡最多塞 32，则设 `accum_steps = 8`。每个微批次必须计算 `loss = raw_loss / accum_steps`，再反向传播，确保累积 8 次后的梯度严格等于大 Batch 的平均梯度。\n2. **先 Unscale 再 Clip**：若启用了 `fp16 + GradScaler`，`backward()` 产出的梯度是被放大了数千倍的！执行 `clip_grad_norm_(..., max_norm=1.0)` 之前**必须先调用 `scaler.unscale_(optimizer)`**，否则你在错误的缩放尺度上裁剪，等价于把所有梯度强行砍废！\n3. **`torch.compile(model)` 零代码改造成倍提速**：PyTorch 2.x 的 `torch.compile` 底层经由 **TorchDynamo（捕获 Python 字节码计算图）→ AOTAutograd（联合前反向图）→ TorchInductor（生成融合 Triton GPU 内核）**，将原本多次读写 GPU 显存的逐元素操作（如 `Bias + GELU + Dropout + Residual`）融合为单次 Kernel 执行，典型带来 **1.3× ~ 2.2× 免费吞吐提升**。'
            },
            {
              type: 'code',
              lang: 'python',
              title: '可直接复用的 PyTorch 2.x 工业级训练循环模板（AMP + 梯度累积 + 裁剪 + torch.compile）',
              content: `import torch
import torch.nn as nn
from contextlib import nullcontext


def train_one_epoch(
    model: nn.Module,
    loader,
    optimizer: torch.optim.Optimizer,
    criterion: nn.Module,
    device: torch.device,
    accum_steps: int = 4,
    max_grad_norm: float = 1.0,
) -> float:
    model.train()  # 务必显式切回训练态（激活 Dropout 与 BN 统计更新）

    # 自动选择最佳混合精度：优先 bf16（无需 GradScaler），老卡降级 fp16 + GradScaler
    use_cuda = device.type == "cuda"
    use_bf16 = use_cuda and torch.cuda.is_bf16_supported()
    amp_dtype = torch.bfloat16 if use_bf16 else torch.float16
    use_scaler = use_cuda and (amp_dtype == torch.float16)

    scaler = torch.amp.GradScaler("cuda", enabled=use_scaler)
    autocast_ctx = torch.amp.autocast("cuda", dtype=amp_dtype) if use_cuda else nullcontext()

    optimizer.zero_grad(set_to_none=True)  # set_to_none=True 省显存且比清零更快
    total_loss = 0.0
    num_steps = 0

    for step, (inputs, targets) in enumerate(loader, start=1):
        inputs = inputs.to(device, non_blocking=True)
        targets = targets.to(device, non_blocking=True)

        with autocast_ctx:
            logits = model(inputs)
            raw_loss = criterion(logits, targets)
            loss = raw_loss / accum_steps  # 关键：除以累积步数以维持等价大 Batch 梯度幅度

        scaler.scale(loss).backward()

        # 累积满 accum_steps 或到达最后一个 Batch 时统一执行一步参数更新
        is_update_step = (step % accum_steps == 0) or (step == len(loader))
        if is_update_step:
            # 关键：fp16 下裁剪梯度前必须先反缩放回真实梯度量级
            scaler.unscale_(optimizer)
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=max_grad_norm)

            scaler.step(optimizer)
            scaler.update()
            optimizer.zero_grad(set_to_none=True)

        # 关键：必须用 .item() 取出纯 Python float，严禁 total_loss += raw_loss 挂载计算图！
        total_loss += raw_loss.item()
        num_steps += 1

    return total_loss / max(1, num_steps)


@torch.inference_mode()
def evaluate(model: nn.Module, loader, criterion: nn.Module, device: torch.device) -> float:
    model.eval()  # 关键：关闭 Dropout，锁定 BatchNorm running stats
    total_loss, n = 0.0, 0
    for inputs, targets in loader:
        inputs = inputs.to(device, non_blocking=True)
        targets = targets.to(device, non_blocking=True)
        logits = model(inputs)
        total_loss += criterion(logits, targets).item()
        n += 1
    return total_loss / max(1, n)

# 生产部署提速一行开启（首次迭代会花 15~40s 编译融合 Triton Kernel，之后步步起飞）：
# model = torch.compile(model)`
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、血泪总结：PyTorch Top 7 静默致命 Bug 排雷清单',
          blocks: [
            {
              type: 'text',
              content: '最折磨 AI 工程师的从来不是抛出 `Traceback` 的语法报错，而是**代码跑得飞快、全程零报错，但模型准确率卡在随机猜测、或训到半夜突然 OOM** 的"静默 Bug（Silent Bugs）"。下面这份 Top 7 排雷清单，请直接刻进肌肉记忆：'
            },
            {
              type: 'table',
              title: '表 11-4：PyTorch 生产环境 Top 7 静默致命 Bug 诊断与修复速查表',
              headers: ['#', '静默错误写法 ❌', '线上故障症状与底层机理', '标准正确修复 ✅'],
              rows: [
                [
                  '**1**',
                  '循环内漏写 `optimizer.zero_grad()`',
                  'PyTorch 默认累加 `.grad`（为方便梯度累积/多分支），漏清零导致历史所有 Step 梯度雪球般越滚越大，Loss 剧烈震荡或飞出 `NaN`。',
                  '每步更新后调用 `optimizer.zero_grad(set_to_none=True)`'
                ],
                [
                  '**2**',
                  '验证/测试集漏写 `model.eval()`',
                  'Dropout 仍在随机丢弃神经元导致同一输入两次预测结果不同；更致命的是验证集数据会悄悄改写 BatchNorm 的全局 `running_mean/var`！',
                  '验证前调用 `model.eval()` + `with torch.inference_mode():`，回训练前显式 `model.train()`'
                ],
                [
                  '**3**',
                  '`CrossEntropyLoss` 前先做 `F.softmax(logits)`',
                  '`nn.CrossEntropyLoss` 内部已内置数值稳定的 `LogSoftmax + NLLLoss`！对概率再做一次 Softmax（双重 Softmax）会把输出死死压在 `[0.2, 0.4]` 窄带，梯度骤降十倍，模型学不动。',
                  '模型 `forward()` 直接输出未经归一化的原始 `logits`，仅在推理看概率时再手动 `softmax`'
                ],
                [
                  '**4**',
                  '`total_loss += loss` 或 `losses.append(loss)`',
                  '`loss` 是带着完整前向计算图的 Tensor！把每步 `loss` 拼进标量/列表，会让 Python 垃圾回收器无法释放任何一步的激活显存，跑到第几百步精准 **CUDA OOM**！',
                  '记日志永远写 `total_loss += loss.item()`（或 `loss.detach().item()`）'
                ],
                [
                  '**5**',
                  '`F.mse_loss(preds, targets)` 中形状 `[B, 1]` vs `[B]`',
                  'NumPy/PyTorch 广播机制把 `[B, 1] - [B]` 悄悄扩成 **`[B, B]` 全排列矩阵**，拿第 i 个预测去减全批次所有标签！损失算得完全不对，模型彻底训废。',
                  '统一对齐形状：`preds.squeeze(-1)` 与 `targets` 同为 `[B]`，并养成写 `assert preds.shape == targets.shape` 的习惯'
                ],
                [
                  '**6**',
                  '直接 `x.view(B, H, W, C)` 转置通道',
                  '`view()` 只重解释一维连续内存，不搬运元素，直接把相邻通道和空间像素混成一锅粥，模型毫无报错但彻底学不到空间特征。',
                  '改变轴顺序必须用 `x.permute(0, 2, 3, 1).contiguous()`，需要压平时再 `reshape()`'
                ],
                [
                  '**7**',
                  '`fp16` 裁剪梯度前漏写 `scaler.unscale_(optimizer)`；或对 Bias/Norm 施加 `weight_decay`',
                  '在被放大数千倍的梯度上做 `clip_grad_norm_(1.0)` 会把真实梯度压成 `1e-4` 导致模型停滞；对 LayerNorm/RMSNorm 的 γ 参数做衰减会破坏特征尺度。',
                  '严格执行 `scaler.unscale_(opt)` → `clip_grad_norm_` → `scaler.step(opt)`；并用 `p.ndim >= 2` 分组禁用 1D 参数衰减'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'danger',
              title: '🚨 顶级炼丹师开机必做第一条：Overfit One Single Batch（单批过拟合自检）',
              content: '当你刚写完一个新模型、新 Loss 或新数据管线，**绝对不要立刻丢进 8 卡 GPU 跑 100 万条数据**！\n\n正确的工业 SOP 是：固定取出 **1 个 Batch（比如 16~32 条样本）**，关掉 Dropout 和数据增强，连续迭代 200 步。正常健康的模型与代码必须能在 30 秒内把这一个 Batch 的 Loss 压到接近 **`0.000`**（准确率 100%）。如果连 16 条样本都背不下来，99% 是上面 7 个静默 Bug 之一（如双重 Softmax、标签错位、形状广播、忘记 `step()` 或梯度断链），此时立刻排查能省下数万元 GPU 账单！'
            },
            {
              type: 'qa',
              items: [
                {
                  q: '为什么官方推荐 `optimizer.zero_grad(set_to_none=True)` 而不是传统的 `optimizer.zero_grad()`？',
                  a: '传统的 `set_to_none=False` 会为每个参数的 `.grad` 张量发起一次 GPU memset 填零操作，既耗费显存带宽，又一直占着梯度显存不释放；而 `set_to_none=True` 直接将 `.grad` 指针置为 `None`，省去了全参数清零 Kernel，且在下次 `backward()` 首次写入时直接分配并覆写，既更快又降低峰值显存。PyTorch 2.0 起已将其设为默认行为。'
                },
                {
                  q: '为什么 `nn.CrossEntropyLoss` 要把 `LogSoftmax` 和 `NLLLoss` 合并成一个算子，而不是让用户先算 `softmax` 再取 `torch.log`？',
                  a: '纯粹为了数值稳定性！假设某个 logit 高达 `100.0`，单独计算 `exp(100)` 在 fp16 下直接上溢成 `Inf`，算 `softmax` 得到 `NaN`；或者极小概率经 `softmax` 下溢为 `0.0`，紧接着 `log(0)` 直接爆出 `-Inf` 和 `NaN` 梯度。合并后的 `LogSoftmax` 内部使用 **Log-Sum-Exp 技巧**（全员先减去最大 logit `m = max(z)`）：`log(softmax(z_i)) = (z_i - m) - log(∑ exp(z_j - m))`，彻底杜绝上溢和 `log(0)`！'
                },
                {
                  q: '为什么 BF16 混合精度训练不需要 `GradScaler`，而 FP16 必须开启？',
                  a: '看指数位宽度即可秒懂：FP16 只有 **5 位指数**，最小正规数约为 `6.1e-5`、最大值仅 `65504`。深层网络反向传播中大量梯度落在 `1e-6 ~ 1e-8`，在 FP16 下会直接下溢抹零（Underflow），导致参数停止更新，所以必须用 `GradScaler` 先把 Loss 乘以 `65536` 抬高梯度再反缩放。而 BF16 拥有与 FP32 完全一致的 **8 位指数**，可表示低至 `1e-38` 的微小梯度，彻底免除了下溢烦恼。'
                }
              ]
            }
          ]
        }
      ]
    },

    // =========================================================================
    // Chapter 12: 经典深度架构演进：CNN、RNN/LSTM 为何最终走向 Attention？
    // =========================================================================
    {
      id: 'cnn-rnn-to-attention',
      title: '12. 经典深度架构演进：CNN、RNN/LSTM 为何最终走向 Attention？',
      difficulty: '高级',
      readTime: '30 分钟',
      summary: '站在第一性原理纵览深度学习十年架构演进史：吃透 CNN 的空间归纳偏置与端侧优势、解剖 RNN/LSTM 败于长程瓶颈与串行 GPU 空转的必然宿命，亲历 Bahdanau Attention 如何引爆 Transformer 时代。',
      tags: ['CNN', 'ConvNeXt', 'RNN/LSTM', 'Bahdanau Attention', '架构演进'],
      books: [
        '《动手学深度学习》Ch.6–Ch.10 CNN/RNN/Attention',
        '《Deep Learning (花书)》Ch.9–Ch.10',
        'Bahdanau et al. (2014) & Vaswani et al. (2017)'
      ],
      enterpriseContext: '技术选型与高级面试常被追问："既然 Transformer 一统大模型，为什么自动驾驶端侧、工业质检和医疗小样本还在大量用 CNN？为什么 NLP 彻底淘汰了 LSTM？" 唯有从归纳偏置与 GPU 硬件并行度出发，才能给出滴水不漏的架构级回答。',
      sections: [
        {
          id: 'sec-1',
          heading: '一、CNN 的归纳偏置与演进：为何 CNN 在端侧视觉依然坚挺？',
          blocks: [
            {
              type: 'text',
              content: '如果把一张 `224 × 224 × 3` 的彩色图片直接展平喂给全连接 MLP，仅第一层隐藏层（1024 神经元）就需要 **1.54 亿参数**，而且彻底丢失了像素之间的二维邻域关系。**卷积神经网络（CNN）**通过往网络结构中硬编码了两大强悍的**视觉归纳偏置（Inductive Bias）**，一举破解了参数爆炸与样本效率问题：\n\n1. **局部感受野（Local Receptive Field）**：每个 `3×3` 或 `7×7` 卷积核只看局部像素邻域，通过逐层堆叠与下采样，从底层边缘/纹理组合到中层器官/部件，再聚合到顶层语义物体。\n2. **权值共享与平移等变性（Weight Sharing & Translation Equivariance）**：同一个卷积核滑过整张图片，不论一只猫出现在画面左上角还是右下角，都能用同一组权重提取出等价的特征响应，即 `Conv(Shift(x)) = Shift(Conv(x))`。'
            },
            {
              type: 'text',
              content: '过去十年 CNN 架构持续自我革新：从 AlexNet/VGG 堆叠 `3×3` 卷积，到 **ResNet（2015）** 引入残差连接与 `1×1 → 3×3 → 1×1` Bottleneck 突破百层深度，再到 **MobileNet** 用深度可分离卷积（Depthwise Separable Conv）打进手机端，直至 **ConvNeXt（2022）** 反向吸收 Transformer 的设计精髓（`7×7` 大核深度卷积 + 倒残差 MLP + LayerNorm + GELU），证明纯 CNN 在 ImageNet 与目标检测上依然能与 Swin Transformer 掰手腕。\n\n那么，**为什么 ViT（Vision Transformer）最终主导了超大尺度视觉与多模态大模型，而 CNN 仍在端侧视觉屹立不倒？**核心在于**归纳偏置与数据规模的权衡（Inductive Bias vs. Data Scaling）**与**计算复杂度**：'
            },
            {
              type: 'table',
              title: '表 12-1：经典 CNN (ResNet) vs 现代 CNN (ConvNeXt) vs ViT 架构选型全景对比',
              headers: ['对比维度', '经典 CNN (ResNet)', '现代 CNN (ConvNeXt)', 'Vision Transformer (ViT)'],
              rows: [
                [
                  '**核心归纳偏置**',
                  '强局部性 + 严格平移等变性',
                  '较大局部核 (`7×7` DWConv) + 层次化金字塔特征',
                  '**几乎无 2D 空间先验**（仅把图切成 `16×16` Patch 序列，靠全局自注意力从数据中学空间关系）'
                ],
                [
                  '**小样本数据效率**',
                  '**极高**（几千张工业质检图也能快速收敛）',
                  '**高**（兼顾先验与现代归一化）',
                  '从零训练易过拟合，强依赖大规模预训练（ImageNet-21K / CLIP 亿级图文）'
                ],
                [
                  '**超大尺度 Scaling 上限**',
                  '遇到瓶颈（强先验在亿级数据下反成天花板）',
                  '中高（高分辨率密集预测表现优异）',
                  '**天花板最高！** 随着数据与算力暴涨持续提升，天然无缝接入多模态 LLM（如 LLaVA / Qwen-VL）'
                ],
                [
                  '**高分辨率复杂度与端侧延迟**',
                  '空间像素数线性 `O(HW)`，NPU/TensorRT 极度友好，**自动驾驶/手机端首选**',
                  '线性 `O(HW)`，大核深度卷积对显存带宽要求略高',
                  '原生自注意力随 Patch 数呈二次方 `O((HW)²)`，高分辨率下显存与延迟飙升'
                ]
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 2.x 实战：手写 ConvNeXt 核心模块（纯 CNN 融合 Transformer 现代设计哲学）',
              content: `import torch
import torch.nn as nn


class ConvNeXtBlock(nn.Module):
    """ConvNeXt (CVPR 2022): 7x7 Depthwise Conv + LayerNorm + Inverted Bottleneck + LayerScale"""
    def __init__(self, dim: int, layer_scale_init: float = 1e-6):
        super().__init__()
        # 1. groups=dim 即 Depthwise 卷积：每个通道独立做 7x7 空间混合，大幅降参数与 FLOPs
        self.dwconv = nn.Conv2d(dim, dim, kernel_size=7, padding=3, groups=dim)
        # 2. 用 LayerNorm 替代 BatchNorm（在 channels-last 布局下工作）
        self.norm = nn.LayerNorm(dim, eps=1e-6)
        # 3. 倒残差逐点 MLP（1x1 Conv 等价于末维 Linear）：先升维 4x 再 GELU 再降维
        self.pwconv1 = nn.Linear(dim, 4 * dim)
        self.act = nn.GELU()
        self.pwconv2 = nn.Linear(4 * dim, dim)
        # 4. LayerScale：可学习通道缩放因子，稳定极深网络残差融合
        self.gamma = nn.Parameter(layer_scale_init * torch.ones(dim))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        shortcut = x
        x = self.dwconv(x)
        x = x.permute(0, 2, 3, 1)         # (N, C, H, W) -> (N, H, W, C) 方便 LayerNorm 与 Linear
        x = self.pwconv2(self.act(self.pwconv1(self.norm(x))))
        x = self.gamma * x
        x = x.permute(0, 3, 1, 2)         # (N, H, W, C) -> (N, C, H, W)
        return shortcut + x


block = ConvNeXtBlock(dim=96)
feat = torch.randn(2, 96, 56, 56)
print("ConvNeXtBlock output:", tuple(block(feat).shape))`
            }
          ]
        },
        {
          id: 'sec-2',
          heading: '二、序列建模的黎明与死穴：RNN、LSTM 门控与 GPU 并行灾难',
          blocks: [
            {
              type: 'text',
              content: '转向文本、语音、金融时序等**变长序列数据**时，我们需要模型记住前文上下文。**循环神经网络（RNN）**提出了一个优雅的递归思路：维护一个随时间滚动更新的隐状态向量 `h_t = tanh(W_hh · h_{t-1} + W_xh · x_t + b)`，每读入一个新 Token，就把它揉进 `h_t` 中继续向后传。\n\n然而在实际训练时，对时间轴展开的反向传播（**BPTT, Backpropagation Through Time**）暴露出致命伤：从第 `T` 步把梯度传回第 `1` 步，需要对同一个循环权重矩阵 `W_hh` 连续乘 `T - 1` 次：`∂h_T / ∂h_1 = ∏ (W_hh^T · diag(1 - h_k²))`。如果 `W_hh` 的最大奇异值 `< 1`，梯度在几十步内指数消失，模型**彻底遗忘句首主语**；如果 `> 1`，梯度指数爆炸（梯度裁剪只能治爆炸，治不了消失！）。'
            },
            {
              type: 'text',
              content: '**LSTM（长短期记忆网络，1997）**与后来的简化版 **GRU（2014）** 堪称序列领域的"时间轴残差网络"：LSTM 在隐状态 `h_t` 之外额外铺设了一条**细胞状态传送带（Cell State `c_t`）**，通过**遗忘门 `f_t`、输入门 `i_t`、输出门 `o_t`** 控制信息读写：`c_t = f_t ⊙ c_{t-1} + i_t ⊙ g_t`。注意它是**逐元素加法更新**而非强行乘矩阵再过 `tanh`！当遗忘门 `f_t ≈ 1` 时，远处的梯度可以沿着 `c_t` 高速公路无损回传数百步，极大缓解了梯度消失。\n\n但即便有了 LSTM/GRU，**两座无法逾越的大山最终彻底终结了循环架构在大模型时代的统治**：'
            },
            {
              type: 'diagram',
              title: '图 12-1：RNN/LSTM 按时间轴串行依赖展开——为什么它让万人规模 GPU 核心彻底空转？',
              content: `时间步：     t=1             t=2             t=3                    t=4096
             x₁              x₂              x₃                      x₄₀₉₆
             ▼               ▼               ▼                        ▼
h₀ ──▶ [ LSTM Cell ] ─h₁─▶ [ LSTM Cell ] ─h₂─▶ [ LSTM Cell ] ─...─▶ [ LSTM Cell ] ─▶ h₄₀₉₆
c₀ ══▶ (遗忘/输入门) ═c₁═▶ (遗忘/输入门) ═c₂═▶ (遗忘/输入门) ═...═▶ (遗忘/输入门) ═▶ c₄₀₉₆
             │               │               │                        │
             ▼               ▼               ▼                        ▼
            必须等 t=1 算完   必须等 t=2 算完   必须等 t=3 算完        苦等前 4095 步！

❌ 致命伤 1（信息瓶颈）：无论读了 10 字还是 10 万字，历史全部强压进固定维度向量 (h_t, c_t)！
❌ 致命伤 2（串行非并行化）：计算 h_t 强依赖 h_{t-1}！哪怕手握上万核 H100 GPU，
            序列长度维度的并行度恒为 1，根本无法在万亿 Token 语料上做大算力 Scaling！`
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 2.x 手写融合四门控 LSTMCell（透视细胞状态加法高速公路）',
              content: `import torch
import torch.nn as nn


class ManualLSTMCell(nn.Module):
    """工业级融合投影写法：把 4 个门控的线性层合并为 1 次大矩阵乘以最大化 GPU 利用率"""
    def __init__(self, input_size: int, hidden_size: int):
        super().__init__()
        self.hidden_size = hidden_size
        # 一次性并行算出 [输入门 i, 遗忘门 f, 候选记忆 g, 输出门 o] 四个分支
        self.proj = nn.Linear(input_size + hidden_size, 4 * hidden_size)
        # 经典工程技巧（Jozefowicz 2015）：把遗忘门 bias 初始化为 +1.0，训练初期默认记住历史
        nn.init.zeros_(self.proj.bias)
        self.proj.bias.data[hidden_size : 2 * hidden_size].fill_(1.0)

    def forward(self, x_t: torch.Tensor, state: tuple[torch.Tensor, torch.Tensor]):
        h_prev, c_prev = state
        gates = self.proj(torch.cat([x_t, h_prev], dim=-1))
        i, f, g, o = gates.chunk(4, dim=-1)

        i = torch.sigmoid(i)  # 写入多少新信息
        f = torch.sigmoid(f)  # 保留多少旧记忆（时间残差开关）
        g = torch.tanh(g)     # 新候选记忆内容
        o = torch.sigmoid(o)  # 向外部暴露多少状态

        # 核心：加法更新的细胞状态高速公路，有效缓解时间维梯度消失
        c_t = f * c_prev + i * g
        h_t = o * torch.tanh(c_t)
        return h_t, c_t


cell = ManualLSTMCell(input_size=128, hidden_size=256)
h, c = torch.zeros(4, 256), torch.zeros(4, 256)
for t in range(10):  # 注意这个无法消除的 Python/时间串行循环！
    h, c = cell(torch.randn(4, 128), (h, c))
print("Final LSTM hidden shape:", tuple(h.shape))`
            }
          ]
        },
        {
          id: 'sec-3',
          heading: '三、破局时刻：Seq2Seq 信息瓶颈与 Bahdanau Attention（2014）的诞生',
          blocks: [
            {
              type: 'text',
              content: '2014 年 Sutskever 等人提出经典的 **Seq2Seq Encoder-Decoder** 机器翻译架构：Encoder RNN 读完一整句英文，把**最后一个时间步的隐状态 `c = h_T`** 当作整句的浓缩摘要，交给 Decoder RNN 逐词吐出中文翻译。\n\n这种"压缩成一根定长向量"的做法在 15 个词以内的短句上表现惊艳，但句子一旦超过 30 个词，翻译质量（BLEU 分数）就断崖式暴跌！这就像让你通读一篇 2000 字英文演讲稿，合上稿纸只凭脑中一句话印象去逐字笔译——**固定上下文向量 `c` 成了整条信息管道上最窄的瓶颈（Information Bottleneck）**。'
            },
            {
              type: 'diagram',
              title: '图 12-2：经典 Seq2Seq 固定瓶颈 vs Bahdanau Attention 动态软对齐',
              content: `【旧范式：固定上下文 Seq2Seq】
  "The" ─▶ h₁ ─▶ "black" ─▶ h₂ ─▶ "cat" ─▶ h₃ ─▶ "sat" ─▶ h₄ ═══▶ [单一向量 c] ══▶ Decoder 盲译全文
   (句首细节在漫长传递中被不断覆写冲淡！)

【历史拐点：Seq2Seq + Bahdanau Attention (2014)】
  Encoder 保留全部位置隐状态作为 Key/Value 记忆库：[ h₁("The"),  h₂("black"),  h₃("cat"),  h₄("sat") ]
                                                      ▲           ▲            ▲            ▲
  当 Decoder 正在翻译中文词 "猫" 时，                  │ α=0.05    │ α=0.15     │ α=0.75     │ α=0.05
  当前解码状态 s_{t-1} 充当 Query 主动"回头翻稿纸" ────┴───────────┴────────────┴────────────┘
                                                                      ▼
                     动态加权聚合专属上下文：c_t = 0.05·h₁ + 0.15·h₂ + 0.75·h₃ + 0.05·h₄ ──▶ 精准译出 "猫"！`
            },
            {
              type: 'text',
              content: '**Bahdanau et al. (2014)** 的神来之笔在于解放了 Decoder 的"回头查原文"能力：**不再强求把整句压成一个静态向量 `c`**，而是把 Encoder 每个词的隐状态 `[h₁, h₂, ..., h_T]` 全部保留成一张可随时检索的记忆表！每当 Decoder 生成第 `t` 个词时，它用自己当前状态 `s_{t-1}`（**Query**）去给所有源词隐状态 `h_i`（**Key**）打相关性分数：\n\n1. **打分（Alignment Score）**：Bahdanau 最初用单层感知机做加性对齐 `e_{t,i} = v^T · tanh(W_q s_{t-1} + W_k h_i)`；随后 Luong (2015) 发现直接用**点积（Dot-Product）** `e_{t,i} = s_{t-1}^T · h_i` 效果一样好，而且能直接变成 GPU 极擅长的批量矩阵乘法！\n2. **归一化（Softmax Attention Weights）**：`α_{t,i} = exp(e_{t,i}) / ∑_j exp(e_{t,j})`，得到概率分布。\n3. **加权聚合（Soft Lookup）**：`c_t = ∑_i α_{t,i} · h_i`（对 **Value** 按注意力权重加权求和）。\n\n至此，源句第 1 个词到目标句第 50 个词的信息路径长度，瞬间从 **`O(N)` 缩减为直达的 `O(1)`**！'
            },
            {
              type: 'code',
              lang: 'python',
              title: 'PyTorch 2.x 实现：Bahdanau 加性注意力 vs 现代缩放点积注意力（直通 Transformer）',
              content: `import math
import torch
import torch.nn as nn
import torch.nn.functional as F


class BahdanauAttention(nn.Module):
    """2014 里程碑：动态查询全部 Encoder 隐状态，打破固定上下文向量瓶颈"""
    def __init__(self, enc_dim: int, dec_dim: int, attn_dim: int):
        super().__init__()
        self.w_q = nn.Linear(dec_dim, attn_dim, bias=False)
        self.w_k = nn.Linear(enc_dim, attn_dim, bias=False)
        self.v = nn.Linear(attn_dim, 1, bias=False)

    def forward(self, dec_state: torch.Tensor, enc_outputs: torch.Tensor, mask=None):
        # dec_state:   [B, dec_dim]      -> 扩展时间维 [B, 1, attn_dim]
        # enc_outputs: [B, T_src, enc_dim]
        query = self.w_q(dec_state).unsqueeze(1)
        keys = self.w_k(enc_outputs)
        scores = self.v(torch.tanh(query + keys)).squeeze(-1)  # [B, T_src]

        if mask is not None:
            # 将 Padding 位置打分为极小负数，Softmax 后权重严格归零
            scores = scores.masked_fill(mask == 0, -1e9)

        attn_weights = F.softmax(scores, dim=-1)               # [B, T_src]
        # [B, 1, T_src] @ [B, T_src, enc_dim] -> [B, enc_dim]
        context = torch.bmm(attn_weights.unsqueeze(1), enc_outputs).squeeze(1)
        return context, attn_weights


def scaled_dot_product_attention(q: torch.Tensor, k: torch.Tensor, v: torch.Tensor, mask=None):
    """2017 终极进化：纯矩阵乘 GEMM，一步算完整个序列所有 Token 两两交互！"""
    d_k = q.size(-1)
    # [B, T_q, d_k] @ [B, d_k, T_k] -> [B, T_q, T_k]，除以 sqrt(d_k) 防点积方差过大令 Softmax 饱和
    scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(d_k)
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float("-inf"))
    weights = F.softmax(scores, dim=-1)
    return torch.matmul(weights, v), weights


B, T_src, H = 2, 12, 64
enc_out = torch.randn(B, T_src, H)
dec_h = torch.randn(B, H)
ctx, w = BahdanauAttention(H, H, 32)(dec_h, enc_out)
print("Bahdanau context:", tuple(ctx.shape), "weights sum:", w[0].sum().item())

sdpa_out, sdpa_w = scaled_dot_product_attention(enc_out, enc_out, enc_out)
print("Self-Attention parallel output:", tuple(sdpa_out.shape), "attention matrix:", tuple(sdpa_w.shape))`
            }
          ]
        },
        {
          id: 'sec-4',
          heading: '四、终极一跃：从 RNN+Attention 到 "Attention Is All You Need"（2017）',
          blocks: [
            {
              type: 'text',
              content: 'Bahdanau Attention 诞生后的三年（2014–2017），工业界几乎都把 Attention 当作挂在 LSTM/GRU 身上的"外挂插件"。直到 2017 年 Google Brain 团队在 ***Attention Is All You Need*** 中提出了一个石破天惊的逆向追问：\n\n**"既然 Attention 机制本身已经能让任意两个词以 `O(1)` 距离直接对话，那底层那个又慢、又无法并行、拖垮 GPU 利用率的 RNN 骨架，我们干嘛还要留着它？！"**\n\n他们毅然**彻底砍掉了循环结构**，让序列自己跟自己做注意力交互（**Self-Attention**），补上**位置编码（Positional Encoding）**保留词序感，再套上第 10 章刚学过的 **Residual Connection + Normalization + FFN**，由此诞生了统治当今 AI 世界的 **Transformer**。下面这张源自论文 Table 1 并结合现代硬件视角的终极对比表，清晰揭示了这一历史抉择的必然性：'
            },
            {
              type: 'table',
              title: '表 12-2：三大深度学习主干架构终极对比（序列长度 n，隐藏维度 d，卷积核宽 k）',
              headers: ['核心工程指标', 'CNN（一维卷积）', 'RNN / LSTM', 'Self-Attention（Transformer）'],
              rows: [
                [
                  '**单层计算复杂度**',
                  '`O(k · n · d²)`',
                  '`O(n · d²)`',
                  '`O(n² · d)`（当 `n < d` 时反而比 RNN 快；但超长上下文 `n = 128K` 时二次方开销凸显）'
                ],
                [
                  '**必须串行执行的步数（决定训练并行度）**',
                  '**`O(1)`**（全序列并行卷积）',
                  '**`O(n)`**（死穴！必须逐 Token 串行，杀死了大规模集群训练扩展性）',
                  '**`O(1)`**（全序列一次性化为大矩阵乘 `QK^T` 与 `AV`，完美吃满 GPU Tensor Core！）'
                ],
                [
                  '**任意两词间最大信息路径长度**',
                  '`O(log_k(n))`（靠膨胀卷积/深层堆叠才覆盖全局）',
                  '`O(n)`（跨长句信息衰减严重）',
                  '**`O(1)`**（任意远的两个 Token 一步直接建立高带宽语义连接）'
                ],
                [
                  '**推理期显存与状态成本**',
                  '固定窗口缓存 `O(k · d)`',
                  '**恒定 `O(d)`**（极大优势！也是 Mamba/SSM 试图复兴循环思想的原因）',
                  '需保存 **KV Cache `O(n · d)`**，随对话变长线性膨胀（催生了 GQA/MLA/PagedAttention）'
                ]
              ]
            },
            {
              type: 'callout',
              variant: 'paper',
              title: '📄 前沿视角（2024–2026）：架构史的螺旋上升——Linear Attention 与 Mamba/Hybrid 复兴',
              content: '历史并非简单的"旧架构已死"。当大模型上下文拉长到 **128K ~ 1M Token** 时，Transformer `O(n²)` 注意力计算与线性增长的 KV Cache 显存成了新瓶颈。于是 2024–2026 年出现了以 **Mamba / State Space Models (SSM)**、**Linear Attention** 以及 **Jamba / DeepSeek MLA / Qwen Hybrid** 为代表的新浪潮——它们将经典 RNN 的**恒定推理状态**重构为可**硬件并行扫描（Parallel Scan / Chunkwise GEMM）**的矩阵形式，并与标准 Self-Attention 混合排布，试图同时摘取"O(1) 并行训练、O(1) 精准召回、O(n) 超长上下文低成本"三颗皇冠明珠！'
            },
            {
              type: 'lab-link',
              labId: 'self-attention',
              title: '打开交互实验室：Self-Attention 注意力权重与 QKV 矩阵热力图',
              desc: '进入下一阶段前的最佳热身！亲手观察句子中每个 Token 如何生成 Q/K/V 并通过点积与 Softmax 建立全局语义关联'
            },
            {
              type: 'qa',
              items: [
                {
                  q: 'LSTM 已经通过细胞状态大幅缓解了梯度消失，为什么还是被 Transformer 彻底取代了？',
                  a: '核心不是"梯度消失没解决"，而是**硬件并行效率与信息容量天花板**。第一，LSTM 在时间步维度上是严格串行的（`t` 必须等 `t-1`），训练阶段无法把 4096 个 Token 并行塞进 GPU Tensor Core，算力规模放大 1000 倍时训练速度跟不上；第二，LSTM 迫使模型把整本书压缩进固定大小的 `h_t` 和 `c_t` 向量里，面对精确回溯前文第 5000 个字里的某个电话号码（"大海捞针"任务），固定状态必然发生信息覆写，而 Self-Attention 保留了所有历史 Token 的 KV 记忆可以直接 `O(1)` 精准检索。'
                },
                {
                  q: '为什么说在现代大模型中，Self-Attention 里的 `1 / √d_k` 缩放因子绝对不能漏？',
                  a: '假设 `q` 和 `k` 的每个分量均独立服从均值 0、方差 1 的分布，那么两个 `d_k` 维向量的点积 `q · k = ∑ q_i k_i` 的方差将放大到 **`d_k`**（标准差为 `√d_k`）。当 `d_k = 128` 时，点积值动辄达到 ±20 以上，送进 `Softmax` 后会迅速进入极端饱和区（一个权重接近 1，其余全为 0），导致 Softmax 导数趋近于 0、**注意力层梯度消失**。除以 `√d_k` 恰好把点积方差重新拉回 `1.0`，保持健康梯度流！'
                },
                {
                  q: '如果我要给手机端做一个实时 60 FPS 的工业缺陷检测模型，只有 5000 张标注图片，该选 CNN 还是 ViT？',
                  a: '首选 **现代轻量化 CNN（如 MobileNetV4 / ConvNeXt-Tiny / YOLOv11 等骨干）**（或经过大规模预训练蒸馏的 CNN-ViT 混合架构如 FastViT）。原因有三：第一，5000 张小样本强依赖 CNN 的局部性与平移等变归纳偏置，不易过拟合；第二，高分辨率输入下 CNN 的 `O(HW)` 线性复杂度远优于原生 ViT 的 `O((HW)²)`；第三，移动端 NPU/CoreML/TensorRT 对标准卷积算子的硬件优化最为成熟，功耗和尾延迟最低。'
                }
              ]
            }
          ]
        }
      ]
    }
  ],

  // ===========================================================================
  // 16 Hands-On Exercises: 6 code drills + 4 scenario diagnostics + 3 single + 3 multi
  // ===========================================================================
  exercises: [
    // --- 6 CODE DRILLS (PyTorch Silent Bugs) ---
    {
      id: 'ai-ex-p3-01',
      chapterId: 'pytorch-training-template',
      type: 'code',
      difficulty: '入门',
      tags: ['PyTorch 排雷', 'zero_grad', '训练循环'],
      source: 'PyTorch Top 7 静默 Bug 实战',
      question: '下面是一段 PyTorch 训练循环代码，运行全程零报错，但从第 2 个 Step 开始 Loss 剧烈震荡并迅速发散为 `NaN`。请定位静默 Bug，并写出 `______` 处应补全的标准工业级修复语句：',
      code: `for inputs, targets in train_loader:
    ______  # <-- 静默 Bug：漏掉这一步导致每个 Batch 的梯度跨步无限累加！
    logits = model(inputs)
    loss = criterion(logits, targets)
    loss.backward()
    optimizer.step()`,
      codeLang: 'python',
      placeholder: '请输入应补全的 PyTorch 清零梯度语句，例如 optimizer.zero_grad(...)',
      acceptedAnswers: [
        'optimizer.zero_grad(set_to_none=True)',
        'optimizer.zero_grad()',
        'model.zero_grad(set_to_none=True)',
        'model.zero_grad()'
      ],
      solutionCode: `for inputs, targets in train_loader:
    optimizer.zero_grad(set_to_none=True)  # 清空上一步梯度；set_to_none=True 省显存且提速
    logits = model(inputs)
    loss = criterion(logits, targets)
    loss.backward()
    optimizer.step()`,
      hint: 'PyTorch 设计为默认累加 `.grad`（以支持梯度累积和多任务），每轮更新前必须显式清除旧梯度。',
      explanation: 'PyTorch 的 `loss.backward()` 会把新梯度**累加**（`+=`）到参数的 `.grad` 属性上而不会自动覆盖。若忘记调用 `optimizer.zero_grad(set_to_none=True)`，历史所有 Batch 的梯度将滚雪球般越叠越大，导致参数更新失控。推荐传 `set_to_none=True`（PyTorch 2.0+ 默认），通过释放指针代替全量 GPU 填零，性能更优。'
    },
    {
      id: 'ai-ex-p3-02',
      chapterId: 'pytorch-training-template',
      type: 'code',
      difficulty: '中级',
      tags: ['PyTorch 排雷', 'GPU OOM', '计算图泄漏'],
      source: 'PyTorch Top 7 静默 Bug 实战',
      question: '下面这段监控训练日志的代码在单卡 GPU 上跑到第 180 步时稳定触发 `CUDA Out of Memory`，即便 Batch Size 只有 8 且前几步显存充裕。请修复 `______` 处的计算图显存泄漏 Bug：',
      code: `epoch_loss = 0.0
for inputs, targets in train_loader:
    optimizer.zero_grad(set_to_none=True)
    loss = criterion(model(inputs), targets)
    loss.backward()
    optimizer.step()
    # 原错误代码：epoch_loss += loss  <-- 每次把整张前向计算图都拴在了 epoch_loss 上！
    epoch_loss += ______`,
      codeLang: 'python',
      placeholder: '请填入从标量 Tensor 安全提取 Python 浮点数的表达式',
      acceptedAnswers: [
        'loss.item()',
        'loss.detach().item()',
        'float(loss.detach())',
        'epoch_loss += loss.item()',
        'epoch_loss += loss.detach().item()'
      ],
      solutionCode: `epoch_loss = 0.0
for inputs, targets in train_loader:
    optimizer.zero_grad(set_to_none=True)
    loss = criterion(model(inputs), targets)
    loss.backward()
    optimizer.step()
    epoch_loss += loss.item()  # 取出纯 Python float，彻底切断对计算图与中间激活显存的引用`,
      hint: '如何把单元素 PyTorch Tensor 转换成脱离 Autograd 计算图的原生 Python 浮点数？',
      explanation: '`loss` 是一个携带 `grad_fn` 的 PyTorch Tensor，指向整张前向计算图及所有中间层激活值。执行 `epoch_loss += loss` 后，`epoch_loss` 变成一个新的带计算图的 Tensor，不断把每一步的历史图串联在一起，导致垃圾回收器永远无法释放旧步显存，最终必然 OOM。使用 `loss.item()`（或 `loss.detach().item()`）即可提取纯 Python `float` 彻底斩断引用链。'
    },
    {
      id: 'ai-ex-p3-03',
      chapterId: 'pytorch-training-template',
      type: 'code',
      difficulty: '中级',
      tags: ['PyTorch 排雷', 'CrossEntropyLoss', '双重 Softmax'],
      source: 'PyTorch Top 7 静默 Bug 实战',
      question: '一位工程师用 `nn.CrossEntropyLoss()` 训练 10 分类模型，发现 Loss 卡在 `2.1` 附近死活降不下去，梯度极小。仔细排查发现 `forward()` 犯了经典的**双重 Softmax 静默 Bug**。请写出 `return ______` 处正确的返回值：',
      code: `class Classifier(nn.Module):
    def __init__(self, in_dim: int, num_classes: int = 10):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, 256),
            nn.GELU(),
            nn.Linear(256, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        logits = self.net(x)
        # 原错误代码：return F.softmax(logits, dim=-1)  <-- 与 nn.CrossEntropyLoss 叠加成双重 Softmax！
        return ______

criterion = nn.CrossEntropyLoss()`,
      codeLang: 'python',
      placeholder: '请填入 forward() 应当直接返回的变量名或表达式',
      acceptedAnswers: [
        'logits',
        'self.net(x)',
        'return logits',
        'return self.net(x)'
      ],
      solutionCode: `    def forward(self, x: torch.Tensor) -> torch.Tensor:
        logits = self.net(x)
        return logits  # nn.CrossEntropyLoss 内部自带 LogSoftmax + NLLLoss，严禁再套 Softmax！`,
      hint: '`nn.CrossEntropyLoss` 期望输入的是未归一化的原始分数（Logits），还是概率分布？',
      explanation: '`nn.CrossEntropyLoss` 内部已经融合了数值稳定的 `LogSoftmax` 与 `NLLLoss`（采用 Log-Sum-Exp 防溢出）。如果模型末尾提前做了 `F.softmax(logits, dim=-1)`，所有输入都被压进了 `[0, 1]` 区间；再经过一次内部 Softmax 后，最大概率上限被死死锁在 `e¹ / (e¹ + 9·e⁰) ≈ 0.232`（10 分类下最小 Loss 甚至无法低于 `1.46`！），梯度极度衰减，模型彻底训废。'
    },
    {
      id: 'ai-ex-p3-04',
      chapterId: 'pytorch-training-template',
      type: 'code',
      difficulty: '中级',
      tags: ['PyTorch 排雷', '广播形状错位', 'Tensor Shape'],
      source: 'PyTorch Top 7 静默 Bug 实战',
      question: '在房价回归任务中，`model(x)` 输出形状为 `[B, 1]`，而 DataLoader 返回的标签 `targets` 形状为 `[B]`。直接写 `F.mse_loss(preds, targets)` 时 PyTorch 会悄悄触发 `[B, 1] - [B] → [B, B]` 的**灾难性广播**，拿每个样本的预测值去减整个 Batch 所有标签！请修复 `______` 处代码使预测与标签形状严格对齐：',
      code: `preds = model(x)          # shape: [B, 1]
# targets shape: [B]
# 原错误代码：loss = F.mse_loss(preds, targets)  <-- 静默广播成 [B, B] 矩阵！
loss = F.mse_loss(______, targets)`,
      codeLang: 'python',
      placeholder: '请填入将 preds 从 [B, 1] 精准压缩为 [B] 的表达式',
      acceptedAnswers: [
        'preds.squeeze(-1)',
        'preds.squeeze(1)',
        'preds.view(-1)',
        'preds.reshape(-1)',
        'preds.flatten()',
        'loss = F.mse_loss(preds.squeeze(-1), targets)'
      ],
      solutionCode: `preds = model(x).squeeze(-1)  # 显式指明维数 -1（避免 Batch=1 时无参 squeeze() 把批维度也挤掉！）
assert preds.shape == targets.shape, f"Shape mismatch: {preds.shape} vs {targets.shape}"
loss = F.mse_loss(preds, targets)`,
      hint: '把最后一维长度为 1 的维度压缩掉（注意：尽量指定维度 `-1` 而非无参 `squeeze()`，防止 `Batch=1` 时变成 0D 标量）。',
      explanation: '形状静默广播是回归与二分类任务最隐蔽的杀手之一。使用 `preds.squeeze(-1)` 可安全将 `[B, 1]` 转为 `[B]` 与 `targets` 精确对齐。特别提醒工程细节：千万不要偷懒写无参数的 `preds.squeeze()`，因为推理或最后一个残留批次遇到 `B = 1` 时，无参 `squeeze()` 会把 `[1, 1]` 挤成 0 维标量而再次错位！'
    },
    {
      id: 'ai-ex-p3-05',
      chapterId: 'pytorch-training-template',
      type: 'code',
      difficulty: '高级',
      tags: ['AdamW', '权重衰减分组', '大模型工程'],
      source: 'nanoGPT & LLaMA 工业级训练规范',
      question: '使用 `AdamW` 训练 Transformer/LLM 时，应对 2D 及以上权重矩阵施加 `weight_decay`，而对 1D 的 `bias`、`LayerNorm/RMSNorm` 参数关闭衰减。请补全下面按维度过滤衰减参数的条件表达式：',
      code: `decay_params = [p for p in model.parameters() if p.requires_grad and ______]
no_decay_params = [p for p in model.parameters() if p.requires_grad and p.ndim < 2]

optimizer = torch.optim.AdamW([
    {"params": decay_params, "weight_decay": 0.1},
    {"params": no_decay_params, "weight_decay": 0.0},
], lr=3e-4, betas=(0.9, 0.95))`,
      codeLang: 'python',
      placeholder: '请填入筛选 2D 及以上权重矩阵的条件，例如 p.ndim ...',
      acceptedAnswers: [
        'p.ndim >= 2',
        'p.dim() >= 2',
        'len(p.shape) >= 2',
        'p.ndim > 1',
        'p.dim() > 1'
      ],
      solutionCode: `decay_params = [p for p in model.parameters() if p.requires_grad and p.ndim >= 2]
no_decay_params = [p for p in model.parameters() if p.requires_grad and p.ndim < 2]

optimizer = torch.optim.AdamW([
    {"params": decay_params, "weight_decay": 0.1},
    {"params": no_decay_params, "weight_decay": 0.0},
], lr=3e-4, betas=(0.9, 0.95))`,
      hint: '对照下一行 `no_decay_params` 的互补判断条件 `p.ndim < 2`。',
      explanation: '在 PyTorch 中，所有全连接权重、卷积核、Embedding 矩阵维度均满足 `p.ndim >= 2`，而所有偏置 `bias`、LayerNorm/RMSNorm 的缩放增益 `weight` 都是 1D 向量（`p.ndim == 1`）。对 Norm 增益做权重衰减会强行把通道缩放系数压向 0 从而破坏层间信号尺度；按 `p.ndim >= 2` 自动分组是 Karpathy `nanoGPT` 与各大开源 LLM 框架公认最简洁稳健的工业写法。'
    },
    {
      id: 'ai-ex-p3-06',
      chapterId: 'pytorch-training-template',
      type: 'code',
      difficulty: '入门',
      tags: ['PyTorch 排雷', 'model.eval', '推理规范'],
      source: 'PyTorch Top 7 静默 Bug 实战',
      question: '下面是一段包含 Dropout 与 BatchNorm 模型的验证集评估函数。上线后测试发现：对完全相同的验证集连续跑两次，准确率竟然上下波动 2%，且训练结束后推理精度偏低。请在 `______` 处补全缺失的关键状态切换语句：',
      code: `def evaluate(model: nn.Module, val_loader, device: torch.device) -> float:
    ______  # <-- 静默 Bug：漏掉这一行导致 Dropout 仍在随机丢节点、BatchNorm 持续被验证集污染！
    correct, total = 0, 0
    with torch.inference_mode():
        for x, y in val_loader:
            preds = model(x.to(device)).argmax(dim=-1)
            correct += (preds == y.to(device)).sum().item()
            total += y.size(0)
    return correct / total`,
      codeLang: 'python',
      placeholder: '请填入将模型切换至评估模式的语句',
      acceptedAnswers: [
        'model.eval()',
        'model.train(False)'
      ],
      solutionCode: `def evaluate(model: nn.Module, val_loader, device: torch.device) -> float:
    model.eval()  # 关闭 Dropout 随机丢弃，并锁定 BatchNorm 使用全局 running_mean/running_var
    correct, total = 0, 0
    with torch.inference_mode():
        for x, y in val_loader:
            preds = model(x.to(device)).argmax(dim=-1)
            correct += (preds == y.to(device)).sum().item()
            total += y.size(0)
    return correct / total`,
      hint: '`torch.inference_mode()` 只负责关闭 Autograd 求导图，并不会改变 Dropout 和 BatchNorm 的训练/评估标志位！',
      explanation: '新手极易混淆 `torch.no_grad() / inference_mode()` 与 `model.eval()` 的职责：前者控制**是否构建反向传播计算图**，后者控制**有状态层（Dropout、BatchNorm）的前向行为**。漏掉 `model.eval()` 时，Dropout 仍随机把神经元清零导致推理结果不稳定，BatchNorm 还会用验证集统计量反向覆写训练学到的 `running_mean/var`。切记：验证结束后回到训练循环前务必调用 `model.train()`！'
    },

    // --- 4 SCENARIO DIAGNOSTICS ---
    {
      id: 'ai-ex-p3-07',
      chapterId: 'pytorch-training-template',
      type: 'scenario',
      difficulty: '高级',
      tags: ['排障实战', 'NaN Loss', 'AMP 混合精度'],
      source: '一线大模型训练排障复盘',
      question: '【生产事故诊断：Loss 在第 40 步突然炸成 NaN】你正在 A100 上使用 `fp16` 混合精度从零训练一个 24 层 Transformer（未配置 Warmup，未开 `GradScaler`，学习率 `3e-3`）。前 35 步 Loss 正常下降，第 38 步梯度范数骤增到 `1850`，第 40 步 Loss 直接变成 `NaN`。以下哪些诊断与修复方案是**正确且专业**的？',
      checklist: [
        { text: '在 A100 硬件上直接将混合精度从 `fp16` 切换为 `bf16`（与 FP32 同享 8 位指数，杜绝 65504 上溢）；若必须用 `fp16`，则强制接入 `GradScaler` 并在 `clip_grad_norm_` 前调用 `scaler.unscale_(optimizer)`', isKey: true },
        { text: '加入 Linear Warmup（如前 5% 步数线性升温）并将峰值学习率下调至合理区间（如 `3e-4`），同时开启全局梯度裁剪 `clip_grad_norm_(model.parameters(), 1.0)`', isKey: true },
        { text: '检查自写算子（如自定义 RMSNorm、Softmax、CrossEntropy 或 `torch.log`）是否在低精度下存在 `1/0`、`log(0)` 或平方求和溢出，关键归约计算应升精度到 `fp32`', isKey: true },
        { text: '把 Batch Size 缩小到 1 并彻底关闭所有 LayerNorm / RMSNorm，以消除归一化层带来的数值波动', isKey: false },
        { text: '把 `weight_decay` 调大到 `10.0` 强行把所有参数压成 0，即可让 NaN 梯度自动恢复正常', isKey: false }
      ],
      hint: '聚焦 FP16 动态范围上限（65504）、预热缺失、无梯度裁剪以及自定义算子升精度防溢出。',
      explanation: 'FP16 仅 5 位指数且最大值只有 65504，没有 `GradScaler` 且不加 Warmup 直接上高学习率 `3e-3`，极易在深层网络早期因梯度尖峰瞬间上溢成 `Inf/NaN`。标准三连治本方案是：**优先切 `bf16`（或正确配合 `GradScaler` + `unscale_`）**、**增加 Linear Warmup + 梯度裁剪**、**确保 Norm/Loss 归约在 `fp32` 内完成且无 `log(0)` 隐患**。关闭 Norm 会彻底摧毁深层稳定性，而 `weight_decay=10` 会直接把模型权重抹零。'
    },
    {
      id: 'ai-ex-p3-08',
      chapterId: 'pytorch-training-template',
      type: 'scenario',
      difficulty: '高级',
      tags: ['排障实战', 'GPU OOM', '显存优化'],
      source: 'GPU 集群显存排障实录',
      question: '【生产事故诊断：GPU 显存随训练 Step 不断上涨直至 CUDA OOM】某视觉+文本多模态训练任务在 24GB 显卡上启动后，第 1 步显存占 11GB，之后每跑 1 个 Step 显存多涨 ~60MB，跑完第 1 个 Epoch 进入验证集时瞬间触发 `CUDA out of memory`。下列哪些排查与优化举措是**正确**的？',
      checklist: [
        { text: '立即全局搜索训练循环中的日志、指标列表或移动平均统计，排查是否误将带计算图的 `loss` 或输出 Tensor 直接拼接/存入列表，统一改为 `loss.item()` 或 `.detach().cpu()`', isKey: true },
        { text: '检查验证集循环是否漏写了 `with torch.inference_mode():`（或 `torch.no_grad()`），防止验证阶段保存全套前向激活值撑爆显存', isKey: true },
        { text: '若剔除内存泄漏后单卡激活显存依然吃紧，可采用「缩小单步 Micro-Batch + 梯度累积（Gradient Accumulation）」、开启 `bf16` 混合精度以及启用梯度检查点（Activation Checkpointing）', isKey: true },
        { text: '把 `DataLoader` 的 `num_workers` 从 4 调大到 32，让 CPU 多开进程替 GPU 分担模型参数与梯度显存', isKey: false },
        { text: '把 `optimizer.zero_grad()` 删除，避免清零操作在显存里额外拷贝一份梯度张量', isKey: false }
      ],
      hint: '显存"随步线性递增"几乎 100% 是计算图泄漏，而"进入验证集瞬间爆掉"往往是忘记关 Autograd；此外还要区分真正的显存压缩手段。',
      explanation: '健康的 PyTorch 训练任务在经历前 2 步缓存分配后，显存峰值应当**完全平稳不再随 Step 增长**。每步递增 ~60MB 是 `loss` 或特征张量未 `.item()/.detach()` 导致计算图累积的铁证；验证集瞬间 OOM 常见于忘加 `torch.inference_mode()`。若架构本身显存吃紧，应通过 **Micro-Batch + 梯度累积 + 混合精度 + Activation Checkpointing** 解决。调大 `num_workers` 只消耗主机 RAM 并不能减少 GPU 参数/激活显存，删除 `zero_grad` 更是灾难性错误。'
    },
    {
      id: 'ai-ex-p3-09',
      chapterId: 'nn-backprop-micrograd',
      type: 'scenario',
      difficulty: '中级',
      tags: ['排障实战', '过拟合', '正则化'],
      source: '真实业务建模调优案例',
      question: '【生产事故诊断：严重过拟合（Train Loss 0.02 vs Val Loss 1.85）】你用 6000 张医疗影像微调一个 88M 参数的视觉分类模型，第 1~3 Epoch 验证集准确率上升到 84%，但到第 15 Epoch 时训练集准确率高达 99.8%（Loss 0.02），验证集准确率反而跌回 76%（Loss 飙升至 1.85）。以下哪些治理措施属于**对症下药的正解**？',
      checklist: [
        { text: '引入领域合规的数据增强（如随机旋转、裁剪、色彩抖动、Mixup/CutMix）扩充有效训练分布多样性', isKey: true },
        { text: '适当提高正则化强度：在分类头/深层开启 Dropout、调整 AdamW 的 `weight_decay`、使用 Label Smoothing（如 0.1）防止模型输出过度自信的极端 logits', isKey: true },
        { text: '采用早停（Early Stopping）保存验证集最优 Checkpoint，或先冻结浅层通用特征提取器、仅微调顶层/使用更轻量骨干以匹配 6000 张的数据规模', isKey: true },
        { text: '把模型深度翻倍到 300M 参数并把 `dropout` 降为 `0.0`，给模型更大记忆容量去拉低验证 Loss', isKey: false },
        { text: '把验证集混进训练集一起再训 10 个 Epoch，这样验证 Loss 就能快速降到 0.05 以下', isKey: false }
      ],
      hint: '训练集极好而验证集恶化是典型的高方差过拟合信号，核心思路是"扩数据多样性、控模型有效容量、强正则与早停"。',
      explanation: '6000 张样本相对于 88M 参数量明显偏小，模型迅速把训练样本的噪声与背景伪特征"死记硬背"了下来。治理高方差过拟合的经典三板斧是：**数据增强扩充样本流形**、**加强正则化（Dropout / AdamW Weight Decay / Label Smoothing）**、**冻结底层或缩小模型容量 + Early Stopping**。继续扩大模型关闭 Dropout 只会雪上加霜，而把验证集掺进训练集属于严重的**数据泄漏（Data Leakage）**，会让线上评估完全失真。'
    },
    {
      id: 'ai-ex-p3-10',
      chapterId: 'pytorch-training-template',
      type: 'scenario',
      difficulty: '高级',
      tags: ['排障实战', 'DataLoader 瓶颈', 'GPU 利用率'],
      source: '大规模训练吞吐优化实战',
      question: '【生产事故诊断：高端 GPU 利用率锯齿抖动、均值仅 12%】团队花大价钱租了 4 卡 A100 训练图像多模态模型，但 `nvidia-smi` 显示 GPU-Util 长期在 `0% → 95% → 0%` 剧烈锯齿抖动，平均利用率仅 12%，同时某颗 CPU 核心飙到 100%。查代码发现：`num_workers=0`、`pin_memory=False`，且在 `Dataset.__getitem__` 里实时发起 HTTP 请求拉取原图并做重型 PIL 解码。以下哪些优化方案能立竿见影？',
      checklist: [
        { text: '将分散的小文件/远程图片提前离线打包为本地高速 SSD/NVMe 上的顺序存储格式（如 WebDataset / Parquet / LMDB / Arrow），彻底消除 `__getitem__` 内的网络往返与随机小 I/O', isKey: true },
        { text: '合理调大 `DataLoader` 的 `num_workers`（如每卡 4~8 个）并开启 `persistent_workers=True`、`pin_memory=True`，配合 `tensor.to(device, non_blocking=True)` 实现 CPU 预处理与 GPU 计算流异步流水线重叠', isKey: true },
        { text: '使用 `torch.profiler` 量化数据加载耗时（`enumerate(DataLoader)`）与 GPU Kernel 计算耗时占比，针对性将重型图像解码/增强迁往更快后端（如 `torchvision.io`、OpenCV 或 NVIDIA DALI）', isKey: true },
        { text: '把学习率调高 10 倍，让 GPU 每次收到数据时能跨更大步长，从而直接把 GPU 利用率拉满到 98%', isKey: false },
        { text: '把模型从 `bf16` 降回 `fp32` 故意拖慢每步 GPU 计算时间，虽然总训练时间变长但能让 `nvidia-smi` 报表利用率更好看', isKey: false }
      ],
      hint: 'GPU 利用率锯齿状归零 + 单核 CPU 100% 是典型的 **Data-bound（数据饥饿）** 症状：GPU 几毫秒算完就干等 CPU 拉图解码。',
      explanation: '真正的工程优化目标是**缩短端到端 Wall-Clock 训练时间（吞吐 samples/sec）**，绝不是为了刷高监控百分比而故意拖慢计算！针对 DataLoader 瓶颈，核心三步是：**消除随机/网络 I/O（离线打包顺序读）**、**开启多 Worker + 页锁定内存 + 异步 H2D 传输实现流水线重叠**、**用 `torch.profiler` 定位热点算子并加速图像解码**。'
    },

    // --- 3 SINGLE CHOICE ---
    {
      id: 'ai-ex-p3-11',
      chapterId: 'nn-backprop-micrograd',
      type: 'single',
      difficulty: '中级',
      tags: ['ResNet', '残差连接', '梯度流'],
      source: '《动手学深度学习》Ch.7 + ResNet 原论文',
      question: '在 100+ 层深度神经网络中，引入残差连接 `y = x + F(x)` 之所以能从根本上缓解深层梯度消失并消除网络退化，其最核心的数学机理是什么？',
      options: [
        '残差连接把激活函数全部替换成了线性函数，从而不再产生梯度饱和',
        '反向传播时 `∂L/∂x = ∂L/∂y · (I + ∂F(x)/∂x)`，恒等映射项 `I` 构成一条无损梯度直通高速公路，同时让多余层只需学出 `F(x) ≈ 0` 即可轻松实现恒等映射',
        '残差连接通过随机丢弃一半网络层，大幅减少了总参数量与矩阵乘法次数',
        '残差连接强制每层输出的均值为 0、方差为 1，直接替代了所有归一化层的作用'
      ],
      answer: 1,
      hint: '对 `y = x + F(x)` 求关于 `x` 的偏导，看看括号里多出了什么关键项。',
      explanation: '由链式法则可得 `∂L/∂x = ∂L/∂y · (I + ∂F(x)/∂x)`。即便深层分支的局部导数 `∂F(x)/∂x` 非常小，加法中的单位矩阵 `I` 也能将高层梯度 `∂L/∂y` 无衰减地直接传递回浅层网络；同时从前向表达看，当某一层无需进一步变换特征时，优化器只需把权重推近 0 使 `F(x) → 0` 就能完美保底退化为恒等映射 `y = x`。注意：残差连接仍需配合归一化层（Pre-LN/BN）共同维持前向激活方差稳定。'
    },
    {
      id: 'ai-ex-p3-12',
      chapterId: 'nn-backprop-micrograd',
      type: 'single',
      difficulty: '中级',
      tags: ['BatchNorm', 'LayerNorm', 'RMSNorm'],
      source: 'LLaMA / Qwen / DeepSeek 架构共识',
      question: '现代大语言模型（如 LLaMA-3、Qwen、DeepSeek）全面弃用 BatchNorm，并且进一步从 LayerNorm 演进为 **RMSNorm**。下列哪一项最准确地解释了这两次演进的根本原因？',
      options: [
        'BatchNorm 只能用于 4D 图像张量、语法上无法作用于 3D 文本张量；而 RMSNorm 增加了更多可学习参数从而提升了模型容量',
        'BatchNorm 强依赖大 Batch 统计且在变长序列、小 Batch 和逐 Token 自回归推理时极不稳定；LayerNorm 按单 Token 特征维归一化彻底摆脱 Batch 依赖；RMSNorm 进一步省去均值减法仅按均方根缩放，效果相当的同时减少一次归约开销显著提速',
        'RMSNorm 通过对整个 Batch 的所有 Token 一起计算均方根，比 LayerNorm 更好地捕捉了跨样本关联',
        'LayerNorm 在反向传播时无法求导，而 RMSNorm 是唯一支持 bf16 混合精度训练的归一化层'
      ],
      answer: 1,
      hint: '分别思考：① Batch 维归一化在 NLP 变长句子和单条流式解码时有什么硬伤？② RMSNorm 相比 LayerNorm 删掉了哪一步计算？',
      explanation: 'BatchNorm 依赖跨样本统计量，在 NLP 变长填充（Padding）、大模型受显存限制的超小 Micro-Batch 以及自回归逐 Token 推理场景下存在严重统计失配；LayerNorm 改在单个 Token 的隐藏维度 `D` 内独立归一化，彻底解耦了样本与序列长度依赖；而 RMSNorm 发现去均值中心化对大模型收益极小，将其砍掉仅保留 `x / √(mean(x²) + ε) · γ`，省去一次全维规约同步，在 GPU 上普遍提速 15%~40% 且精度不降。'
    },
    {
      id: 'ai-ex-p3-13',
      chapterId: 'cnn-rnn-to-attention',
      type: 'single',
      difficulty: '中级',
      tags: ['RNN/LSTM', 'Transformer', 'GPU 并行'],
      source: 'Vaswani et al. (2017) Attention Is All You Need',
      question: 'LSTM 已经通过细胞状态和门控机制很大程度上缓解了普通 RNN 的梯度消失问题，但为何在万亿 Token 大模型时代依然被 Transformer (Self-Attention) 彻底取代？最核心的工程与架构瓶颈是：',
      options: [
        'LSTM 的参数量比同等隐藏维度的 Transformer 多出 100 倍，无法放进现代 GPU 显存',
        'LSTM 无法处理中文或代码等多语言变长输入，只能用于固定长度的英文翻译',
        'LSTM 的状态更新存在严苛的时序串行依赖（算 `h_t` 必须等 `h_{t-1}`，顺序操作数 `O(n)`），严重扼杀现代 GPU 大规模并行算力；且将历史压缩进固定维度隐状态形成长程信息瓶颈，而 Self-Attention 以 `O(1)` 顺序步和 `O(1)` 路径长度彻底释放了 GPU 矩阵乘并行红利',
        'LSTM 只能做分类任务，不能以自回归方式逐词生成文本'
      ],
      answer: 2,
      hint: '回顾《Attention Is All You Need》Table 1 的两大核心指标：Sequential Operations（顺序操作数）与 Maximum Path Length（最大路径长度）。',
      explanation: '决定大模型 Scaling 成败的核心在于能否把海量 Token 高效喂给成千上万块 GPU 并行吞吐。RNN/LSTM 天生要求 `h_t` 必须苦等 `h_{t-1}` 算完，在序列长度维度上并行度为 1，导致硬件利用率低下；同时固定维度的 `(h_t, c_t)` 难以无损承载超长上下文的精确细节。Transformer 抛弃循环、改用 Self-Attention 后，训练期整条序列一次性化为高吞吐 GEMM 矩阵乘（顺序操作数 `O(1)`），且任意两个 Token 直接一步交互（路径长度 `O(1)`），引爆了大模型 Scaling 时代。'
    },

    // --- 3 MULTIPLE CHOICE ---
    {
      id: 'ai-ex-p3-14',
      chapterId: 'nn-backprop-micrograd',
      type: 'multi',
      difficulty: '高级',
      tags: ['激活函数', 'Micrograd', 'SwiGLU', '初始化'],
      source: '《动手学深度学习》+ Karpathy micrograd',
      question: '关于神经网络非线性激活、Micrograd 自动微分与权重初始化底层原理，以下哪些说法是**正确**的？（多选）',
      options: [
        '若深度网络各层之间完全不加非线性激活函数，任意深度的线性层堆叠在数学上都会坍塌为单层线性变换 `y = W_eff · x`',
        '在手写反向传播（如 Micrograd）中，当一个中间变量被多个下游算子同时引用（DAG 扇出）时，必须使用 `+=` 累加梯度而非 `=` 覆盖',
        '现代大模型标配的 SwiGLU FFN 引入了 3 个投影矩阵（`W_gate, W_up, W_down`），因此常将隐藏维度从传统 `4d` 调整为约 `(8/3)d`（并对齐到 256 倍数）以保持参数量与计算量持平',
        'Sigmoid 函数的导数在 `x = 0` 处取最大值 `1.0`，因此非常擅长堆叠 50 层网络而不产生梯度消失',
        'Kaiming (He) 初始化将权重方差设为 `2 / d_in`，其中分子上的系数 `2` 正是为了补偿 ReLU 把负半轴激活置零所损失的一半方差'
      ],
      answer: [0, 1, 2, 4],
      hint: '仔细核算 Sigmoid 在 `x = 0` 时的导数值 `σ(0)(1 - σ(0))` 究竟等于多少！',
      explanation: 'A、B、C、E 均精准反映了深度学习第一性原理：无非线性必坍塌、多分支链式法则须 `+=` 累加、SwiGLU 三矩阵以 `8/3·d` 守恒 FLOPs、Kaiming 初始化乘 2 抵消 ReLU 半区截断。D 错误：`σ(0) = 0.5`，其最大导数仅为 `0.5 × (1 - 0.5) = 0.25`，远小于 1，深层连乘会迅速引发梯度消失。'
    },
    {
      id: 'ai-ex-p3-15',
      chapterId: 'pytorch-training-template',
      type: 'multi',
      difficulty: '高级',
      tags: ['PyTorch 2.x', 'AMP', 'AdamW', 'torch.compile'],
      source: 'PyTorch 2.x 工业级最佳实践',
      question: '关于 PyTorch 2.x 混合精度训练（AMP）、AdamW 优化器与 `torch.compile`，以下哪些判断是**正确**的？（多选）',
      options: [
        '在 Ampere (A100/RTX 3090) 及更新架构 GPU 上，优先使用 `bf16` 而非 `fp16` 做混合精度训练，因为 `bf16` 拥有与 `fp32` 相同的 8 位指数动态范围，无需依赖 `GradScaler` 防溢出/下溢',
        'AdamW 的核心改进是将权重衰减与梯度的一/二阶矩自适应缩放彻底解耦，直接按 `θ ← (1 - ηλ)θ` 收缩权重，避免了原生 Adam+L2 中大梯度参数衰减不足的缺陷',
        '`torch.compile(model)` 通过捕获计算图并由 TorchInductor 生成融合 GPU 内核（Triton），减少逐元素算子反复读写 HBM 显存的开销，从而在几乎不改模型代码的情况下带来显著提速',
        '在梯度累积（`accum_steps = 8`）中，每个微批次无需对 `loss` 除以 `8`，直接累加 8 次原始 `loss.backward()` 得到的梯度等价于 8 倍 Batch 的平均梯度',
        '在 `fp16 + GradScaler` 混合精度下进行梯度裁剪，必须在 `clip_grad_norm_` 之前先执行 `scaler.unscale_(optimizer)`'
      ],
      answer: [0, 1, 2, 4],
      hint: '检查梯度累积时如果不把每次的 `loss` 除以 `accum_steps`，累积 8 次后的梯度总幅值是平均梯度的几倍？',
      explanation: 'A、B、C、E 全部正确，是 PyTorch 2.x 工业训练的核心常识。D 错误：由于 PyTorch 的 `CrossEntropyLoss` 等默认对单个 Micro-Batch 取平均，累加 8 个 Micro-Batch 的原始梯度相当于得到了 **8 倍**于全局 Batch 平均梯度的幅度（等价于把学习率隐式放大了 8 倍），因此必须先做 `loss = raw_loss / accum_steps` 再反向传播。'
    },
    {
      id: 'ai-ex-p3-16',
      chapterId: 'cnn-rnn-to-attention',
      type: 'multi',
      difficulty: '高级',
      tags: ['CNN', 'ViT', 'Bahdanau Attention', '架构选型'],
      source: '视觉与序列深度架构演进史',
      question: '纵观 CNN、ViT、Bahdanau Attention 与 Self-Attention 的演进脉络，下列哪些架构洞察是**正确**的？（多选）',
      options: [
        'CNN 通过局部感受野与权值共享引入了平移等变归纳偏置，因此在小样本视觉任务及低延迟端侧设备（NPU/手机/车载）上依然具备极强竞争力',
        'ViT 几乎去掉了 2D 局部归纳偏置，从零在小数据集训练容易过拟合，但在亿级图文数据缩放与多模态大模型融合上展现出比经典 CNN 更高的性能上限',
        'Bahdanau Attention（2014）允许 Decoder 在每个生成步动态计算对所有 Encoder 隐状态的软注意力权重并加权聚合，一举打破了经典 Seq2Seq 单一固定上下文向量的信息瓶颈',
        '标准 Self-Attention 的计算量与显存占用随序列长度 `n` 严格呈线性 `O(n)` 增长，因此处理 100 万 Token 上下文几乎没有显存压力',
        'ConvNeXt 证明了纯 CNN 在吸收大卷积核（7×7 Depthwise）、LayerNorm、GELU 与倒残差结构等现代设计后，能够在视觉基准上匹敌分层视觉 Transformer'
      ],
      answer: [0, 1, 2, 4],
      hint: '回忆 `QK^T` 注意力分数矩阵的形状是 `[n, n]`，它的复杂度是线性还是二次方？',
      explanation: 'A、B、C、E 准确刻画了 CNN、ViT、ConvNeXt 与 Bahdanau Attention 各自的历史定位与工程优势。D 错误：标准 Self-Attention 需要计算所有 Token 两两之间的相关性矩阵 `QK^T ∈ ℝ^(n×n)`，计算复杂度为 `O(n² · d)`、原生注意力矩阵显存为 `O(n²)`（即便借助 FlashAttention 把显存降至 `O(n)`，计算量仍为 `O(n²)`，且推理期 KV Cache 随长度线性膨胀），这也是长上下文稀疏注意力、MLA 与 Mamba/Hybrid 架构持续攻关的原因。'
    }
  ]
};
