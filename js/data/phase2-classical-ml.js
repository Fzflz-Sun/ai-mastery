// Phase 2: Classical Machine Learning — Generalization Theory, GBDT (XGBoost/LightGBM), Feature Engineering & Representation Learning
export default {
  id: 'phase2',
  number: '02',
  title: '经典机器学习基石：泛化理论、GBDT 与表示学习',
  subtitle: '理解过拟合、偏差-方差权衡、特征防穿越与表格数据王者 LightGBM/XGBoost',
  icon: '📊',
  level: '夯实根基',
  estimatedHours: 14,
  books: [
    {
      title: 'Stanford CS229 Lecture Notes',
      author: 'Andrew Ng / Tengyu Ma',
      chapters: 'Supervised Learning & Generalization'
    },
    {
      title: 'Designing Machine Learning Systems',
      author: 'Chip Huyen',
      chapters: 'Ch.4-Ch.6 Feature Engineering & Evaluation'
    },
    {
      title: 'The Elements of Statistical Learning (ESL)',
      author: 'Trevor Hastie, Robert Tibshirani, Jerome Friedman',
      chapters: 'Ch.3, Ch.7, Ch.10, Ch.14'
    }
  ],
  chapters: [
    /* ========================================================================
       Chapter 7: Supervised Learning & GBDT (XGBoost / LightGBM)
       ======================================================================== */
    {
      id: 'ml-supervised-gbdt',
      title: '7. 监督学习核心：线性/逻辑回归、决策树与表格王者 GBDT (XGBoost/LightGBM)',
      difficulty: '中级',
      readTime: '32 分钟',
      summary: '打通从最小二乘、极大似然交叉熵到树集成（Bagging vs Boosting）的数学直觉，彻底理解为何 GBDT 在 2026 年的结构化表格业务中依然稳坐王者宝座。',
      tags: ['监督学习', '逻辑回归', 'XGBoost/LightGBM', 'Bagging vs Boosting', '表格数据'],
      books: [
        '《Stanford CS229 Lecture Notes》Supervised Learning',
        '《The Elements of Statistical Learning》Ch.10 Boosting and Additive Trees',
        'XGBoost (Chen & Guestrin, KDD 2016) & LightGBM (Ke et al., NeurIPS 2017)'
      ],
      enterpriseContext: '在银行信贷风控、电商反欺诈、广告点击率预估（CTR）与 SaaS 客户流失预警等日活千万级的核心变现链路中，90% 以上的数据躺在关系型数仓的表格里；盲目套用大模型或深度神经网络不仅推理延迟暴涨百倍，离线与线上效果往往反而不如调校得当的 LightGBM。',
      sections: [
        {
          id: 'sec-7-1',
          heading: '一、线性回归与逻辑回归：从解析解、Mini-batch SGD 到交叉熵极大似然',
          blocks: [
            {
              type: 'text',
              content: '几乎所有现代深度学习与大模型组件（包括 Transformer 的前馈层与最终 `lm_head` 分类头），本质上都是**线性变换**与**非线性激活/概率映射**的堆叠。吃透线性回归（Linear Regression）与逻辑回归（Logistic Regression）的损失函数推导与求解范式，是建立机器学习第一性原理的起点。\n\n对于连续目标预测任务，线性回归假设 `ŷ = Xθ`，并以最小化均方误差（MSE）为目标：`J(θ) = (1/2m) ‖Xθ - y‖₂²`。求解最优参数 `θ*` 存在两条完全不同的工程路径：\n\n1. **闭式解析解（Normal Equation / 正规方程）**：直接令梯度 `∇_θ J(θ) = (1/m) Xᵀ(Xθ - y) = 0`，解得 `θ* = (XᵀX)⁻¹ Xᵀy`。无需设置学习率，一步到位；但矩阵求逆的时间复杂度高达 `O(d³)`（`d` 为特征维度），且当特征存在多重共线性时 `XᵀX` 奇异不可逆（生产实现通常改用 SVD 伪逆或加上 Ridge 正则项 `λI`）。当 `d > 10,000` 或数据无法一次装入内存时，解析解直接失效。\n2. **小批量随机梯度下降（Mini-batch SGD）**：每次只抽样 `B` 条样本（如 `B = 64~1024`）估算梯度并迭代更新 `θ ← θ - η · (1/B) X_Bᵀ(X_B θ - y_B)`。单步复杂度仅 `O(B·d)`，既能利用 CPU/GPU SIMD 矩阵向量化加速，又天然支持十亿级流式训练——这正是后续深度神经网络优化器的共同祖先。'
            },
            {
              type: 'text',
              content: '当任务切换为二分类（如“是否欺诈 `y ∈ {0, 1}`”）时，直接用线性回归输出无界实数会遭遇灾难：单个极端异常样本就能把拟合直线严重拉偏。**逻辑回归**的核心思想是改为拟合**对数几率（Log-Odds）**：`ln[p / (1 - p)] = wᵀx + b`，反解即得到著名的 **Sigmoid 映射**：`p = σ(z) = 1 / (1 + e⁻ᶻ)`，将任意实数平滑压缩到概率区间 `(0, 1)`。\n\n为什么逻辑回归**绝不能用 MSE 作为损失函数**，而必须使用**二元交叉熵（Binary Cross-Entropy / LogLoss）**？\n\n`L(w) = -(1/m) Σ [ yᵢ · log(ŷᵢ) + (1 - yᵢ) · log(1 - ŷᵢ) ]`\n\n从概率论看，交叉熵严格等价于**伯努利分布的极大似然估计（MLE）**取负对数；从优化几何看，MSE 复合 Sigmoid 后是**非凸函数**，存在大量局部极小与梯度消失平坦区（当模型把真值 `y=1` 极端误判成 `ŷ=0.0001` 时，Sigmoid 导数 `σ(z)(1-σ(z)) ≈ 0.0001`，导致 MSE 梯度几乎归零、模型“错得越离谱改得越慢”）；而交叉熵的 `log` 与 Sigmoid 导数恰好完美抵消，得到全局严格凸函数与极其优雅的梯度：`∇_w L = (1/m) Xᵀ(ŷ - y)`——误差越大，梯度推力越强！'
            },
            {
              type: 'callout',
              variant: 'tip',
              title: '💡 工业直觉：为什么线性/逻辑回归至今仍是风控与推荐的“压舱石基线”？',
              content: '在任何业务建模项目中，**永远先用 30 分钟跑通一个 `StandardScaler + LogisticRegression / Ridge` 作为 Baseline**。它有两个无可替代的价值：（1）训练仅需毫秒级，能迅速验证你的特征流水线和标签定义是否跑通；（2）每个系数 `w_j` 直接对应“特征每增加一个标准差，对数几率变化多少”，如果某个强业务特征系数符号反常（如“历史逾期次数”系数为负），往往第一时间就能揪出上游数据 ETL Bug 或多重共线性问题。'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 7-1：NumPy 手写解析解 vs Mini-batch SGD，与逻辑回归交叉熵梯度对比',
              content: `import time
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

# ---------------------------------------------------------
# Part A: 线性回归 — 闭式解析解 (Normal Equation) vs Mini-batch SGD
# ---------------------------------------------------------
rng = np.random.default_rng(42)
m, d = 20_000, 30
X = rng.normal(size=(m, d))
true_w = rng.uniform(-3, 3, size=d)
y = X @ true_w + 1.5 + rng.normal(scale=0.5, size=m)

# 拼接偏置列 1
X_b = np.c_[np.ones((m, 1)), X]

# 1) 解析解: theta = (X^T X + eps*I)^(-1) X^T y (加微小 L2 防止奇异)
t0 = time.perf_counter()
theta_closed = np.linalg.solve(X_b.T @ X_b + 1e-8 * np.eye(d + 1), X_b.T @ y)
t_closed = (time.perf_counter() - t0) * 1000

# 2) Mini-batch SGD
t0 = time.perf_counter()
theta_sgd = np.zeros(d + 1)
lr, batch_size, epochs = 0.05, 256, 15
for epoch in range(epochs):
    perm = rng.permutation(m)
    for start in range(0, m, batch_size):
        idx = perm[start:start + batch_size]
        xb, yb = X_b[idx], y[idx]
        grad = (xb.T @ (xb @ theta_sgd - yb)) / len(idx)
        theta_sgd -= lr * grad
t_sgd = (time.perf_counter() - t0) * 1000

print(f"[线性回归] 解析解耗时 {t_closed:.2f}ms | SGD 耗时 {t_sgd:.2f}ms")
print(f"参数最大绝对差异: {np.max(np.abs(theta_closed - theta_sgd)):.5f}")

# ---------------------------------------------------------
# Part B: 逻辑回归 — 手写 Sigmoid + BCE 梯度下降 vs sklearn 校验
# ---------------------------------------------------------
Xc, yc = make_classification(
    n_samples=5000, n_features=12, n_informative=6, weights=[0.85, 0.15], random_state=42
)
X_tr, X_te, y_tr, y_te = train_test_split(Xc, yc, test_size=0.2, stratify=yc, random_state=42)

scaler = StandardScaler()
X_tr_s = scaler.fit_transform(X_tr)
X_te_s = scaler.transform(X_te)

def sigmoid(z):
    # 数值稳定写法，避免 exp(-z) 在 z << 0 时溢出
    return np.where(z >= 0, 1 / (1 + np.exp(-z)), np.exp(z) / (1 + np.exp(z)))

w = np.zeros(X_tr_s.shape[1])
b = 0.0
l2_reg = 1e-3  # 对应 sklearn 中的 C = 1 / (m * l2_reg)
for step in range(400):
    p = sigmoid(X_tr_s @ w + b)
    err = p - y_tr
    w -= 0.2 * ((X_tr_s.T @ err) / len(y_tr) + l2_reg * w)
    b -= 0.2 * np.mean(err)

p_manual = sigmoid(X_te_s @ w + b)
clf = LogisticRegression(C=1.0).fit(X_tr_s, y_tr)
p_sk = clf.predict_proba(X_te_s)[:, 1]

print(f"[手写 LR] LogLoss={log_loss(y_te, p_manual):.4f} | ROC-AUC={roc_auc_score(y_te, p_manual):.4f}")
print(f"[sklearn] LogLoss={log_loss(y_te, p_sk):.4f} | ROC-AUC={roc_auc_score(y_te, p_sk):.4f}")`
            },
            {
              type: 'lab-link',
              labId: 'grad-descent',
              title: '打开交互实验室：梯度下降与优化器实验（SGD vs Momentum vs Adam）',
              desc: '亲手调节学习率，直观看见步长过大如何引发梯度震荡发散，以及动量如何加速越过鞍点。'
            }
          ]
        },
        {
          id: 'sec-7-2',
          heading: '二、决策树分裂机制与集成智慧：Bagging 降方差 vs Boosting 降偏差',
          blocks: [
            {
              type: 'text',
              content: '线性模型假设决策边界是一张平坦的超平面，面对真实业务的非线性分段规则（例如“年收入 < 8万 且 负债率 > 65%”或“20~25岁与60岁以上两头风险高、中年风险低”）束手无策。**决策树（Decision Tree / CART）**通过递归地沿坐标轴切分特征空间，天然能够拟合任意复杂的阶梯状非线性边界与高阶特征交互。\n\n在每个节点上，CART 树遍历所有特征与候选切分阈值 `(j, s)`，选择让子节点**“不纯度（Impurity）”下降最大**的分裂点：\n- **信息熵（Entropy，ID3/C4.5）**：`H(D) = -Σ p_k log₂(p_k)`，纯度越高熵越接近 0；增益 `Gain = H(Parent) - [ (n_L/n)H(L) + (n_R/n)H(R) ]`。\n- **基尼不纯度（Gini Impurity，CART 默认）**：`Gini(D) = 1 - Σ p_k²`，物理含义是“从节点随机抽两条样本，类别不一致的概率”。它是熵在 `p=1` 处的一阶泰勒近似，**省去了昂贵的 `log` 对数运算**，训练速度更快而精度几乎一致。\n- **回归树分裂准则**：直接最小化左右子节点的**均方误差（方差缩减）**：`Σ_{i∈L}(yᵢ - ȳ_L)² + Σ_{i∈R}(yᵢ - ȳ_R)²`，叶子输出值为该区域样本均值。'
            },
            {
              type: 'text',
              content: '然而，单棵决策树存在致命短板——**极高方差（High Variance）**。一旦允许树无限生长，它会把训练集上的每一条噪声点都精准框进一个叶子节点，导致训练集 100% 正确、测试集惨不忍睹；而且只要扰动 5% 的训练数据，根节点分裂特征一变，整棵树的结构就面目全非。\n\n为了驯服决策树，机器学习发展出两大流派截然不同的**集成学习（Ensemble Learning）**哲学：\n\n1. **Bagging（并行降方差代表：Random Forest 随机森林）**：\n   - 做法：对训练集做 `B` 次有放回自助采样（Bootstrap，每棵树约抽到 63.2% 的独立样本，剩余 36.8% 天然构成袋外 OOB 验证集），同时在每次节点分裂时**随机只考虑 `m = √p` 个候选特征**（列采样），独立并行地训练 `B` 棵**很深、低偏差、高方差**的树，最终取平均/投票。\n   - 数学本质：若 `B` 棵同分布树各自方差为 `σ²`、树间两两相关系数为 `ρ`，则集成平均的方差为：`Var(f̄) = ρσ² + ((1 - ρ) / B) · σ²`。**特征随机抽样**大幅降低了相关性 `ρ`，让大数定律彻底碾碎方差，同时基本保持单棵深树的低偏差特性。\n\n2. **Boosting（串行降偏差代表：GBDT / XGBoost / LightGBM）**：\n   - 做法：完全反其道而行之！先训练一棵**很浅、高偏差、低方差**的“弱学习器”（如 `max_depth = 3~6`），计算它犯下的错误（残差 / 负梯度），再让第 2 棵树专门去拟合第 1 棵树的错误，第 3 棵树拟合前 2 棵累加后的剩余错误……串行迭代几百上千轮：`F_M(x) = F_0(x) + η · Σ_{m=1..M} h_m(x)`。\n   - 数学本质：通过**加法模型 + 前向分步优化**，每一轮把整体系统的偏差（Bias）持续向下压低，同时靠极小的学习率 `η`（Shrinkage，如 `0.03~0.1`）与正则化约束防止方差抬头。'
            },
            {
              type: 'diagram',
              title: '图 7-1：Bagging 并行降方差（随机森林） vs Boosting 串行降偏差（GBDT）架构本质对比',
              content: `【Bagging：Random Forest — 并行民主投票，主攻降方差】
                     原始训练集 D
              ┌──────────┼──────────┐
        Bootstrap 1  Bootstrap 2  Bootstrap B   (行采样 + 节点列采样 √p 降低相关性 ρ)
              │          │          │
              ▼          ▼          ▼
         [ 深树 T₁ ] [ 深树 T₂ ] [ 深树 T_B ]   (各自低偏差、高方差，互相独立可完全并行)
              │          │          │
              └──────────┼──────────┘
                         ▼
               平均 / 多数投票 ŷ = (1/B) Σ T_b(x)   ==> 方差降至 ρσ² + (1-ρ)σ²/B

==================================================================================

【Boosting：GBDT / XGBoost / LightGBM — 串行接力纠错，主攻降偏差】
   初始常数 F₀(x) ──▶ 计算负梯度 r₁ = -∂L/∂F₀
                            │
                            ▼
                    [ 浅弱树 h₁(x) ] ──▶ F₁(x) = F₀ + η·h₁ ──▶ 计算剩余负梯度 r₂ = -∂L/∂F₁
                                                                       │
                                                                       ▼
                                                               [ 浅弱树 h₂(x) ] ──▶ F₂(x) = F₁ + η·h₂ ──▶ ...
   最终预测：F_M(x) = F₀(x) + η·h₁(x) + η·h₂(x) + ... + η·h_M(x)`
            },
            {
              type: 'table',
              title: '表 7-1：四大监督学习核心家族工业选型对比',
              headers: ['模型家族', '核心优化目标 / 机制', '主要误差缩减', '特征缩放/共线性敏感度', '缺失值与非线性能力', '核心工业落地场景'],
              rows: [
                ['线性 / 逻辑回归', 'MSE / 交叉熵全局凸优化', '高偏差、低方差基准', '**极度敏感**（必须标准化 + 处理共线性）', '仅线性边界，需手动分箱/交叉；不支持 NaN', '可解释风控评分卡、广告粗排、快速 Baseline'],
                ['单棵决策树 (CART)', '贪心最小化 Gini / 熵 / 方差', '低偏差、**极高方差**', '完全免疫单调缩放与共线性', '天然非线性与高阶交互', '极少单独上线，仅作业务规则挖掘或白盒展示'],
                ['随机森林 (Bagging)', 'Bootstrap + 随机列采样并行平均', '**大幅降方差**，几乎不降偏差', '完全免疫特征缩放', '强非线性，抗噪能力极佳，不易过拟合', '中小规模高噪数据、稳健基准、无需精细调参场景'],
                ['GBDT / XGB / LGB (Boosting)', '函数空间梯度下降，串行拟合负梯度', '**极致降偏差**，靠正则与早停控方差', '完全免疫特征缩放', '极致非线性，**原生支持缺失值与类别最优切分**', '风控、反欺诈、CTR/CVR、销量预测、Kaggle 表格赛统治者']
              ]
            }
          ]
        },
        {
          id: 'sec-7-3',
          heading: '三、梯度提升巅峰：GBDT 负梯度拟合、XGBoost 二阶泰勒与 LightGBM 直方图引擎',
          blocks: [
            {
              type: 'text',
              content: '很多人误以为 GBDT 只能拟合 `y - ŷ` 这种简单残差，其实这只是平方损失下的特例。Friedman 在 2001 年提出 **Gradient Boosting（梯度提升）** 时的惊人洞察在于：**把整个集成模型 `F(x)` 视为函数空间里的一个点，在每一轮直接沿损失函数关于预测值 `F(xᵢ)` 的负梯度方向迈出一步**！\n\n第 `m` 轮每个样本的**伪残差（Pseudo-Residual）**定义为：`r_{im} = - [ ∂L(yᵢ, F(xᵢ)) / ∂F(xᵢ) ]_{F = F_{m-1}}`。\n- 当损失函数是平方误差 `L = ½(y - F)²` 时，`-∂L/∂F = y - F`，伪残差正好等于真实残差；\n- 当损失函数是二分类 LogLoss 时，令 `p = σ(F)`，`-∂L/∂F = y - p`，即“真实标签减去当前预测概率”；\n- 当损失函数是绝对误差 MAE（抗离群点回归）时，`-∂L/∂F = sign(y - F)`，即只看正负号！\n\n这套统一框架让 GBDT 可以无缝对接任意可微的业务损失函数（如分位数回归 Quantile Loss 做供应链库存上下限预测、LambdaMART 做搜索排序）。'
            },
            {
              type: 'text',
              content: '传统 GBDT 虽然强大，但存在训练慢、缺乏显式复杂度惩罚、只能利用一阶梯度等问题。两大工业级开源引擎彻底改写了历史：\n\n**1. XGBoost（陈天奇，KDD 2016）的三大核心突破：**\n- **二阶泰勒展开（牛顿法思维）**：不仅计算一阶导数 `gᵢ = ∂L/∂ŷᵢ`，还引入二阶导数（Hessian 曲率）`hᵢ = ∂²L/∂ŷᵢ²`。这使目标函数在每个叶子上变成标准二次函数，收敛更快，且支持任意二阶可微自定义损失。\n- **显式结构正则化融入分裂增益**：目标函数直接加入树复杂度惩罚 `Ω(f) = γT + ½λ Σ wⱼ²`（`T` 为叶子数，`wⱼ` 为叶权值）。由此导出闭式最优叶权 `wⱼ* = -Gⱼ / (Hⱼ + λ)` 以及精准分裂增益公式：`Gain = ½ [ G_L²/(H_L+λ) + G_R²/(H_R+λ) - (G_L+G_R)²/(H_L+H_R+λ) ] - γ`。只要增益小于 `γ`，直接拒绝分裂（自带预剪枝）。\n- **稀疏感知分裂（Sparsity-Aware）**：扫描分裂点时跳过缺失值/零值，再分别测试把缺失值统一归入左子树还是右子树哪个增益更大，自动为每个节点学出最优默认分支方向！\n\n**2. LightGBM（微软亚洲研究院，NeurIPS 2017）的四大工程核武器：**\n- **直方图算法（Histogram Binning）**：将连续浮点特征离散分桶为 `max_bin = 255` 个整数箱。寻找最佳分裂点的时间复杂度从 `O(#data × #features)` 骤降至 `O(#bins × #features)`，内存占用暴降 8 倍，且天然利用**直方图做差加速**（`右子节点直方图 = 父节点直方图 - 左子节点直方图`，速度再翻一倍，并顺带起到轻微离散化防过拟合作用）。\n- **Leaf-wise（按叶生长）策略**：摒弃 XGBoost 早期按层（Level-wise）无差别分裂所有节点的做法，每次全局只挑**增益最大的那一个叶子**继续分裂。相同叶子数下精度显著更高——但**生产上必须配合 `num_leaves`（建议 `< 2^max_depth`）与 `min_child_samples`**，否则极易长出深窄过拟合树！\n- **GOSS 与 EFB**：单边梯度采样（保留所有大梯度“难学样本”，随机降采样小梯度“已学好样本”并乘以放大系数维持分布无偏）；互斥特征捆绑（将 One-Hot 等几乎不同时非零的稀疏特征打包合并）。\n- **原生类别特征最优切分**：无需做灾难性的高维 One-Hot！LightGBM 根据 Fisher 精确算法，按各类别 `Σg / (Σh + λ)` 排序后在线性时间内找到最优多值集合切分（`cat ∈ {北京, 上海, 深圳}` vs 其余）。'
            },
            {
              type: 'diagram',
              title: '图 7-2：Level-wise 按层生长 vs Leaf-wise 按叶生长 + 直方图做差加速',
              content: `Level-wise (按层均衡生长，易浪费算力在低增益叶子)         Leaf-wise (LightGBM 默认：专挑最大增益叶切分)
                 [Root]                                                  [Root]
                /      \\                                                /      \\
             [L1]      [R1] (增益极小也强制切)                        [L1]    [R1] (增益小，停止分裂)
            /    \\    /    \\                                        /    \\
          [L2]  [R2][L3]  [R3]                                   [L2]    [R2]  (继续挑高增益叶)
                                                                 /   \\
                                                              [L3]   [R3]  <-- 须限 num_leaves & max_depth 防过拟合!

【LightGBM 直方图做差加速 (Histogram Subtraction)】
  父节点直方图 (255 bins) ──┬── 构建样本更少一侧子节点直方图 H_small  (计算量 < 50%)
                            └── 另一侧直接 O(255) 向量相减: H_large = H_parent - H_small (零数据扫描!)`
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 7-2：生产级 LightGBM 建模模板（早停、类别特征、Gain 重要性与不均衡加权）',
              content: `import numpy as np
import pandas as pd
from sklearn.datasets import make_classification
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.model_selection import train_test_split

# 优先使用工业界首选 LightGBM；若本地尚未安装，自动降级为 sklearn 内置同源直方图引擎
try:
    import lightgbm as lgb
    HAS_LGB = True
except ImportError:
    from sklearn.ensemble import HistGradientBoostingClassifier
    HAS_LGB = False

# 模拟 2% 欺诈率的结构化交易表（含数值特征 + 缺失值 + 类别特征）
X_num, y = make_classification(
    n_samples=20_000, n_features=18, n_informative=8, n_redundant=4,
    weights=[0.98, 0.02], flip_y=0.005, random_state=42
)
df = pd.DataFrame(X_num, columns=[f"num_{i}" for i in range(18)])

# 模拟真实生产中 10% 缺失值（树模型原生处理，无需强行填 0！）
rng = np.random.default_rng(42)
df.loc[rng.random(len(df)) < 0.10, "num_0"] = np.nan

# 添加一个高基数类别特征（如商户渠道），欺诈样本更偏好 channel_7
channels = rng.choice([f"ch_{i}" for i in range(12)], size=len(df))
channels[y == 1] = rng.choice(["ch_7", "ch_3", "ch_1"], size=(y == 1).sum(), p=[0.6, 0.25, 0.15])
df["merchant_channel"] = pd.Series(channels, dtype="category")

# 严格划分 训练 / 验证(仅用于早停) / 测试(最终无偏汇报)
X_train_val, X_test, y_train_val, y_test = train_test_split(
    df, y, test_size=0.20, stratify=y, random_state=42
)
X_train, X_val, y_train, y_val = train_test_split(
    X_train_val, y_train_val, test_size=0.20, stratify=y_train_val, random_state=42
)

if HAS_LGB:
    neg_pos_ratio = (y_train == 0).sum() / max((y_train == 1).sum(), 1)
    model = lgb.LGBMClassifier(
        n_estimators=2000,            # 设大上限，依靠 Early Stopping 自动刹车
        learning_rate=0.03,           # 小步快跑，泛化显著优于 0.1+
        num_leaves=31,                # 核心防过拟合旋钮 (< 2^max_depth)
        max_depth=6,
        min_child_samples=40,         # 叶子最少样本数，抑制尾部噪声分裂
        subsample=0.8,                # 行采样 (Bagging 思想融合)
        subsample_freq=1,
        colsample_bytree=0.8,         # 列采样，削弱单特征垄断
        reg_alpha=0.5,                # L1 叶子权重正则
        reg_lambda=2.0,               # L2 叶子权重正则
        scale_pos_weight=neg_pos_ratio,
        random_state=42,
        n_jobs=-1,
        verbose=-1
    )
    model.fit(
        X_train, y_train,
        eval_set=[(X_val, y_val)],
        eval_metric="average_precision",  # 不均衡场景必须盯住 PR-AUC 而非 Accuracy！
        callbacks=[lgb.early_stopping(stopping_rounds=50, verbose=False)]
    )
    y_prob = model.predict_proba(X_test)[:, 1]
    print(f"[LightGBM] 最佳迭代轮数: {model.best_iteration_}")
    print(f"测试集 ROC-AUC = {roc_auc_score(y_test, y_prob):.4f} | PR-AUC = {average_precision_score(y_test, y_prob):.4f}")

    # 重点：生产看特征重要性务必选 importance_type='gain'，而非默认 'split'（分裂次数）
    imp_gain = pd.Series(
        model.booster_.feature_importance(importance_type="gain"), index=df.columns
    ).sort_values(ascending=False)
    print("Top-5 特征 (按 Gain 增益排序):\\n", imp_gain.head(5).round(1))
else:
    model = HistGradientBoostingClassifier(
        max_iter=500, learning_rate=0.05, max_leaf_nodes=31,
        max_depth=6, min_samples_leaf=40, l2_regularization=2.0,
        early_stopping=True, categorical_features=["merchant_channel"],
        class_weight="balanced", random_state=42
    )
    model.fit(X_train, y_train)
    y_prob = model.predict_proba(X_test)[:, 1]
    print(f"[HistGBDT] 测试集 ROC-AUC = {roc_auc_score(y_test, y_prob):.4f} | PR-AUC = {average_precision_score(y_test, y_prob):.4f}")`
            }
          ]
        },
        {
          id: 'sec-7-4',
          heading: '四、为什么 2026 年结构化表格业务仍是 GBDT 的天下？（对比 Deep Learning 与 LLM）',
          blocks: [
            {
              type: 'text',
              content: '大语言模型席卷全球之后，许多刚入行的工程师会产生一个危险误区：“既然 GPT/DeepSeek 都能写代码、做数学竞赛题了，那把用户交易记录拼成 Prompt 喂给 LLM，或者直接上深度学习，是不是就能淘汰 XGBoost/LightGBM 了？”\n\n答案非常残酷且明确：**在中小到中大规模的结构化表格业务数据（Tabular Data，万级到千万级行，涵盖风控、信贷、反欺诈、流失预警、动态定价、库存预测）上，GBDT 家族（LightGBM / XGBoost / CatBoost）在 2026 年依然以压倒性优势领先绝大多数深度神经网络与通用 LLM**。NeurIPS 2022 里程碑基准研究《Why do tree-based models still outperform deep learning on tabular data?》（Grinsztajn et al.）以及 2024–2026 年间针对 FT-Transformer、TabNet、TabPFN 与 LLM 微调的系列实证，从底层归纳偏置（Inductive Bias）揭示了四大根本原因：'
            },
            {
              type: 'list',
              ordered: true,
              title: 'GBDT 稳居结构化表格王座的四大底层护城河',
              items: [
                '**对不规则、非平滑目标函数的天然贴合**：图像/语音/文本具有局部平滑性与平移不变性，深度学习（MLP/CNN/Transformer）天然偏向学习**低频平滑函数**；但真实表格业务充斥着断崖式硬阈值——例如“年龄 17 岁 vs 18 岁”、“逾期 29 天 vs 30 天（进入黑名单）”。决策树的轴对齐阶梯切分瞬间就能精准刻画这种突变，而神经网络需要消耗大量神经元去吃力地逼近直角台阶。',
                '**对海量无信息噪声特征的绝对免疫力**：企业数仓宽表动辄 300~1000 个字段，其中一半以上是弱相关甚至纯噪声列。树模型在分裂时只需按信息增益挑选有用特征，直接忽略噪声列；而 MLP 等全连接模型对特征空间旋转敏感，大量噪声维度会急剧稀释梯度、放大方差，导致测试集精度断崖下跌。',
                '**异构数据类型、缺失值与极低特征预处理门槛**：表格每一列物理量纲完全异构（金额跨度 `0~10⁸`、比例 `0~1`、缺失率 40%、高基数类目 ID）。GBDT 仅依赖特征值的**排序顺序（单调变换不变性）**，不怕极端离群值、原生把 `NaN` 当有效信息分流；而深度模型面对重尾分布和缺失值需要极度精细的 Quantile/Embedding 工程才不至于梯度爆炸。',
                '**微秒级 CPU 推理延迟、百分之一的算力成本与金融合规可解释性**：一棵 300 轮的 LightGBM 在普通 CPU 上单次预测耗时 **< 0.5 毫秒**，单台 16 核机器轻松扛住 10,000 QPS，硬件成本不到 GPU 集群的 1/50，且配合 TreeSHAP 可逐条输出监管机构强制要求的“拒贷归因”（《巴塞尔协议》与公平信贷合规）。相比之下，调一次 LLM 推理耗时 500ms+、成本高出四个数量级，还存在概率未校准与幻觉风险。'
              ]
            },
            {
              type: 'callout',
              variant: 'enterprise',
              title: '🏢 2026 工业最佳实践：不是二选一，而是「LLM / Embedding + GBDT 黄金协同架构」',
              content: '一线大厂（电商风控、金融投研、推荐系统）的最强落地方案从来不是用 LLM 取代 GBDT，而是**让各自干最擅长的事**：\n1. **非结构化文本/图像入口**：用轻量级开源 LLM 或 BGE 向量模型，把用户投诉文本、客服录音转写、商户门店描述、财报附注实时抽取出**语义向量 Embedding** 或**结构化风险标签**（如“疑似团伙套现话术置信度 = 0.87”）。\n2. **结构化决策中枢**：将提炼出的语义特征（常经 PCA/SVD 降维到 16~32 维或经 OOF 逻辑回归压成 1 维语义风险分），与数仓里的 200 个 SQL 行为/资金特征拼接，统一喂给 **LightGBM / CatBoost** 完成最终微秒级精准决策！'
            },
            {
              type: 'qa',
              items: [
                {
                  q: '树模型在什么业务场景下会彻底翻车？它最大的数学短板是什么？',
                  a: '**树模型完全不具备外推能力（Zero Extrapolation）！**因为决策树每个叶子输出的都是训练集中落入该区域样本的均值（或加权和），预测值永远被锁死在训练标签的 `[min(y_train), max(y_train)]` 区间内。如果用于带有持续上涨趋势的通胀房价预测或高速增长的 GMV 预测，明年真实值全部突破历史极值，LightGBM 会直接预测出一条水平死线！工程解法：先用线性趋势模型/差分去除趋势，让 GBDT 只预测**增长率 / 残差波动**，或改用带有线性叶子的模型（LightGBM `linear_tree=True`）。'
                },
                {
                  q: '为什么 LightGBM 默认的 `split`（分裂次数）特征重要性常常误导业务？应该看哪个指标？',
                  a: '`split` 只统计某个特征在所有树中被用作切分条件的**次数**，极度偏袒**高基数连续变量或近似 ID 列**（因为连续列可切分的候选点极多，容易在底层叶子反复被选中来拟合噪声），而真正一刀切出巨大纯度提升的关键二值特征（如“是否命中公安黑名单”，整棵树只需要分裂 1 次）排名反倒垫底。生产中必须优先查看 `importance_type="gain"`（总损失下降增益），并配合第 8 章的 **Permutation Importance 与 SHAP** 做交叉验证。'
                },
                {
                  q: '调参时 `learning_rate` 与 `n_estimators` 应该如何联动？什么时候该用 CatBoost 替代 LightGBM？',
                  a: '黄金口诀：**低学习率 + 足够大的树上限 + 验证集 Early Stopping**（例如固定 `learning_rate=0.03`, `n_estimators=3000`, `early_stopping(50)`），先调树结构参数（`num_leaves`, `min_child_samples`, `max_depth`）锁死过拟合，再调采样与正则（`subsample`, `colsample_bytree`, `reg_lambda`）。当数据量中小（`< 50万` 行）且包含大量**高基数类别特征**、又不想花精力手写 OOF 目标编码时，**CatBoost** 的对称树（Oblivious Trees）与有序目标统计（Ordered Target Statistics）常常开箱即赢且抗过拟合极强。'
                }
              ]
            }
          ]
        }
      ]
    },

    /* ========================================================================
       Chapter 8: Generalization, Evaluation Metrics & Feature Engineering
       ======================================================================== */
    {
      id: 'ml-eval-feature-eng',
      title: '8. 泛化理论、模型评估指标与工业级特征工程避坑',
      difficulty: '高级',
      readTime: '35 分钟',
      summary: '掌握偏差-方差分解、L1/L2 正则几何、时间序列防穿越切分、极端不均衡下的 PR-AUC 决策以及杜绝 Data Leakage 的 Pipeline 生产范式与 SHAP 归因。',
      tags: ['偏差方差权衡', 'Data Leakage', 'PR-AUC', 'TimeSeriesSplit', 'SHAP'],
      books: [
        '《Designing Machine Learning Systems》Ch.4-Ch.6 Feature Engineering & Evaluation',
        '《Stanford CS229 Lecture Notes》Generalization & Regularization',
        '《Interpretable Machine Learning》(Christoph Molnar) Ch.9 SHAP'
      ],
      enterpriseContext: '据统计，企业机器学习项目从离线实验上线失败的头号杀手并非“选错了算法”，而是数据穿越（Data Leakage）、错误的评估指标（对 0.5% 欺诈率看 Accuracy 或只盯 ROC-AUC）以及无视时间演化的随机切分——往往离线报表光鲜亮丽（AUC 0.99），一上线真金白银立刻穿仓。',
      sections: [
        {
          id: 'sec-8-1',
          heading: '一、泛化理论基石：偏差-方差分解、学习曲线诊断与 L1/L2 正则化几何',
          blocks: [
            {
              type: 'text',
              content: '机器学习的终极目标不是在已知训练集上考 100 分（那是查字典/死记硬背），而是最小化在**未见过的真实分布测试集上的期望泛化误差**。对于回归问题（均方误差），经典统计学给出了揭示所有模型成败的**偏差-方差分解（Bias-Variance Decomposition）**：\n\n`E[ (y - f̂(x))² ] = Bias²[ f̂(x) ] + Var[ f̂(x) ] + σ²`\n\n这三个组成部分有着极其清晰的物理意义：\n- **偏差（Bias²）**：模型平均预测与真实规律之间的系统性偏离。源于**假设空间过于简单（欠拟合 Underfitting）**——比如试图用一条直线去拟合二次抛物线，无论再给它喂 1000 万条数据，直线依然弯不过来。\n- **方差（Variance）**：如果换一份同分布的训练数据重新训练，模型预测结果上下剧烈抖动的程度。源于**模型容量过大、记住了训练样本的随机噪声（过拟合 Overfitting）**——比如用 20 阶多项式强行穿过 25 个数据点。\n- **不可约噪声（Irreducible Error `σ²`）**：数据采集误差或观测维度缺失带来的固有随机性（贝叶斯误差下界），任何神级算法都不可能消除它，除非补充新维度的信息特征。'
            },
            {
              type: 'diagram',
              title: '图 8-1：模型复杂度 U 型泛化曲线 与 学习曲线（Learning Curve）高偏差/高方差诊断指南',
              content: `  误差 (Error)                                 【高偏差诊断 (欠拟合)】            【高方差诊断 (过拟合)】
    ▲    \\   测试误差 (Test Error)             误差▲                              误差▲
    │     \\       /   <-- 方差主导过拟合区         │  ─────── 验证集误差 (居高)        │ ──╮
    │      \\     /                                │  ─ ─ ─ ─ 训练集误差 (同样高)       │    ╰─── 验证集误差
    │       \\___/  <-- 最佳甜点区 (Sweet Spot)     │  (两条线早早贴近且都很高!)         │           ↕ (巨大 Gap!)
    │      /     \\                                │                                  │  ─ ─ ─ ─ 训练集误差 (极低)
    │     /       \\_____ 训练误差 (Train Error)    └──────────────▶ 样本量            └──────────────▶ 样本量
    └───────────────────────▶ 模型复杂度         对策：加有效特征 / 换强模型 / 降正则  对策：加训练数据 / 强正则 / 特征降维
    高偏差(欠拟合)    高方差(过拟合)              ⚠️ 此时盲目堆更多数据毫无卵用！      ✅ 加数据或降复杂度立竿见影！`
            },
            {
              type: 'text',
              content: '当模型陷入高方差过拟合时，除了增加数据量，最核心的数学武器就是**正则化（Regularization）**——在经验损失函数后附加权重范数惩罚项，强行压缩模型的有效容量：\n\n- **L2 正则化（Ridge 岭回归 / Weight Decay）**：`J(w) = Loss + λ · ‖w‖₂²`。从几何上看，约束区域 `w₁² + w₂² ≤ C` 是一个光滑的**超球面**，损失等高线通常在非坐标轴处与球面相切，因此它会将所有权重按比例平滑压缩向 0（大幅抑制多重共线性导致的权重爆炸），但**几乎不会产生精确的 `0`**。从贝叶斯视角看，L2 等价于给权重施加**高斯先验（Gaussian Prior）**。\n- **L1 正则化（Lasso 回归）**：`J(w) = Loss + λ · ‖w‖₁`。约束区域 `|w₁| + |w₂| ≤ C` 是一个带有尖角的**菱形/高维超多面体**，损失等高线极容易首先撞上位于坐标轴上的尖角顶点，从而将大量不重要特征的权重直接压成**精确的 `0.0`**——天然自带**稀疏特征选择（Feature Selection）**能力！等价于给权重施加**拉普拉斯先验（Laplace Prior）**。\n- **ElasticNet（弹性网）**：同时结合 `α·L1 + (1-α)·L2`。当业务特征中存在高度相关的特征组（如“近7天消费额”与“近14天消费额”）时，纯 Lasso 会随机只留一个而把其余砍成 0，导致模型不稳定；ElasticNet 既能剔除纯噪声列，又能保留相关特征组并均分权重。'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 8-1：L1 (Lasso 稀疏性) vs L2 (Ridge 收缩) 实测与学习曲线偏差/方差诊断',
              content: `import numpy as np
from sklearn.linear_model import Lasso, Ridge
from sklearn.metrics import mean_squared_error
from sklearn.model_selection import learning_curve, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

# 1. 构造含 5 个真实信号特征 + 45 个纯噪声特征的高维共线数据集
rng = np.random.default_rng(42)
n_samples, n_features = 400, 50
X = rng.normal(size=(n_samples, n_features))
# 制造强共线性：第 1 列与第 0 列高度相关
X[:, 1] = X[:, 0] * 0.95 + rng.normal(scale=0.1, size=n_samples)
true_w = np.zeros(n_features)
true_w[:5] = [4.0, 2.0, -3.5, 1.8, -2.2]
y = X @ true_w + rng.normal(scale=1.0, size=n_samples)

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)

ridge = make_pipeline(StandardScaler(), Ridge(alpha=10.0)).fit(X_tr, y_tr)
lasso = make_pipeline(StandardScaler(), Lasso(alpha=0.15)).fit(X_tr, y_tr)

w_ridge = ridge.named_steps["ridge"].coef_
w_lasso = lasso.named_steps["lasso"].coef_

print(f"[Ridge L2] 测试 MSE={mean_squared_error(y_te, ridge.predict(X_te)):.3f} | 零权重个数={np.sum(np.abs(w_ridge) < 1e-6)}/{n_features}")
print(f"[Lasso L1] 测试 MSE={mean_squared_error(y_te, lasso.predict(X_te)):.3f} | 零权重个数={np.sum(np.abs(w_lasso) < 1e-6)}/{n_features}")
print(f"Lasso 精准保留前 5 维权重: {np.round(w_lasso[:5], 2)}")

# 2. 用 learning_curve 诊断 1 阶(高偏差) vs 6 阶(高方差) 多项式回归
x_1d = np.linspace(-3, 3, 200).reshape(-1, 1)
y_1d = 0.8 * x_1d.ravel() ** 2 - 1.5 * x_1d.ravel() + rng.normal(scale=0.9, size=200)

for deg, label in [(1, "1阶直线(典型高偏差/欠拟合)"), (2, "2阶抛物线(最佳甜点)"), (10, "10阶多项式(典型高方差/过拟合)")]:
    pipe = make_pipeline(PolynomialFeatures(deg), StandardScaler(), Ridge(alpha=1e-4))
    sizes, tr_scores, val_scores = learning_curve(
        pipe, x_1d, y_1d, cv=5, scoring="neg_root_mean_squared_error", train_sizes=[0.3, 0.6, 1.0]
    )
    print(f"[{label}] 满样本 Train RMSE={-tr_scores[-1].mean():.3f} | Val RMSE={-val_scores[-1].mean():.3f}")`
            }
          ]
        },
        {
          id: 'sec-8-2',
          heading: '二、科学切分与不均衡评估：TimeSeriesSplit、Precision/Recall 与 ROC-AUC vs PR-AUC 陷阱',
          blocks: [
            {
              type: 'text',
              content: '离线评估指标与线上真实收益的匹配度，首先取决于**数据集切分方式是否忠实模拟生产预测时的时间与实体边界**：\n- **分层 K 折（`StratifiedKFold`）**：适用于独立同分布（IID）且类别不均衡的数据，保证每一折中正负样本比例完全一致。\n- **分组 K 折（`GroupKFold`）**：当同一个用户、商户或患者在表里有多条记录时，必须按 `user_id` 分组切分，防止模型“背下用户历史习惯”而非泛化到新用户。\n- **时序切分（`TimeSeriesSplit` / Purged Walk-Forward CV）**：**金融交易、电商复购、风控反欺诈的绝对铁律！**绝不能随机打乱（Shuffle）！现实中你永远只能用“过去的数据”预测“未来的交易”。如果把周四的数据放进训练集去预测周三，模型会通过宏观大盘波动或同一黑产团伙周四的作案模式产生严重的“未来穿越”。更严苛的金融信贷场景（例如需要观察 30 天才知道用户是否逾期 `M1`）还必须在训练集截止日与验证集起始日之间留出一段 **Embargo 缓冲隔离期**，防止标签尚未成熟的灰样本污染训练。'
            },
            {
              type: 'diagram',
              title: '图 8-2：严禁用于交易/风控的随机 K-Fold vs 生产级 TimeSeriesSplit (含 Embargo 隔离带)',
              content: `❌ 错误示范：Random K-Fold (用周四/周五数据训练，回头预测周三 —— 严重时间穿越！)
   时间轴:  [Mon: Train] [Tue: Train] [Wed: VAL!!] [Thu: Train] [Fri: Train]

✅ 正确示范：Expanding Window TimeSeriesSplit + Embargo (严格只用历史预测未来)
   Fold 1:  [=== Train (W1~W2) ===][Embargo][Val W3]
   Fold 2:  [======= Train (W1~W3) =======][Embargo][Val W4]
   Fold 3:  [=========== Train (W1~W4) ===========][Embargo][Val W5]
                                                    ▲
                                            严格模拟真实上线滚动重训！`
            },
            {
              type: 'text',
              content: '切分正确只是第一步，选错评估指标依然会让业务全盘皆输。假设信用卡交易中**欺诈率仅为 1%**（9900 笔正常，100 笔欺诈）：\n\n1. **为什么 99% 的准确率（Accuracy）是一张废纸？** 你只要写一行 `return 0`（把所有交易全判为正常），模型什么都没学就能轻松拿下 **99.0% Accuracy**，但放走了 100% 的盗刷坏人，公司直接破产！\n2. **精确率（Precision）vs 召回率（Recall）与 `F_β` 权衡**：\n   - `Precision = TP / (TP + FP)`：“我拦截报警的交易里，真正是欺诈的比例”——关注**不误杀好客户**（降低客诉）。\n   - `Recall = TP / (TP + FN)`：“所有真实欺诈交易里，我成功抓住了多少”——关注**不漏放坏人**（减少资损）。\n   - `F1 = 2PR / (P + R)` 是二者的调和平均（只要有一个极低，F1 就立刻崩盘）；若漏放欺诈的损失远大于误审短信验证的成本，使用 `F₂` 赋予 Recall 更高权重。\n3. **生产中最具欺骗性的指标陷阱：ROC-AUC 幻觉 vs PR-AUC 真相！**\n   - **ROC 曲线**横轴是 `FPR = FP / (FP + TN)`，纵轴是 `TPR = Recall`。在 1% 欺诈率下，正常样本 `TN` 高达 99,000 条！即便模型疯狂误杀 **1,000 名无辜好客户**（`FP = 1000`），分母巨大的 `TN` 也会把 `FPR` 稀释到微不足道的 `1.0%`，使得 **ROC-AUC 依然高悬在令人陶醉的 `0.98`**！\n   - **PR 曲线（PR-AUC / Average Precision）**以 `Recall` 为横轴、`Precision` 为纵轴，**公式中完全不含 `TN`（海量正常负样本）**！上述误杀 1000 人的模型，假设抓到了 90 个坏人（`TP=90`），其 Precision 会瞬间崩跌至 `90 / 1090 = 8.2%`，PR-AUC 立刻拉响刺耳警报！'
            },
            {
              type: 'table',
              title: '表 8-1：分类模型核心评估指标适用边界与工业选型手册',
              headers: ['评估指标', '核心数学公式', '对类别极度不均衡敏感度', '工业最佳使用场景'],
              rows: [
                ['Accuracy (准确率)', `(TP + TN) / Total`, '**完全失效**（被多数类统治）', '仅限类别接近 50:50 的均衡任务（如 A/B 图像分类）'],
                ['Precision / Recall / F1', `P=TP/(TP+FP), R=TP/(TP+FN)`, '高（依赖单一决策阈值）', '需要确定线上**最终拦截/触达阈值**时的业务损益核算'],
                ['ROC-AUC', `TPR vs FPR 曲线下面积`, '**低（极易在 1% 正样本下虚高）**', '关注正负样本全局排序能力、正负比例较均衡的场景（>10%）'],
                ['PR-AUC (AP)', `Precision vs Recall 曲线下面积`, '**极高（不含 TN，专杀虚高）**', '**欺诈检测、异常告警、医学罕见病筛查、极低 CTR 预估首选！**'],
                ['LogLoss / Brier Score', `-Σ[y log p + (1-y) log(1-p)]`, '直接惩罚过度自信的误判', '广告竞价 `eCPM = pCTR × Bid`、信贷定价等**必须概率校准**的场景']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 8-2：揭穿 ROC-AUC 幻觉（0.97 ROC-AUC 背后崩塌的 PR-AUC）与业务收益最优阈值搜索',
              content: `import numpy as np
from sklearn.metrics import average_precision_score, f1_score, precision_recall_curve, roc_auc_score

# 模拟 100,000 笔交易，仅 0.5% 为真实欺诈 (500 笔正样本, 99,500 笔正常负样本)
rng = np.random.default_rng(7)
n_pos, n_neg = 500, 99_500
y_true = np.array([1] * n_pos + [0] * n_neg)

# 模型 A：精准头部排序，几乎不把正常用户打高分
scores_A = np.concatenate([
    rng.beta(a=5.0, b=2.0, size=n_pos),      # 坏人普遍高分
    rng.beta(a=1.0, b=18.0, size=n_neg)      # 好人极少高分
])

# 模型 B：对 98% 好人判得很低，但把 2% 好人（约 2000 个无辜客户）误打超高分！
scores_B_neg = rng.beta(a=1.0, b=25.0, size=n_neg)
scores_B_neg[:2000] = rng.uniform(0.75, 0.99, size=2000)  # 致命的尾部误报群
scores_B = np.concatenate([rng.beta(a=6.0, b=1.8, size=n_pos), scores_B_neg])

for name, s in [("模型 A (精准低误杀)", scores_A), ("模型 B (2000人误杀陷阱)", scores_B)]:
    roc = roc_auc_score(y_true, s)
    pr = average_precision_score(y_true, s)
    # 假设在 0.70 阈值拦截，查看真实业务 Precision
    pred = (s >= 0.70).astype(int)
    tp = np.sum((pred == 1) & (y_true == 1))
    fp = np.sum((pred == 1) & (y_true == 0))
    prec = tp / max(tp + fp, 1)
    rec = tp / n_pos
    print(f"[{name}] ROC-AUC={roc:.4f} (看似极好!) | PR-AUC={pr:.4f} | @0.70阈值: Prec={prec:.1%}, Rec={rec:.1%}, 误杀={fp}人")

# ---------------------------------------------------------
# 业务成本矩阵驱动最优阈值 (远比硬编码 0.5 专业!)
# 假设：漏掉 1 笔欺诈平均资损 ¥2000，误拦 1 笔好人发短信/客服审核成本 ¥40
# ---------------------------------------------------------
COST_FN, COST_FP = 2000.0, 40.0
precisions, recalls, thresholds = precision_recall_curve(y_true, scores_A)
best_thr, min_cost = 0.5, float("inf")
for thr in thresholds[::100]:  # 抽样加速演示
    p = (scores_A >= thr).astype(int)
    fn = np.sum((p == 0) & (y_true == 1))
    fp = np.sum((p == 1) & (y_true == 0))
    total_cost = fn * COST_FN + fp * COST_FP
    if total_cost < min_cost:
        min_cost, best_thr = total_cost, thr

p_05 = (scores_A >= 0.5).astype(int)
cost_05 = np.sum((p_05 == 0) & (y_true == 1)) * COST_FN + np.sum((p_05 == 1) & (y_true == 0)) * COST_FP
print(f"\\n默认阈值 0.50 总业务损失: ¥{cost_05:,.0f} -> 成本最优阈值 {best_thr:.3f} 总损失: ¥{min_cost:,.0f}")`
            }
          ]
        },
        {
          id: 'sec-8-3',
          heading: '三、数据穿越（Data Leakage）五大致命陷阱与零穿越 Pipeline 生产范式',
          blocks: [
            {
              type: 'callout',
              variant: 'danger',
              title: '🚨 Chip Huyen 铁律警示：数据穿越是 ML 工程师最昂贵的“自我欺骗”',
              content: '《Designing Machine Learning Systems》指出：数据穿越是指**“在模型训练阶段无意间混入了真实线上推理时绝对不可能拿到的信息”**。它的破坏力在于**极其隐蔽**——代码不会报错，反而会让你的验证集指标暴涨到 0.99，让你信心满满地向管理层汇报并全量上线，结果次日业务指标全线崩盘。只要离线效果“好得令人难以置信”，第一反应永远是排查 Data Leakage！'
            },
            {
              type: 'list',
              ordered: true,
              title: '生产级 Data Leakage 五大致命陷阱（按事故发生频率排序）',
              items: [
                '**陷阱 1：切分前全局预处理（Preprocessing Leakage）**——在 `train_test_split` 或交叉验证**之前**就对全量 `X` 执行了 `StandardScaler().fit_transform(X)`、`SimpleImputer` 均值填充、特征选择或 **SMOTE 过采样**！最惨烈的当属 **CV 外部做 SMOTE**：少数类样本先在全量数据里插值生成“孪生兄弟”，再切分折数时原样本进训练集、孪生样本进验证集，验证集 F1 虚高到 0.99，上线直接跌回 0.40。**铁律：一切有状态的 Fit 操作必须严格限制在每个训练折内部！**',
                '**陷阱 2：事后目标穿越特征（Target / Post-Event Leakage）**——把“结果发生后才产生或更新的业务字段”误塞进特征表。经典生产事故：用 `refund_reason_code` 或 `account_frozen_flag` 预测订单是否欺诈；用 `collection_calls_count（催收电话次数）` 预测贷款是否违约；在医院肺结节 CT 数据集里，机器把危重病房专用扫描仪的左上角文字水印当成了肺癌预测器。',
                '**陷阱 3：时间点穿越（Point-in-Time Leakage）**——写 SQL 拼宽表训练数据时，拿历史交易表 `LEFT JOIN` 了覆盖式更新的维度表 `dim_user_profile_latest`，导致 1 月份的交易记录拼上了用户 6 月份才达成的“历史累计消费额”与“黑名单标签”。**工业标配解法：Feature Store（如 Feast / Tecton）的 `AS-OF` 时间旅行拼接（Point-in-Time Correct Join），每条样本严格只关联 `feature_ts <= event_ts` 的历史快照。**',
                '**陷阱 4：实体分组穿越（Group / Entity Leakage）**——同一用户半年内的 200 次点击日志随机打散到训练集和测试集，或者同一套房源的不同角度照片跨集分布。模型实际上只是“记住了用户 ID 对应的习惯”，面对全新冷启动用户时完全失效。必须使用 `GroupKFold` 或时间切分。',
                '**陷阱 5：目标编码穿越（Target Encoding Leakage）**——对高基数类别（如 5000 个商户 ID）直接计算全量 `groupby("merchant_id")["is_fraud"].mean()` 作为特征列。对于只有 1 笔交易的小商户，该特征值直接等于 `y` 本身！必须使用 **Out-of-Fold (OOF) 平滑目标编码**（scikit-learn 1.3+ 内置 `TargetEncoder` 已在内部自动做折外交叉拟合与贝叶斯平滑）。'
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 8-3：亲眼见证 Data Leakage 如何凭空造假 0.90 虚高分，以及 sklearn Pipeline 防穿越标准写法',
              content: `import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler, TargetEncoder

# ---------------------------------------------------------
# 震撼演示：完全纯随机噪声 X 和随机标签 y（真实理论 AUC 必为 0.50！）
# 看看在 CV 外部先做特征筛选会造出多荒谬的“虚假高分”
# ---------------------------------------------------------
rng = np.random.default_rng(42)
X_noise = rng.normal(size=(300, 10_000))  # 300 条样本, 10000 维纯随机白噪声
y_noise = rng.integers(0, 2, size=300)

# ❌ 致命错误：在 CV 切分前，偷看全量标签挑选与 y 相关性最高的 Top-20 特征
corrs = np.abs(np.corrcoef(X_noise.T, y_noise)[:-1, -1])
top20_idx = np.argsort(corrs)[-20:]
leaky_auc = cross_val_score(
    LogisticRegression(), X_noise[:, top20_idx], y_noise, cv=5, scoring="roc_auc"
).mean()
print(f"❌ [泄漏版] 纯白噪声数据居然跑出 ROC-AUC = {leaky_auc:.4f} (彻头彻尾的幻觉!)")

# ✅ 正确做法：把特征选择、缺失填补、缩放、目标编码全部关进 Pipeline 铁笼！
from sklearn.feature_selection import SelectKBest, f_classif

safe_pipe_noise = Pipeline([
    ("select", SelectKBest(f_classif, k=20)),  # 仅在每个训练折内部 fit!
    ("scaler", StandardScaler()),
    ("clf", LogisticRegression())
])
honest_auc = cross_val_score(safe_pipe_noise, X_noise, y_noise, cv=5, scoring="roc_auc").mean()
print(f"✅ [Pipeline 防穿越版] 真实 ROC-AUC = {honest_auc:.4f} (诚实暴露出模型毫无预测力!)")

# ---------------------------------------------------------
# 生产级多类型列混合防穿越标准模板 (ColumnTransformer + Pipeline)
# ---------------------------------------------------------
df = pd.DataFrame({
    "amount": rng.lognormal(mean=4.0, sigma=1.2, size=600),
    "user_age": rng.choice([22, 35, 48, np.nan], size=600, p=[0.3, 0.35, 0.25, 0.1]),
    "device_os": rng.choice(["iOS", "Android", "Web"], size=600),
    "merchant_id": rng.choice([f"m_{i}" for i in range(80)], size=600),  # 高基数类别
})
y_biz = ((df["amount"] > 120) & (df["device_os"] == "Web")).astype(int)

num_cols = ["amount", "user_age"]
low_cat_cols = ["device_os"]
high_cat_cols = ["merchant_id"]

preprocessor = ColumnTransformer(
    transformers=[
        ("num", Pipeline([
            ("imputer", SimpleImputer(strategy="median", add_indicator=True)),  # 自动附带缺失指示列!
            ("scaler", StandardScaler()),
        ]), num_cols),
        ("low_cat", OneHotEncoder(handle_unknown="ignore"), low_cat_cols),
        # TargetEncoder 自动使用内部交叉拟合 + 平滑，杜绝目标编码穿越
        ("high_cat", TargetEncoder(smooth="auto", cv=5, random_state=42), high_cat_cols),
    ]
)

prod_pipeline = Pipeline([
    ("prep", preprocessor),
    ("clf", LogisticRegression(max_iter=1000, class_weight="balanced"))
])

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
pr_scores = cross_val_score(prod_pipeline, df, y_biz, cv=cv, scoring="average_precision")
print(f"\\n✅ [生产级混合 Pipeline] 5折无穿越 PR-AUC = {pr_scores.mean():.4f} ± {pr_scores.std():.4f}")`
            }
          ]
        },
        {
          id: 'sec-8-4',
          heading: '四、工业级特征工程体系与 SHAP 可解释性（从黑盒打分到业务合规归因）',
          blocks: [
            {
              type: 'text',
              content: '业界常说“数据和特征决定了机器学习的上限，模型和算法只是逼近这个上限”。在结构化业务中，把原始表直接丢进 LightGBM 通常只能拿 75 分，真正把模型推上 95 分的往往是贴合领域直觉的**四大类高价值特征工程**：\n\n1. **时序窗口与速度比率特征（Velocity & Ratio）**：反欺诈与交易场景的“王炸特征”。例如计算用户在过去 1 小时 / 7 天 / 30 天的交易次数、累计金额、标准差，并构造比率 `amount / (user_30d_avg_amount + 1)`（识别“平时只花 50 元，今天凌晨突然刷走 50,000 元”的异常突变！）。**千万牢记：窗口聚合必须先 `.shift(1)` 或严格 `< current_ts`，避免把当前交易本身算进均值里造成穿越！**\n2. **缺失本身就是强信号（Missingness as Signal）**：在金融风控里，用户主动不填“月收入”或“紧急联系人”绝非随机缺失（MNAR），其违约率往往显著高于填写者。务必给关键列增加 `add_indicator=True` 缺失标记列，或交给 GBDT 原生分支处理。\n3. **周期性时间编码（Cyclical Encoding）**：直接把 `hour ∈ [0..23]` 当连续数喂给线性/神经模型，模型会误以为 23 点和 0 点相距最远；通过 `sin(2π·h/24)` 与 `cos(2π·h/24)` 映射到单位圆，23 点与 0 点瞬间无缝衔接。\n4. **高阶业务交互特征**：构造物理意义明确的比值/差值（如 `债务收入比 = monthly_debt / monthly_income`、`客单价 = total_spend / order_count`），树模型虽然能做轴对齐分割，但直接逼近斜线比值 `x₁/x₂` 需要消耗大量深度节点，显式构造比值能让树瞬间减负提效。'
            },
            {
              type: 'text',
              content: '模型训练完成并上线前，业务方与风控监管一定会追问：**“模型凭什么拒掉张三的贷款？为什么把这笔订单标为欺诈？”** 传统的全局特征重要性无法回答**单条样本的个体归因**。目前工业界公认的黄金标准是 **SHAP（SHapley Additive exPlanations，Lundberg & Lee, NeurIPS 2017）**。\n\nSHAP 源自诺贝尔经济学奖合作博弈论中的 **Shapley 值**：把每个特征视为参与合作打分的“玩家”，计算该特征加入到所有可能特征子集时带来的**平均边际贡献 `φᵢ`**。它满足三大唯一数学公理：\n- **局部准确性（Local Accuracy）**：所有特征的 SHAP 贡献值相加，严格等于该样本预测值与全局基线均值之差：`f(x) = E[f(X)] + φ₁ + φ₂ + ... + φ_M`！\n- **缺失性（Missingness）**：缺失或未参与的特征贡献严格为 0。\n- **一致性（Consistency）**：若修改模型使某特征的真实边际影响增大，其 SHAP 绝对值绝不会反常下降（传统树 `gain` / `split` 不满足一致性！）。\n\n暴力计算 Shapley 值需要 `O(2^M)` 指数复杂度，而针对树模型的 **TreeSHAP** 利用树结构动态规划，将精确计算复杂度一举压低至多项式级 **`O(T · L · D²)`**（`T` 棵树、`L` 最大叶数、`D` 树深），毫秒级即可生成单条用户的合规拒贷归因报告！'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 8-4：无穿越时间滑窗特征 + Permutation Importance 与单样本 SHAP 拒贷归因',
              content: `import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

# 1. 演示“绝不穿越当前行”的时序滚动特征 (.shift(1) 是生命线!)
tx = pd.DataFrame({
    "user_id": ["u1", "u1", "u1", "u1", "u2", "u2"],
    "ts": pd.to_datetime(["2026-01-01", "2026-01-02", "2026-01-05", "2026-01-06", "2026-01-01", "2026-01-03"]),
    "amount": [50.0, 60.0, 55.0, 9800.0, 200.0, 210.0],
}).sort_values(["user_id", "ts"])

# shift(1) 确保计算历史均值时，严格排除当前这一笔正在审核的交易！
tx["hist_avg_3tx"] = (
    tx.groupby("user_id")["amount"]
      .transform(lambda s: s.shift(1).rolling(window=3, min_periods=1).mean())
)
tx["amount_vs_hist_ratio"] = tx["amount"] / (tx["hist_avg_3tx"] + 1e-5)
print("安全滑窗比率特征 (注意 u1 最后一笔 9800 异常暴涨 178 倍!):\\n", tx[["user_id", "amount", "hist_avg_3tx", "amount_vs_hist_ratio"]])

# 2. 训练信贷违约模型并输出 Permutation Importance + SHAP 单客归因
rng = np.random.default_rng(42)
n = 3000
credit = pd.DataFrame({
    "debt_to_income": rng.uniform(0.1, 0.9, n),
    "overdue_days_90d": rng.poisson(1.2, n),
    "credit_history_yrs": rng.uniform(0.5, 15.0, n),
    "income_missing": rng.binomial(1, 0.15, n),
    "noise_random_id": rng.normal(size=n),  # 刻意放入噪声列检验归因可信度
})
logit = (
    3.5 * credit["debt_to_income"]
    + 0.7 * credit["overdue_days_90d"]
    - 0.25 * credit["credit_history_yrs"]
    + 1.1 * credit["income_missing"]
    - 2.2
)
y = (rng.random(n) < 1 / (1 + np.exp(-logit))).astype(int)
X_tr, X_te, y_tr, y_te = train_test_split(credit, y, test_size=0.25, stratify=y, random_state=42)

model = HistGradientBoostingClassifier(max_depth=4, max_iter=120, random_state=42).fit(X_tr, y_tr)

# 模型无关的置换重要性 (在验证/测试集上打乱单列，观察 PR-AUC 掉分幅度)
perm = permutation_importance(model, X_te, y_te, scoring="average_precision", n_repeats=10, random_state=42)
print("\\n[Permutation Importance (PR-AUC 下降量)]")
for col, mean_drop in sorted(zip(credit.columns, perm.importances_mean), key=lambda x: -x[1]):
    print(f"  {col:22s}: {mean_drop:+.4f}")

# 若环境安装 shap，则直接运行 TreeSHAP 输出单人拒贷解释；否则给出局部遮挡近似演示
sample_x = X_te.iloc[[0]]
prob = model.predict_proba(sample_x)[0, 1]
try:
    import shap
    explainer = shap.TreeExplainer(model)
    sv = explainer.shap_values(sample_x)[0]
    base_val = explainer.expected_value
    print(f"\\n[TreeSHAP 拒贷归因] 客户 #0 违约概率={prob:.1%} (基线 log-odds={float(np.ravel(base_val)[0]):.2f})")
    for col, val, contrib in sorted(zip(credit.columns, sample_x.iloc[0], sv), key=lambda x: -abs(x[2])):
        print(f"  {col:22s} (取值={val:6.2f}) => SHAP 贡献: {contrib:+.3f}")
except ImportError:
    # 局部条件替换基线均值演示单客特征影响方向
    baseline = X_tr.median()
    print(f"\\n[单客边际归因演示] 客户 #0 违约概率={prob:.1%} (安装 pip install shap 可启用精确 TreeSHAP)")
    for col in credit.columns:
        x_cf = sample_x.copy()
        x_cf[col] = baseline[col]
        delta = prob - model.predict_proba(x_cf)[0, 1]
        print(f"  {col:22s} (取值={sample_x[col].iloc[0]:6.2f}) => 偏离中位数导致违约概率变化: {delta:+.1%}")`
            },
            {
              type: 'qa',
              items: [
                {
                  q: '处理 1:100 极度不均衡数据时，应该优先用 SMOTE 过采样，还是用 `class_weight` / 阈值调节？',
                  a: '**现代表格实战共识：优先保持原始分布训练 + 调优概率校准与业务决策阈值，或轻度使用 `scale_pos_weight`，慎用 SMOTE！** 原因在于：（1）SMOTE 在高维特征空间对稀疏类别做线性插值，经常捏造出违背业务逻辑的畸形假样本，且严重扭曲模型输出的真实后验概率（原本 1% 的概率被拉成 30%，破坏期望收益计算）；（2）像 LightGBM 这类基于排序的树模型，只要优化 LogLoss 并以 PR-AUC 早停，本身就已经在学最优排序，最后只需依据成本矩阵调节分类阈值（而非盲目用 0.5）就能达到数学最优！'
                },
                {
                  q: '模型上线半年后没有任何代码改动，为什么 PR-AUC 却从 0.72 悄悄掉到了 0.48？如何监控与区分 Drift？',
                  a: '这就是生产环境的**分布漂移（Distribution Shift）**，主要分两类：（1）**协变量漂移（Data/Covariate Drift，`P(X)` 变了）**——比如新增了下沉市场投放渠道导致用户年龄/收入分布偏移，可通过每日计算核心特征的 **PSI（Population Stability Index）** 及时捕获（`PSI < 0.1` 稳定，`0.1~0.25` 警戒，`> 0.25` 严重漂移需排查或重训）；（2）**概念漂移（Concept Drift，`P(Y|X)` 变了）**——例如黑产摸清了你的风控规则并立刻更换作案手法，同样特征组合的欺诈含义变了！此时必须建立闭环反馈标注管线，执行周期性增量/滑动窗口重训（Walk-Forward Retraining），同时设立影子模式（Shadow Deployment）对比新旧模型真实收益。'
                }
              ]
            }
          ]
        }
      ]
    },

    /* ========================================================================
       Chapter 9: Unsupervised Learning & Representation Learning Evolution
       ======================================================================== */
    {
      id: 'ml-unsupervised-embedding',
      title: '9. 无监督学习与表示学习演进：聚类、PCA 与从 BM25 到稠密 Embedding',
      difficulty: '中级',
      readTime: '30 分钟',
      summary: '掌握无标签数据的聚类（K-Means++/DBSCAN/HDBSCAN）与降维（PCA/t-SNE/UMAP）核心算法，并沿文本表示的五代演进史彻底打通经典 IR（BM25）与现代 Hybrid RAG 检索架构。',
      tags: ['K-Means/DBSCAN', 'PCA/UMAP', 'BM25', 'Word2Vec', 'Hybrid RAG'],
      books: [
        '《The Elements of Statistical Learning》Ch.14 Unsupervised Learning',
        '《Introduction to Information Retrieval》(Manning et al.) Okapi BM25',
        '《Designing Machine Learning Systems》Embeddings & Retrieval Architecture'
      ],
      enterpriseContext: '真实企业 95% 以上的数据都没有人工标注标签（海量用户行为日志、百万篇内部文档与工单）。能否从无标签数据中自动聚类发现用户分群/未知意图、把高维 Embedding 无损压缩、并在 RAG 检索中将经典 BM25 与现代稠密向量融合，直接决定了你能否从传统 ML 顺滑迈入大模型工程深水区。',
      sections: [
        {
          id: 'sec-9-1',
          heading: '一、聚类算法深度剖析：K-Means++、轮廓系数与密度聚类 DBSCAN / HDBSCAN',
          blocks: [
            {
              type: 'text',
              content: '无监督聚类旨在“没有标准答案 `y` 的前提下，让簇内样本尽量相似、簇间样本尽量疏远”。工业界最基础也最常被误用的算法是 **K-Means**。它的优化目标是最小化所有样本到所属簇质心的平方距离之和（簇内惯性 Inertia / WCSS）：\n\n`J = Σ_{k=1..K} Σ_{x ∈ C_k} ‖x - μ_k‖₂²`\n\n**Lloyd 迭代算法**通过两步交替下降求解（本质上是高斯混合模型 GMM 的硬分配 EM 特例）：（1）**分配步**：把每个样本指派给欧氏距离最近的质心；（2）**更新步**：将每个簇的质心重新算为簇内所有点的均值，直至质心不再移动。\n\n然而 K-Means 极度依赖初始质心位置——随机初始化极易陷入糟糕的局部最优。**K-Means++** 用极其聪明的概率思想彻底修复了该缺陷：随机选定第 1 个质心后，后续每个新质心按**与现有最近质心距离平方 `D(x)²` 成正比的概率**抽样选出，强迫初始质心在空间中尽量散开，从理论上保证了 `O(log K)` 的全局最优近似比！'
            },
            {
              type: 'text',
              content: '确定超参数 `K` 时，业界结合两种量化手段：\n- **肘部法则（Elbow Method）**：绘制 `K` 与 Inertia 曲线，寻找边际下降幅度骤然放缓的“手肘拐点”。\n- **轮廓系数（Silhouette Score）**：对每个样本 `i` 计算 `s(i) = (b(i) - a(i)) / max(a(i), b(i)) ∈ [-1, 1]`，其中 `a(i)` 是 `i` 到同簇其他点的平均距离（凝聚度，越小越好），`b(i)` 是 `i` 到最近邻居簇的平均距离（分离度，越大越好）。全体均值越接近 `+1` 聚类质量越高，接近 `0` 表示边界重叠，为负说明分错了簇。\n\n但 K-Means 存在三个无法绕开的**几何硬伤**：（1）必须提前猜 `K`；（2）只能发现凸形球状且方差近似的簇，遇到月牙形、环形或细长条分布彻底崩溃；（3）对离群噪声点极度敏感，且**特征未经 `StandardScaler` 标准化时会被大数值列彻底绑架**。\n\n**密度聚类 DBSCAN**（`eps` 邻域半径、`min_samples` 核心点最小邻居数）完美攻克上述痛点：它把高密度连通区域自动连成任意形状的簇，并将孤立低密度点自动标记为噪声（`-1`），**无需预先指定簇数 `K`**！而它的现代升级版 **HDBSCAN**（分层密度聚类）进一步消除了最难调的全局固定 `eps`，能同时识别“密度悬殊的不同簇”——这使 **UMAP + HDBSCAN** 成为 2026 年大模型用户提问意图自动发现（如 BERTopic）的事实标准流水线！'
            },
            {
              type: 'diagram',
              title: '图 9-1：K-Means (凸球面切分失败) vs DBSCAN (密度连通成功 + 自动滤噪) 几何直觉',
              content: `   原始双月牙分布 + 离群噪声点 (*)         K-Means (K=2): 强行用直线中垂面硬劈!    DBSCAN: 沿高密度区域自然生长!
         ●●●●●                                 ▲▲▲ | ○○○                              ●●●●●
       ●       ●  *                          ▲     |     ○                          ●       ●   (噪声 = -1)
      ●    ○○○  ●                           ▲   ▲▲ | ○    ○                        ●    ○○○  ●
         ○     ○                               ▲   |   ○                              ○     ○
          ○○○○○                                 ▲▲ | ○○○                               ○○○○○
                                            ❌ 把上下两个月牙拦腰斩断！            ✅ 精准分离双月牙并剔除异常点！`
            },
            {
              type: 'table',
              title: '表 9-1：三大主流工业聚类算法对比选型',
              headers: ['算法', '需指定簇数 K', '可识别形状', '抗噪与离群点能力', '可扩展性与典型场景'],
              rows: [
                ['K-Means++', '需要（配合肘部/轮廓系数）', '仅限**凸形球状**', '弱（均值易被离群点拉偏）', '极快 `O(nKd)`，MiniBatchKMeans 轻松千万级；**向量量化 (IVF-PQ) 与用户 RFM 分群**'],
                ['DBSCAN', '**不需要**', '任意非凸复杂形状', '**极强**（自动标为 `-1` 噪声）', '对全局 `eps` 敏感，难以处理密度悬殊簇；**地理围栏聚合、异常交易团伙检测**'],
                ['HDBSCAN', '**不需要**（仅设最小簇大小）', '任意形状 + **变密度簇**', '**极强**（层次稳定性自动滤噪）', '配合 UMAP 降维后用于**海量 LLM 对话意图自动聚类、客服工单主题发现**']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 9-1：K-Means++ 轮廓系数自动选 K 与 DBSCAN 非凸簇对比',
              content: `import numpy as np
from sklearn.cluster import DBSCAN, KMeans
from sklearn.datasets import make_blobs, make_moons
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.preprocessing import StandardScaler

# ---------------------------------------------------------
# Part A: 客户 RFM 球状分群 — 必须先标准化再用轮廓系数自动选最佳 K
# ---------------------------------------------------------
X_rfm, _ = make_blobs(n_samples=600, centers=4, cluster_std=1.1, random_state=42)
# 模拟真实量纲悬殊：把第 1 列（消费金额）放大 1000 倍，检验标准化必要性
X_rfm[:, 1] *= 1000.0
X_rfm_scaled = StandardScaler().fit_transform(X_rfm)

best_k, best_sil = -1, -1.0
for k in range(2, 7):
    km = KMeans(n_clusters=k, init="k-means++", n_init="auto", random_state=42)
    labels = km.fit_predict(X_rfm_scaled)
    sil = silhouette_score(X_rfm_scaled, labels)
    print(f"K={k} | Inertia={km.inertia_:7.1f} | Silhouette={sil:.4f}")
    if sil > best_sil:
        best_k, best_sil = k, sil
print(f"==> 轮廓系数自动锁定最佳分群数: K = {best_k}\\n")

# ---------------------------------------------------------
# Part B: 非凸双月牙数据 + 离群噪声点 — K-Means 惨败 vs DBSCAN 完胜
# ---------------------------------------------------------
X_moon, y_moon = make_moons(n_samples=400, noise=0.06, random_state=42)
X_moon_s = StandardScaler().fit_transform(X_moon)

km_labels = KMeans(n_clusters=2, init="k-means++", n_init="auto", random_state=42).fit_predict(X_moon_s)
db_labels = DBSCAN(eps=0.25, min_samples=6).fit_predict(X_moon_s)

print(f"[双月牙真实一致性 ARI (1.0=满分)] K-Means++ = {adjusted_rand_score(y_moon, km_labels):.4f}")
print(f"[双月牙真实一致性 ARI (1.0=满分)] DBSCAN    = {adjusted_rand_score(y_moon, db_labels):.4f} | 检出噪声点数={(db_labels == -1).sum()}")`
            }
          ]
        },
        {
          id: 'sec-9-2',
          heading: '二、降维与高维流形可视化：PCA（SVD 方差最大化）vs t-SNE 与 UMAP',
          blocks: [
            {
              type: 'text',
              content: '当特征或文本向量飙升到几百上千维（例如 OpenAI `text-embedding-3-large` 高达 3072 维）时，人类直觉会全面失效，并撞上著名的**维度灾难（Curse of Dimensionality）**：在高维超球体里，几乎所有体积都集中在贴近表面的极薄外壳上，任意两点间的欧氏距离趋于相等，导致最近邻搜索失去区分度、存储和计算成本暴涨。\n\n**PCA（主成分分析，Principal Component Analysis）**是最经典、数学最优雅的**线性降维引擎**。它有两个完全等价的几何视角：\n1. **最大方差视角**：寻找一组彼此正交的单位方向向量（主成分），使数据投影到第一主成分上的方差最大（保留最多信息量），第二主成分在与第一正交的前提下保留剩余方差最大，依此类推。\n2. **最小重构误差视角**：寻找一个 `k` 维线性子空间，使得所有样本投影后再还原回原空间时的 L2 平方重构误差 `‖X - X̂‖_F²` 最小。\n\n在工程数值实现上（包括 `sklearn.decomposition.PCA`），通常**不会显式构造协方差矩阵 `Σ = (1/(n-1)) X_cᵀ X_c` 再做特征值分解**（平方操作会造成数值精度损失），而是直接对去中心化矩阵 `X_c = X - μ` 执行**奇异值分解（SVD）**：`X_c = U · diag(S) · Vᵀ`。右奇异向量 `Vᵀ` 的前 `k` 行就是主成分方向，第 `i` 个主成分的方差解释率直接等于 `Sᵢ² / Σ Sⱼ²`！'
            },
            {
              type: 'text',
              content: 'PCA 的局限在于它是纯线性投影——如果数据蜷缩在三维空间里的“瑞士卷（Swiss Roll）”曲面或高维语义流形上，PCA 直接拍扁会把原本相距甚远的两个卷层压叠在一起。此时需要借助**非线性流形降维**进行 2D/3D 可视化或低维聚类：\n\n- **t-SNE（t-Distributed Stochastic Neighbor Embedding）**：在高维空间用高斯核刻画样本间的**局部近邻概率**，在低维 2D 空间改用**重尾 Student-t 分布**（自由度为 1，即柯西分布）避免“拥挤问题（Crowding Problem）”，最小化两个分布的 KL 散度。**⚠️ 致命可视化误区**：t-SNE 只忠实保留极局部的“谁和谁是邻居”，**图上两个簇之间的全局空白距离、以及每个簇的视觉面积大小都没有任何数学意义**！且 t-SNE 没有显式投影函数，**不支持对新样本调用 `.transform()`**。\n- **UMAP（Uniform Manifold Approximation and Projection）**：基于黎曼几何与模糊拓扑单纯复形，通过交叉熵同时拉近局部近邻并推远全局非近邻。相比 t-SNE，UMAP 速度快 10~50 倍、保留了多得多的全局结构、**原生支持对新到达的测试向量执行 `.transform()`**，现已成为分析大模型 Embedding 语义空间的首选工具。'
            },
            {
              type: 'table',
              title: '表 9-2：PCA vs t-SNE vs UMAP 底层特性与生产用途速查',
              headers: ['方法', '变换性质', '保留结构侧重', '新样本 `.transform()`', '随机性 / 速度', '最佳实践场景'],
              rows: [
                ['PCA (SVD)', '**线性正交投影**', '全局最大方差与线性重构', '**原生支持**（矩阵乘 `X_c @ V_k`）', '完全确定性、极快', '**向量压缩降本（1536d→256d）、去噪、消除共线性**'],
                ['t-SNE', '非线性概率分布匹配', '极强局部近邻（**丢弃全局距离**）', '**不支持**（需全量重跑）', '受 `perplexity`/种子影响大，较慢', '中小规模数据（`< 2万`）一次性探索性 2D 散点画图'],
                ['UMAP', '非线性拓扑流形嵌入', '局部极强 + 较好保留全局拓扑', '**原生支持**', '快（百万级向量可用），可控种子', '**RAG 向量库分布可视化、配合 HDBSCAN 做大模型语料主题聚类**']
              ]
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 9-2：纯 NumPy SVD 手写 PCA，并与 sklearn.decomposition.PCA 逐位精度校验',
              content: `import numpy as np
from sklearn.decomposition import PCA

# 模拟 1000 条 128 维稠密 Embedding（真实语义其实由 16 个潜因子主导 + 轻微噪声）
rng = np.random.default_rng(42)
latent = rng.normal(size=(1000, 16))
proj = rng.normal(size=(16, 128))
X_emb = latent @ proj + rng.normal(scale=0.15, size=(1000, 128))

# ---------------------------------------------------------
# 1) 纯 NumPy SVD 手写 PCA (务必先按列减去均值中心化!)
# ---------------------------------------------------------
mean_vec = X_emb.mean(axis=0)
X_centered = X_emb - mean_vec

# full_matrices=False 得到精简经济型 SVD: U(n,d), S(d,), Vt(d,d)
U, S, Vt = np.linalg.svd(X_centered, full_matrices=False)
explained_var_ratio = (S ** 2) / np.sum(S ** 2)
cum_var = np.cumsum(explained_var_ratio)

# 找到保留 >= 95% 总方差所需的最少维度 k
k_95 = int(np.searchsorted(cum_var, 0.95) + 1)
X_pca_manual = X_centered @ Vt[:k_95].T          # 压缩到 k_95 维
X_reconstructed = X_pca_manual @ Vt[:k_95] + mean_vec  # 逆变换重构

# ---------------------------------------------------------
# 2) 与 scikit-learn PCA 严格比对（注意主成分方向可能差一个全局正负号 ±1）
# ---------------------------------------------------------
sk_pca = PCA(n_components=k_95, svd_solver="full").fit(X_emb)
X_pca_sk = sk_pca.transform(X_emb)

# 逐列对齐符号后比较最大误差
max_diff = np.max(np.abs(np.abs(X_pca_manual) - np.abs(X_pca_sk)))
rel_recon_err = np.linalg.norm(X_emb - X_reconstructed) / np.linalg.norm(X_emb)

print(f"原始 128 维向量 -> 仅需 {k_95} 维即可保留 {cum_var[k_95 - 1]:.2%} 方差（存储压缩 {128 / k_95:.1f} 倍！）")
print(f"手写 SVD-PCA 与 sklearn 最大绝对差异: {max_diff:.2e}")
print(f"压缩后逆重构相对 L2 误差: {rel_recon_err:.4f}")`
            }
          ]
        },
        {
          id: 'sec-9-3',
          heading: '三、文本表示的五代演进：从 One-Hot、TF-IDF / BM25 到 Word2Vec 与上下文稠密 Embedding',
          blocks: [
            {
              type: 'text',
              content: '计算机本质上只能做浮点矩阵乘法，看不懂人类文字。过去三十年里，自然语言处理与搜索推荐的核心突破史，就是一部**表示学习（Representation Learning）从高维稀疏符号进化为低维稠密语义向量**的历史：'
            },
            {
              type: 'diagram',
              title: '图 9-2：文本表示学习的五代技术跃迁（从稀疏字面匹配到上下文稠密语义）',
              content: `  第1代 One-Hot      第2代 BoW / TF-IDF       第3代 Okapi BM25         第4代 Word2Vec           第5代 上下文稠密 Embedding
  [0,0,1,0,...,0]     词频 × 逆文档频率         TF饱和 + 文档长归一化     静态稠密词向量 300d        BERT / BGE-M3 / OpenAI (768~3072d)
  ───────────────▶   ──────────────────▶     ──────────────────▶    ──────────────────▶     ──────────────────────────────────
  • 词表多大维多大     • 依然无语义相似性        • 现代全文检索王者         • king-man+woman≈queen  • 自注意力随上下文动态变义!
  • 任意两词正交=0     • 高频词线性无限膨胀      • Elasticsearch 默认内核  • 致命伤：一词多义瘫痪    • 对比学习(InfoNCE)对齐问答语义`
            },
            {
              type: 'text',
              content: '**1. 第 1–2 代（One-Hot 与 TF-IDF）**：One-Hot 给词表里 10 万个词各分配一个独立维度，“汽车”与“轿车”的点积严格为 `0`，完全丧失语义关联。**TF-IDF**（词频 × 逆文档频率）用统计权重压低“的/了/是”等停用词、抬高稀缺关键词，但它存在两大缺陷：一是词频 `TF` 线性无界增长（某网页恶意堆砌 100 次“人工智能”得分就翻 100 倍）；二是没有精细修正长短文档偏差。\n\n**2. 第 3 代（Okapi BM25 — 经典稀疏检索巅峰，至今仍是现代 RAG 不可或缺的一半！）**：\n`BM25(q, d) = Σ_{t ∈ q} IDF(t) · [ f(t, d) · (k₁ + 1) ] / [ f(t, d) + k₁ · (1 - b + b · |d| / avgdl) ]`\n\n请深刻记住公式里两个极其精妙的工程超参数：\n- **词频饱和因子 `k₁`（常取 `1.2 ~ 2.0`）**：当某词出现次数 `f(t, d)` 增大时，分数快速趋向渐近上限 `k₁ + 1` 而不再无限暴涨——出现 1 次到 5 次提升显著，但出现 50 次和 100 次几乎没有额外加分！\n- **文档长度归一化因子 `b`（常取 `0.75`）**：若文档长度 `|d|` 远大于语料库平均长度 `avgdl`，分母变大、得分受到惩罚，避免冗长灌水文档靠篇幅白嫖高分。\n\n**3. 第 4 代（Word2Vec，Mikolov 2013）**：基于分布式假设（“词义由其上下文同伴决定”），通过 **Skip-gram**（由中心词预测周围词，适合低频词）或 **CBOW**（由周围词预测中心词，训练更快），配合 **负采样（Negative Sampling）** 将 10 万类 Softmax 转为 5~10 个二分类逻辑回归，首次把词压缩进 300 维连续语义空间，涌现出著名的线性类比 `v("King") - v("Man") + v("Woman") ≈ v("Queen")`。但其致命硬伤是**静态单向量**：无论句子是“苹果发布了新款芯片”还是“吃了一个脆苹果”，“苹果”的向量一模一样！\n\n**4. 第 5 代（上下文稠密 Embedding：BERT / BGE-M3 / E5 / OpenAI `text-embedding-3`）**：借助 Transformer 双向自注意力机制，同一个词在不同语境下动态生成完全不同的向量；再通过大规模 `(Query, Positive Doc, Hard Negative Docs)` **对比学习（InfoNCE 损失）** 将语义等价的问答对拉近到单位超球面相邻区域（L2 归一化后，余弦相似度严格等价于高效内积点乘！）。'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 9-3：纯 Python/NumPy 从零手写 Okapi BM25 检索引擎，感受词频饱和与长度惩罚',
              content: `import math
from collections import Counter
import numpy as np

class SimpleBM25:
    """生产级 Okapi BM25 核心原理解剖实现（与 Elasticsearch/Lucene 同源）"""
    def __init__(self, corpus_tokens: list[list[str]], k1: float = 1.5, b: float = 0.75):
        self.corpus = corpus_tokens
        self.N = len(corpus_tokens)
        self.k1 = k1
        self.b = b
        self.doc_lens = [len(doc) for doc in corpus_tokens]
        self.avgdl = sum(self.doc_lens) / max(self.N, 1)
        self.tf_list = [Counter(doc) for doc in corpus_tokens]

        # 计算包含词项 t 的文档数 df(t)，采用 Lucene 兼容的非负平滑 IDF
        df = Counter()
        for tf in self.tf_list:
            for term in tf:
                df[term] += 1
        self.idf = {
            term: math.log(1.0 + (self.N - freq + 0.5) / (freq + 0.5))
            for term, freq in df.items()
        }

    def score_doc(self, query_tokens: list[str], doc_idx: int) -> float:
        score = 0.0
        tf_map = self.tf_list[doc_idx]
        dl = self.doc_lens[doc_idx]
        norm = 1.0 - self.b + self.b * (dl / self.avgdl)
        for q in query_tokens:
            f = tf_map.get(q, 0)
            if f == 0:
                continue
            idf = self.idf.get(q, 0.0)
            # 核心公式: TF 饱和 (k1) + 文档长度归一化 (b)
            score += idf * (f * (self.k1 + 1.0)) / (f + self.k1 * norm)
        return score

    def search(self, query_tokens: list[str]) -> list[tuple[int, float]]:
        scores = [(i, self.score_doc(query_tokens, i)) for i in range(self.N)]
        return sorted(scores, key=lambda x: x[1], reverse=True)

# 构造演示文档：验证“堆砌词频饱和”与“短精准文档打败冗长水文”
docs = [
    ["ora-00942", "oracle", "table", "or", "view", "does", "not", "exist", "grant", "select"],
    ["oracle"] * 20 + ["guide", "overview", "history", "company", "news", "cloud", "intro"],  # 堆砌 20 次 oracle
    ["database", "error", "sql", "permission", "check", "ora-00942", "schema"],
    ["python", "lightgbm", "gradient", "boosting", "tabular", "data"],
]

bm25 = SimpleBM25(docs, k1=1.5, b=0.75)
query = ["ora-00942", "oracle"]
print("查询:", query)
for doc_id, s in bm25.search(query):
    print(f"  Doc #{doc_id} | BM25={s:.4f} | 长度={len(docs[doc_id]):2d} | 预览={' '.join(docs[doc_id][:7])}")

# 附：验证 L2 归一化后，稠密向量的余弦相似度 === 点积 (Vector DB 加速核心!)
q_vec = np.array([0.8, 0.4, -0.2])
d_vec = np.array([1.6, 0.9, -0.3])
q_norm = q_vec / np.linalg.norm(q_vec)
d_norm = d_vec / np.linalg.norm(d_vec)
cos_sim = (q_vec @ d_vec) / (np.linalg.norm(q_vec) * np.linalg.norm(d_vec))
print(f"\\n[稠密向量] 余弦相似度={cos_sim:.6f} === 归一化点积={q_norm @ d_norm:.6f}")`
            }
          ]
        },
        {
          id: 'sec-9-4',
          heading: '四、为什么现代 RAG 绝不能抛弃 BM25？Hybrid Search 与 RRF 融合工程架构',
          blocks: [
            {
              type: 'text',
              content: '迈入大模型 RAG（检索增强生成）时代后，无数团队把文档切块直接灌进向量数据库（Milvus / Qdrant / pgvector），上线第一周就被用户吐槽惨了：**“我在文档里清清楚楚写了报错码 `ERR-5042` 和芯片型号 `SN-8841B`，搜原词居然排不到前 10！”**\n\n根本原因在于**稠密 Embedding 的语义平滑副作用与子词切分失真**：通用向量模型在预训练时没见过你们公司内部的专有项目代号、合同编号、SKU 型号或数据库报错码，分词器会把 `ERR-5042` 切碎成 `["ERR", "-", "50", "42"]`，压入语义空间后与 `ERR-5049` 几乎挤在同一个点上，导致精确字面检索惨败！反过来，纯 BM25 面对口语同义改写（用户问“电脑开不了机黑屏咋办”，文档写“主机加电无显示信号排查手册”）时又完全抓瞎。\n\n因此，2025–2026 年所有严肃生产级 RAG 系统的标配架构，无一例外都是 **Hybrid Search（稀疏 BM25 + 稠密 Embedding 双路召回） + RRF 倒数排名融合 + Cross-Encoder 精排**：'
            },
            {
              type: 'diagram',
              title: '图 9-3：现代企业级 RAG 混合检索与 RRF 融合架构（连接经典 ML 与前沿 LLM）',
              content: `                              用户 Query: "ORA-00942 查表报权限不足怎么修？"
                                         ┌──────────────┴──────────────┐
                                         ▼                             ▼
                           [ 稀疏词法路: BM25 倒排索引 ]     [ 稠密语义路: BGE/OpenAI 向量 HNSW ]
                           专攻: ORA-00942 精确字符匹配     专攻: "权限不足" ↔ "GRANT SELECT 授权"
                                  返回 Top-50 排名                 返回 Top-50 排名
                                         └──────────────┬──────────────┘
                                                        ▼
                              [ RRF 倒数排名融合: score(d) = Σ 1 / (k + rank_r(d)), k=60 ]
                                       无量纲冲突、零调参，精准提拔双路共识 Top-20
                                                        ▼
                              [ Stage-2 精排: Cross-Encoder Reranker (如 BGE-Reranker) ]
                                     拼接 [Query, Doc] 全注意力交互打分，截断 Top-5
                                                        ▼
                                            注入 LLM Context 生成精准回答`
            },
            {
              type: 'text',
              content: '为什么融合两路召回结果时，工业界普遍首选 **RRF（Reciprocal Rank Fusion）** 而非直接加权 `0.5 * score_bm25 + 0.5 * score_cosine`？\n\n`RRF(d) = 1 / (k + rank_BM25(d)) + 1 / (k + rank_Dense(d))` （通常 `k = 60`）\n\n原因极其致命且务实：**两路分数的量纲和分布形态根本不可通约！** BM25 得分范围是 `[0, +∞)` 且强依赖查询词个数（2 个词查出来最高 8 分，10 个词可能 45 分）；而稠密向量的余弦相似度高度挤在 `[0.65, 0.90]` 的狭小区间里。一旦做线性加权，不同查询下权重会剧烈失衡。而 RRF **完全抛弃原始绝对分数，只依赖排名位次**——既天生免疫量纲灾难，又能极其优雅地把“在 BM25 和向量路都靠前”的共识文档推到最顶部！'
            },
            {
              type: 'code',
              lang: 'python',
              title: '实战 9-4：完整可运行的 Hybrid Search（BM25 + Dense Cosine + RRF 融合）原型',
              content: `from collections import defaultdict

def rrf_fuse(rankings: list[list[str]], k: int = 60) -> list[tuple[str, float]]:
    """
    Reciprocal Rank Fusion (Cormack et al., SIGIR 2009)
    rankings: 多路检索返回的有序文档 ID 列表，排名从 1 开始计
    """
    fused = defaultdict(float)
    for rank_list in rankings:
        for rank_pos, doc_id in enumerate(rank_list, start=1):
            fused[doc_id] += 1.0 / (k + rank_pos)
    return sorted(fused.items(), key=lambda x: x[1], reverse=True)

# 模拟企业运维知识库查询: "报错 ERR-5042 导致网关超时如何紧急回滚"
# 1) BM25 精确命中含 ERR-5042 的故障单，但把泛泛提及 ERR-5042 的周报也排高了
bm25_top = [
    "doc_weekly_report_err5042",   # Rank 1: 仅在周报提了一嘴报错码
    "doc_runbook_5042_rollback",   # Rank 2: 真正完美的排障+回滚手册！
    "doc_err5042_changelog",       # Rank 3: 历史变更日志
    "doc_gateway_timeout_faq",     # Rank 4: 网关超时说明
]

# 2) Dense Embedding 精准理解“网关超时/回滚”语义，但忽略了 ERR-5042 精确型号
dense_top = [
    "doc_generic_k8s_rollback",    # Rank 1: 通用 K8s 回滚指南（与 5042 无关）
    "doc_runbook_5042_rollback",   # Rank 2: 真正完美的排障+回滚手册！
    "doc_gateway_timeout_faq",     # Rank 3: 网关超时说明
    "doc_nginx_504_tuning",        # Rank 4: Nginx 调优
]

hybrid_ranked = rrf_fuse([bm25_top, dense_top], k=60)
print("=== Hybrid Search + RRF (k=60) 融合最终排名 ===")
for pos, (doc_id, score) in enumerate(hybrid_ranked, start=1):
    print(f"  #{pos} | RRF={score:.5f} | {doc_id}")
# 结果中双路共识的 doc_runbook_5042_rollback 毫无悬念反超单路第一，登顶 #1！`
            },
            {
              type: 'lab-link',
              labId: 'rag-agent-trace',
              title: '打开交互实验室：RAG + MCP Agent 执行链路模拟',
              desc: '在真实 RAG 检索链路中直观观察混合召回、重排与上下文注入的全过程。'
            },
            {
              type: 'qa',
              items: [
                {
                  q: '稠密 Embedding 检索时，余弦相似度（Cosine）、点积（Dot Product）和欧氏距离（L2）该怎么选？',
                  a: '核心数学结论：**当所有向量都经过 L2 单位归一化（`‖v‖₂ = 1`，如 OpenAI 与 BGE 默认输出）后，这三者的排序结果完全严格等价！** 因为 `‖u - v‖₂² = ‖u‖² + ‖v‖² - 2(u·v) = 2 - 2·cos(u, v)`。工程上存储归一化向量后直接使用 **点积（Inner Product）** 即可，省去在线除以模长的开销并极致吃满 AVX-512 / GPU 矩阵乘指令。只有当向量模长本身编码了额外业务语义（如推荐双塔模型中商品热度）时，才需专门使用非归一化点积。'
                },
                {
                  q: 'RRF 公式 `1 / (k + rank)` 里为什么经典默认值是 `k = 60`？调大或调小有什么影响？',
                  a: '`k` 是一个平滑阻尼常数：如果 `k` 太小（如 `k = 1`），第 1 名（`0.50`）与第 2 名（`0.33`）的分数差距过于悬殊，某一路检索偶尔把噪声排到第 1 就会暴力霸榜；而 `k = 60`（经 SIGIR 2009 原论文在大量 TREC 基准实证）能温和压平单路前几名的极端权重差，让“两路同时排在前 5”的稳健共识文档轻松战胜“仅一路排第 1、另一路查无此人”的偶然噪声。'
                },
                {
                  q: '百万级 1536 维 Embedding 存进向量库内存爆炸怎么办？PCA 压缩与 Matryoshka 表示学习有什么关系？',
                  a: '你可以先用本章学到的 **PCA** 离线拟合语料向量，把 1536 维压到 256 维，内存立降 6 倍且召回损失极小；而更前沿的 2024–2026 模型（如 OpenAI `text-embedding-3`、BGE-M3、Nomic）在训练阶段直接引入了**套娃表示学习（Matryoshka Representation Learning, MRL）**——强迫模型把最重要的语义信息按重要性顺序排布在向量最前面的维度里（酷似神经网络版“内置 PCA”），让你无需额外训练 PCA，直接切片取前 256 或 512 维再重新 L2 归一化，就能在几乎不掉点的情况下省下 75% 向量库内存！'
                }
              ]
            }
          ]
        }
      ]
    }
  ],

  /* ==========================================================================
     16 Hands-On Exercises: 6 code + 4 scenario + 3 single + 3 multi
     ========================================================================== */
  exercises: [
    /* ---------------- 6 Code Drills (01..06) ---------------- */
    {
      id: 'ai-ex-p2-01',
      chapterId: 'ml-supervised-gbdt',
      type: 'code',
      difficulty: '中级',
      tags: ['LightGBM', '类别不均衡', '表格建模'],
      source: 'LightGBM 官方文档 + 金融反欺诈实战',
      question: '在反欺诈训练集中共有 **9,900 条正常负样本（`y=0`）** 与 **100 条欺诈正样本（`y=1`）**。请补全下方 `lgb.LGBMClassifier` 的关键参数赋值表达式，使 LightGBM 在梯度计算中将正样本权重精确放大至与负样本总权重平衡（填写 `参数名=数值`）。',
      code: `import lightgbm as lgb

# 训练集分布: 负样本 9900 条 (y=0), 正样本 100 条 (y=1)
model = lgb.LGBMClassifier(
    n_estimators=1500,
    learning_rate=0.03,
    num_leaves=31,
    ___,  # 填写正样本加权参数，使正负总权重 1:1 平衡
    random_state=42
)`,
      codeLang: 'python',
      placeholder: '例如: scale_pos_weight=...',
      acceptedAnswers: [
        'scale_pos_weight=99',
        'scale_pos_weight=99.0',
        'scale_pos_weight=9900/100',
        'is_unbalance=True'
      ],
      solutionCode: `model = lgb.LGBMClassifier(
    n_estimators=1500,
    learning_rate=0.03,
    num_leaves=31,
    scale_pos_weight=99,   # 等于 count(neg) / count(pos) = 9900 / 100
    random_state=42
)`,
      hint: 'LightGBM / XGBoost 均通过 `scale_pos_weight = 负样本数 / 正样本数` 来放大少数正类的一阶与二阶梯度贡献。',
      explanation: '在 LightGBM 与 XGBoost 中，`scale_pos_weight = count(y==0) / count(y==1) = 9900 / 100 = 99` 会直接对正样本的损失梯度乘以 99（注：LightGBM 中 `is_unbalance=True` 也能自动执行同等比例重加权，但二者不可同时开启）。务必牢记：开启加权后预测输出的概率会被整体抬高，若下游需要真实违约/欺诈概率做期望资损计算，务必在验证集上做 Platt Scaling 或 Isotonic 概率校准！'
    },
    {
      id: 'ai-ex-p2-02',
      chapterId: 'ml-eval-feature-eng',
      type: 'code',
      difficulty: '入门',
      tags: ['Data Leakage', 'StandardScaler', '预处理避坑'],
      source: '《Designing Machine Learning Systems》Ch.4',
      question: '下面是一段极具迷惑性的代码审查片段：作者对测试集也调用了 `fit_transform`，导致测试集的均值与方差信息泄漏并破坏了一致缩放基准。请写出第 7 行 `___` 处修复后的正确表达式。',
      code: `from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = ___  # 原错误代码为 scaler.fit_transform(X_test)，请修复！`,
      codeLang: 'python',
      placeholder: '例如: scaler.xxx(...)',
      acceptedAnswers: [
        'scaler.transform(X_test)',
        'scaler.transform(x_test)'
      ],
      solutionCode: `X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)  # 严格复用训练集学到的均值与标准差！`,
      hint: '测试集必须严格复用训练集 `fit` 出来的统计量（均值 `mean_` 和标准差 `scale_`），绝不能重新 `fit`！',
      explanation: '如果对 `X_test` 调用 `fit_transform`，不仅会让测试集分布统计量泄漏，更致命的是训练集和测试集使用了**两套不同的均值和方差坐标系**——假设线上单条推理只有 1 条样本，重新计算标准差直接除以 0 崩毁！正确做法永远是只在 `X_train` 上 `fit_transform`，在 `X_val`/`X_test`/线上推理时严格调用 `scaler.transform(...)`。'
    },
    {
      id: 'ai-ex-p2-03',
      chapterId: 'ml-eval-feature-eng',
      type: 'code',
      difficulty: '中级',
      tags: ['sklearn Pipeline', '交叉验证', '防穿越'],
      source: 'scikit-learn 生产工程范式',
      question: '为彻底杜绝 5 折交叉验证中的特征缩放穿越，请使用代码已导入的 `make_pipeline`，将 `StandardScaler()` 与下方已定义的 `clf` 串联起来，填补 `pipe = ___` 处表达式。',
      code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score

clf = LogisticRegression(max_iter=1000, class_weight="balanced")
pipe = ___  # 串联 StandardScaler() 与 clf，确保每折独立拟合标准化器
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_val_score(pipe, X, y, cv=cv, scoring="average_precision")`,
      codeLang: 'python',
      placeholder: '例如: make_pipeline(...)',
      acceptedAnswers: [
        'make_pipeline(StandardScaler(), clf)',
        'Pipeline([("scaler", StandardScaler()), ("clf", clf)])',
        "Pipeline([('scaler', StandardScaler()), ('clf', clf)])"
      ],
      solutionCode: `pipe = make_pipeline(StandardScaler(), clf)
# cross_val_score 会在每一折内自动对训练折调用 fit_transform，对验证折仅调用 transform！`,
      hint: '`make_pipeline` 接收按顺序排列的变换器与估计器实例，无需手动起步骤名。',
      explanation: '将预处理步骤封装进 `Pipeline` / `make_pipeline` 后，交叉验证引擎在每一折都会严格克隆并隔离流水线：先仅用当前 4 份训练折拟合 `StandardScaler`，再用学到的参数变换剩余 1 份验证折并打分，从工程架构层面根除一切 Preprocessing Leakage，且上线时只需持久化一个 `joblib` Pipeline 对象，天然防止线上线下特征处理逻辑漂移（Training-Serving Skew）。'
    },
    {
      id: 'ai-ex-p2-04',
      chapterId: 'ml-eval-feature-eng',
      type: 'code',
      difficulty: '入门',
      tags: ['F1-Score', 'Precision', 'Recall', '混淆矩阵'],
      source: '《Stanford CS229》Evaluation Metrics',
      question: '某信用卡反欺诈模型在 10,000 笔测试交易上的混淆矩阵如下：`TP = 60`、`FP = 20`、`FN = 60`、`TN = 9860`。请手算该模型在当前阈值下的精确 **F1-Score**（直接输入小数结果，如 `0.6`）。',
      code: `# 混淆矩阵 (共 10,000 笔交易，真实欺诈 120 笔)
TP = 60     # 精准拦住的真实欺诈
FP = 20     # 误拦的正常交易
FN = 60     # 漏放的真实欺诈
TN = 9860   # 正常放行的好交易

# Precision = TP / (TP + FP)
# Recall    = TP / (TP + FN)
# F1        = 2 * Precision * Recall / (Precision + Recall)
f1_value = ___`,
      codeLang: 'python',
      placeholder: '请输入 F1 数值，例如 0.6',
      acceptedAnswers: [
        '0.6',
        '0.60',
        '0.600',
        '3/5',
        '60%',
        '2*0.75*0.5/(0.75+0.5)'
      ],
      solutionCode: `precision = 60 / (60 + 20)   # 0.75
recall = 60 / (60 + 60)      # 0.50
f1_value = 2 * precision * recall / (precision + recall)  # 0.75 / 1.25 = 0.60`,
      hint: '先算出 `Precision = 60/80 = 0.75` 和 `Recall = 60/120 = 0.50`，再代入调和平均公式 `2PR / (P + R)`。',
      explanation: '本题刻意凸显了 Accuracy 与 F1 的巨大反差：该模型 Accuracy 高达 `(60+9860)/10000 = 99.2%`，看似完美；但实际上它放跑了一半的坏人（`Recall = 0.50`），精确率为 `Precision = 0.75`，调和平均 `F1 = 2 × 0.75 × 0.50 / (0.75 + 0.50) = 0.75 / 1.25 = 0.60`。注意调和平均总是更靠近较小值，且公式完全独立于庞大的 `TN = 9860`。'
    },
    {
      id: 'ai-ex-p2-05',
      chapterId: 'ml-eval-feature-eng',
      type: 'code',
      difficulty: '中级',
      tags: ['PR-AUC', 'Average Precision', 'scikit-learn'],
      source: '不均衡风控模型评测实战',
      question: '在 0.5% 极度不均衡欺诈检测中，你已经用 `y_prob = model.predict_proba(X_test)[:, 1]` 拿到了正类预测概率。请调用 `sklearn.metrics` 中计算 **PR-AUC（Average Precision）** 的标准函数补全下方代码（不要使用容易产生幻觉的 `roc_auc_score`）。',
      code: `from sklearn.metrics import average_precision_score, roc_auc_score

y_prob = model.predict_proba(X_test)[:, 1]
# 计算不均衡场景黄金指标 PR-AUC，补全右侧完整调用表达式
pr_auc = ___`,
      codeLang: 'python',
      placeholder: '例如: xxx_score(y_test, y_prob)',
      acceptedAnswers: [
        'average_precision_score(y_test, y_prob)',
        'average_precision_score(y_true=y_test, y_score=y_prob)',
        'average_precision_score'
      ],
      solutionCode: `pr_auc = average_precision_score(y_test, y_prob)
# 注意：必须传入连续预测概率 y_prob（而非 0/1 硬标签 y_pred）！`,
      hint: '该函数已出现在第 1 行 `import` 中，第一个参数为真实标签 `y_test`，第二个参数为正类概率 `y_prob`。',
      explanation: '`average_precision_score(y_test, y_prob)` 按精确率-召回率曲线的阶梯积分严格计算 PR-AUC（比先算 `precision_recall_curve` 再用梯形 `auc()` 更推荐，避免线性插值带来的乐观偏差）。特别注意：传入的必须是连续概率/打分 `y_prob`，若误传 0/1 离散预测结果会导致 PR-AUC 严重失真！'
    },
    {
      id: 'ai-ex-p2-06',
      chapterId: 'ml-unsupervised-embedding',
      type: 'code',
      difficulty: '高级',
      tags: ['BM25', 'Hybrid RAG', '信息检索'],
      source: 'Okapi BM25 经典公式手写实现',
      question: '下面函数计算 Okapi BM25 公式中单个查询词项的**词频饱和与文档长度归一化因子**（即乘以 `IDF(t)` 之后的分式部分）。长度归一化项 `norm = 1 - b + b * (doc_len / avgdl)` 已给出，请补全分母 `___` 处的核心表达式。',
      code: `def bm25_tf_component(tf: int, doc_len: int, avgdl: float, k1: float = 1.5, b: float = 0.75) -> float:
    """
    Okapi BM25 词频饱和项:
        [ tf * (k1 + 1) ] / [ tf + k1 * (1 - b + b * doc_len / avgdl) ]
    """
    norm = 1 - b + b * (doc_len / avgdl)
    return (tf * (k1 + 1)) / (___)`,
      codeLang: 'python',
      placeholder: '例如: tf + ...',
      acceptedAnswers: [
        'tf + k1 * norm',
        'k1 * norm + tf',
        'tf + k1 * (1 - b + b * (doc_len / avgdl))',
        'tf + k1 * (1 - b + b * doc_len / avgdl)'
      ],
      solutionCode: `def bm25_tf_component(tf: int, doc_len: int, avgdl: float, k1: float = 1.5, b: float = 0.75) -> float:
    norm = 1 - b + b * (doc_len / avgdl)
    return (tf * (k1 + 1)) / (tf + k1 * norm)`,
      hint: '分母由当前词频 `tf` 加上经长度归一化因子 `norm` 缩放后的饱和参数 `k1` 组成。',
      explanation: '分母 `tf + k1 * norm` 是 BM25 封神的精髓所在：（1）当 `tf → ∞` 时，分子分母同阶，`tf * (k1 + 1) / (tf + k1 * norm) → k1 + 1`，完美实现**词频收益递减与渐近饱和**；（2）当文档比语料平均更长（`doc_len > avgdl`）时，`norm > 1` 推高分母从而温和惩罚长文档的词频膨胀。'
    },

    /* ---------------- 4 Production Scenario Drills (07..10) ---------------- */
    {
      id: 'ai-ex-p2-07',
      chapterId: 'ml-supervised-gbdt',
      type: 'scenario',
      difficulty: '高级',
      tags: ['LightGBM 调优', '表格数据选型', '过拟合排障'],
      source: '某大型电商交易风控真实架构评审',
      question: '【生产架构排障】某电商支付风控团队拥有 800 万行结构化订单表（240 列混合数值、缺失值与高基数商户 ID），线上要求单次风控打分 P99 < 5ms。团队近期做了两次尝试：（1）把 LightGBM 的 `num_leaves` 调到 `1024`、`max_depth=-1`、`min_child_samples=5`，结果训练集 PR-AUC 飙到 `0.99`，验证集却从 `0.74` 暴跌到 `0.58`；（2）有新人提议把所有 240 列拼成文本直接调 70B 大模型做零样本欺诈判断。请勾选所有**正确的根因诊断与生产级改进决策**：',
      checklist: [
        {
          text: 'LightGBM 默认 Leaf-wise 生长下 `num_leaves=1024` 且不限 `max_depth` 与 `min_child_samples` 导致严重高方差过拟合；应将 `num_leaves` 收紧到 `31~127`、提高 `min_child_samples`（如 `50~200`）并配合小学习率与 Early Stopping',
          isKey: true
        },
        {
          text: '直接用 70B LLM 做 240 列实时支付风控违背延迟（500ms+ vs <5ms）、算力成本与数值阈值归纳偏置约束；正确做法是以 LightGBM/CatBoost 为微秒级决策中枢，仅用轻量 LLM 离线/异步抽取商户投诉等非结构化文本特征再喂给 GBDT',
          isKey: true
        },
        {
          text: '保留 LightGBM 对缺失值和原生类别特征的处理能力，并用 `importance_type="gain"` 结合 SHAP 清理纯噪声冗余列以进一步压缩方差',
          isKey: true
        },
        {
          text: '应当立刻把 `learning_rate` 调大到 `0.5` 并关闭列采样 `colsample_bytree=1.0`，同时把所有缺失值统一填成 `0` 来加速树模型收敛',
          isKey: false
        },
        {
          text: '树模型在结构化数据上已经过时，只要把 240 列强行喂进 12 层深度的全连接 MLP 且不做标准化，就能自动突破 GBDT 的效果天花板',
          isKey: false
        }
      ],
      hint: '思考 LightGBM Leaf-wise 过拟合的核心约束参数，以及 2026 年表格业务中 GBDT 与 LLM 的合理分工边界。',
      explanation: 'LightGBM 按叶生长（Leaf-wise）在放开 `num_leaves=1024` 且 `min_child_samples=5` 时会疯狂切分尾部噪声形成极端高方差；收敛树容量 + 采样正则 + Early Stopping 可立竿见影修复泛化。同时在 <5ms 实时结构化表格风控中，GBDT 仍是不可撼动的决策引擎，LLM 的正确定位是充当非结构化文本（如工单/评论）的语义特征提取器，与 GBDT 形成协同而非替代。'
    },
    {
      id: 'ai-ex-p2-08',
      chapterId: 'ml-eval-feature-eng',
      type: 'scenario',
      difficulty: '专家',
      tags: ['Data Leakage', '风控事故复盘', 'TimeSeriesSplit'],
      source: '《Designing Machine Learning Systems》Ch.4-5 经典线上事故',
      question: '【P0 事故复盘】某金融信贷团队开发了一版“用户 30 天逾期预测模型”，离线 5 折交叉验证 ROC-AUC 高达 **0.994**、F1 高达 **0.95**。信心满满灰度上线一周后，真实逾期捕获率几乎等同于随机瞎猜（线上 AUC 暴跌至 **0.56**）！紧急排查训练脚本发现四处代码细节：（a）宽表 `JOIN` 了最新快照表 `dim_user_profile_latest`（内含 `total_overdue_count`）；（b）特征表里包含字段 `collection_sms_sent_flag`（催收短信发送标记）；（c）先在全量数据上做了 `SMOTE` 过采样再做随机 5 折 `KFold`；（d）验证报告只看了 ROC-AUC。请勾选所有**导致本次惨案的真实元凶与根治方案**：',
      checklist: [
        {
          text: '`collection_sms_sent_flag` 是典型的事后目标穿越（Post-Event Leakage）——用户发生逾期后系统才会发催收短信，放款审批时刻绝对不存在该特征，必须彻底剔除',
          isKey: true
        },
        {
          text: '关联 `dim_user_profile_latest` 导致严重的时间点穿越（把未来的逾期次数拼进了历史申请记录）；必须改造为严格 `AS-OF` 放款申请时刻的 Point-in-Time Join',
          isKey: true
        },
        {
          text: '在交叉验证外部全局执行 `SMOTE` 导致少数类插值孪生样本同时落入训练集与验证集，制造虚假高 F1；且信贷场景必须放弃随机 K-Fold，改用含 30 天标签成熟隔离带（Embargo）的 `TimeSeriesSplit`',
          isKey: true
        },
        {
          text: '事故主因是使用了 GBDT 而不是深度学习，只要把同一份训练集换用 PyTorch Transformer 训练，线上 AUC 就会立刻恢复到 0.99',
          isKey: false
        },
        {
          text: '应当继续保留 `dim_user_profile_latest` 并在上线后强制要求放款系统延迟 30 天再给用户审批，以对齐训练特征',
          isKey: false
        }
      ],
      hint: '离线 0.994 vs 线上 0.56 是 Data Leakage 的典型“心电图”特征，逐条审查四处细节哪些偷看了未来信息。',
      explanation: '这是一场集齐“事后特征穿越 + 时间点快照穿越 + CV 外部全局 SMOTE 穿越 + 随机打乱时序”四大经典的教科书级事故。任何模型（哪怕换上最强的神经网络）喂进穿越特征都会给出 0.99 的虚假高分。根治必须靠严格的 Point-in-Time 特征拼接、事后字段黑名单审计、Pipeline 折内封闭变换以及带 Embargo 隔离带的时序滚动验证。'
    },
    {
      id: 'ai-ex-p2-09',
      chapterId: 'ml-eval-feature-eng',
      type: 'scenario',
      difficulty: '高级',
      tags: ['Model Drift', '概念漂移', 'PSI 监控', '线上运维'],
      source: '《Designing Machine Learning Systems》Ch.8 Monitoring & Continual Learning',
      question: '【生产漂移排障】你的电商反欺诈 LightGBM 上线首月表现优异（线上 PR-AUC 0.78，误杀率仅 0.3%）。但在没有任何代码变更的情况下，上线第 4 个月业务方投诉“盗刷激增且拦截率腰斩”。你排查监控大盘发现：（1）核心特征 `device_risk_score` 与 `ip_velocity_1h` 的 **PSI（群体稳定性指标）已飙升至 `0.42`**（远超 `0.25` 红线）；（2）近两周新出现了从未见过的海外代理池作案手法，原本高风险的旧特征组合在新型欺诈中不再触发。请勾选**正确的工程诊断与应对措施**：',
      checklist: [
        {
          text: '当前同时发生了**协变量漂移（Covariate/Data Drift，PSI=0.42 说明输入分布剧烈偏移）**与**概念漂移（Concept Drift，黑产对抗换手法导致 `P(Y|X)` 条件关系发生演化）**',
          isKey: true
        },
        {
          text: '建立按周/月滚动的时序重训流水线（Walk-Forward Retraining），纳入最新经人工核实/拒付回流的真实标签样本，并针对新代理池特征迭代特征工程',
          isKey: true
        },
        {
          text: '新模型上线前先在生产流量开启**影子模式（Shadow Deployment）**与小流量灰度，并用最新样本重新做概率校准和业务成本最优阈值标定',
          isKey: true
        },
        {
          text: '直接把旧模型过去 4 个月自己输出的预测结果（未核实标签）拿来反复自训练，即可低成本消除概念漂移',
          isKey: false
        },
        {
          text: '因为模型代码和特征列数都没变，PSI 飙升到 0.42 属于正常波动，只需把报警阈值硬调低到 0.05 就能无副作用恢复拦截率',
          isKey: false
        }
      ],
      hint: '风控是典型的对抗性动态环境。思考 PSI 反映哪类漂移、黑产变招属于哪类漂移，以及拿旧模型错误预测自训练会造成什么后果。',
      explanation: 'PSI > 0.25 清晰指示输入分布已发生严重 Covariate Drift，而黑产更换作案手法使旧规律失效属于典型的对抗性 Concept Drift。拿旧模型已经失准的预测结果去自训练只会引发“错误自我强化循环（Feedback Loop Collapse）”；硬调低阈值到 0.05 则会让无辜好用户的误杀率雪崩。正道是：持续回流真实标签 + 迭代对抗特征 + 时序滚动重训 + 影子模式验证后灰度切换。'
    },
    {
      id: 'ai-ex-p2-10',
      chapterId: 'ml-unsupervised-embedding',
      type: 'scenario',
      difficulty: '中级',
      tags: ['Hybrid Search', 'BM25', 'RRF', 'RAG 架构'],
      source: '企业级 RAG 知识库真实上线排障',
      question: '【RAG 检索排障】某云计算厂商用纯 Dense Embedding（`text-embedding-3` + 向量数据库）上线了内部技术文档问答系统。测试自然语言泛化提问（如“如何降低数据库查询延迟”）效果很好，但一线运维一搜具体报错码 `ERR-SSL-9041`、内部组件代号 `Kylin-Proxy-V2` 或精确参数 `--max-wal-size` 时，Top-5 召回率不足 25%！团队试图把 BM25 原始分与 Cosine 分直接相加 `score_bm25 + score_cosine`，结果发现向量路几乎完全不起作用。请勾选**正确的根因与标准工业改造方案**：',
      checklist: [
        {
          text: '纯稠密向量对罕见专有编号、报错码与精确命令行参数存在子词切碎与语义平滑盲区，必须引入 **BM25 稀疏倒排检索** 构成 Hybrid Search 双路召回',
          isKey: true
        },
        {
          text: '直接 `score_bm25 + score_cosine` 失败是因为量纲彻底失衡（BM25 无界常达 `10~40`，而 Cosine 局限在 `0.6~0.9`），应改用无量纲、零调参的 **RRF 倒数排名融合 `Σ 1 / (60 + rank)`**',
          isKey: true
        },
        {
          text: '在 RRF 融合出 Top-20 候选文档后，再接入 **Cross-Encoder Reranker（如 BGE-Reranker）** 做二阶段细粒度交互精排，取 Top-5 注入 LLM 上下文',
          isKey: true
        },
        {
          text: 'BM25 是 1990 年代的过时算法，根治报错码搜不到的方法是把向量维度从 1536 降维到 32 维并用 K-Means 聚类替代倒排索引',
          isKey: false
        }
      ],
      hint: '对照第 9 章第 4 节：稀疏检索与稠密检索各自擅长什么？为什么绝对分数直接相加会翻车？',
      explanation: '经典信息检索的 Okapi BM25 与现代 Dense Embedding 形成了完美的互补关系：前者保障报错码、型号、专有名词 100% 精准字面命中，后者保障口语同义改写与语义泛化。由于两路分数量纲不可通约，工业界用 RRF（`k=60`）基于位次稳健融合，再叠加 Cross-Encoder Reranker 精排，即可同时在精确查询与语义查询上拿下高召回和高精准。'
    },

    /* ---------------- 3 Single Choice Drills (11..13) ---------------- */
    {
      id: 'ai-ex-p2-11',
      chapterId: 'ml-supervised-gbdt',
      type: 'single',
      difficulty: '中级',
      tags: ['Bagging', 'Boosting', 'GBDT 原理'],
      source: '《Stanford CS229》& 《ESL》Ch.10',
      question: '关于集成学习两大流派 **Random Forest（Bagging）** 与 **GBDT/LightGBM（Boosting）** 的误差消减机制与数学原理，下列哪一项表述完全准确？',
      options: [
        'Random Forest 通过串行训练浅树不断拟合残差来大幅降低偏差（Bias）；GBDT 通过并行自助采样深树取平均来降低方差（Variance）',
        'Random Forest 通过行采样（Bootstrap）与节点随机列采样降低深树间的相关性，核心目的是**降低方差（Variance）**；GBDT 通过串行叠加浅树不断拟合损失函数的**负梯度（伪残差）**，核心目的是**降低偏差（Bias）**',
        'GBDT 在任意损失函数（包括分类 LogLoss 与回归 MAE）下，每一棵新树都严格直接拟合原始残差 `y - ŷ`',
        '逻辑回归若将二元交叉熵替换为均方误差 MSE，目标函数依然保持全局严格凸性且在极端误判处梯度更大'
      ],
      answer: 1,
      hint: '区分“并行独立平均降方差”与“串行接力纠错降偏差”，并回忆 GBDT 在非平方损失下的伪残差定义。',
      explanation: '选项 B 完全准确：Random Forest 利用多个低偏差、高方差的深树，通过 Bootstrap + 随机选特征压低树间相关性 `ρ`，将总体方差从 `σ²` 压降至 `ρσ² + (1-ρ)σ²/B`；GBDT 则从浅弱学习器起步，沿函数空间负梯度 `-∂L/∂F` 串行迭代，一步步把偏差打下来。选项 A 把两者完全说反；选项 C 错误（只有 MSE 下负梯度才等于 `y - ŷ`，MAE 下是符号函数 `sign(y - ŷ)`）；选项 D 错误（MSE 复合 Sigmoid 是非凸函数且在饱和区梯度消失）。'
    },
    {
      id: 'ai-ex-p2-12',
      chapterId: 'ml-eval-feature-eng',
      type: 'single',
      difficulty: '中级',
      tags: ['ROC-AUC', 'PR-AUC', '极度不均衡'],
      source: '《Designing Machine Learning Systems》Ch.6',
      question: '在一个**正样本占比仅 0.2%**（100,000 条样本中仅 200 条真实异常）的工业异常检测任务中，模型 A 在测试集上取得了高达 **`0.985` 的 ROC-AUC**，但上线后运维团队抱怨“每天 10 条告警里超过 8 条都是误报（Precision < 20%）”。造成 ROC-AUC 与真实体验剧烈背离的根本数学原因是？',
      options: [
        'ROC-AUC 的计算公式依赖固定分类阈值 `0.5`，因此无法衡量概率排序质量',
        'ROC 曲线横轴为 `FPR = FP / (FP + TN)`；当正常负样本 `TN` 极其庞大时，即便产生大量误报 `FP`，`FPR` 依然被巨额分母稀释得微不足道，掩盖了 Precision 的雪崩，此时必须改用不含 `TN` 的 **PR-AUC**',
        'ROC-AUC 只能用于回归任务，分类任务必须使用均方误差 RMSE',
        '因为样本量高达 100,000 条，导致 ROC-AUC 发生了浮点下溢'
      ],
      answer: 1,
      hint: '写出 `FPR` 与 `Precision` 的分母差异，看看庞大的 `TN` 出现在了哪一个公式里。',
      explanation: '这是不均衡建模面试与生产中最经典的指标陷阱：当 `TN = 99,800` 时，即使模型产生 `FP = 1,000` 条误报，`FPR = 1000 / 99800 ≈ 1.0%`，ROC 曲线依然紧贴左上角呈现 `0.985` 的虚假繁荣；但站在业务告警视角，抓到 `180` 条真异常的同时混入了 `1,000` 条假告警，`Precision = 180 / 1180 = 15.2%`！而 PR-AUC（Precision vs Recall）彻底剔除了 `TN`，能第一时间真实暴露误报灾难。'
    },
    {
      id: 'ai-ex-p2-13',
      chapterId: 'ml-unsupervised-embedding',
      type: 'single',
      difficulty: '中级',
      tags: ['PCA', 't-SNE', 'UMAP', '降维'],
      source: '《ESL》Ch.14 & 高维向量可视化避坑',
      question: '某同学用 **t-SNE** 将 10,000 条 768 维文本向量降维到 2D 散点图后，得出以下四条结论。其中**哪一条在数学和工程上是正确的**？',
      options: [
        '“图上簇 A 与簇 B 的中心距离是簇 A 与簇 C 距离的 3 倍，说明 A 和 B 的语义差异比 A 和 C 大 3 倍”',
        '“图上簇 A 占据的画布面积比簇 B 大 4 倍，说明簇 A 内部文本语义方差比簇 B 大得多”',
        '“明天新来 500 条线上文本向量，我可以直接调用昨天拟合好的 `tsne.transform(X_new)` 把它们投到同一张坐标系里做实时分类特征”',
        '“t-SNE 擅长保留极局部的近邻聚集结构，但其簇间全局距离与簇面积均无严格度量意义且不支持新样本 `.transform()`；若需压缩向量用于线上推理或保留全局线性方差，应选用 **PCA**（或支持 `.transform()` 的 **UMAP**）”'
      ],
      answer: 3,
      hint: '回忆 Distill 经典神文《How to Use t-SNE Effectively》与表 9-2 中 PCA / t-SNE / UMAP 的差异。',
      explanation: 't-SNE 仅通过局部高斯/t 分布概率匹配保护极局部的邻居关系，其自适应带宽（由 `perplexity` 控制）会刻意拉平不同密度簇的视觉大小，且 KL 散度几乎不约束相距较远的两个簇之间的绝对距离，因此 A、B 都是广为流传的误读；同时标准 t-SNE 是非参数映射，没有 `transform` 方法（C 错误）。工程上做在线向量降维压缩首选 PCA（SVD 正交投影）或训练时内置的 Matryoshka 切片，做可扩展流形可视化/聚类首选 UMAP。'
    },

    /* ---------------- 3 Multi Choice Drills (14..16) ---------------- */
    {
      id: 'ai-ex-p2-14',
      chapterId: 'ml-supervised-gbdt',
      type: 'multi',
      difficulty: '高级',
      tags: ['XGBoost', 'LightGBM', '表格数据优势'],
      source: 'XGBoost/LightGBM 论文 + NeurIPS 2022 Tabular Benchmark',
      question: '【多选题】关于 **XGBoost / LightGBM 的核心技术创新**，以及 **2026 年它们仍在结构化表格业务中碾压深度学习与通用 LLM 的原因**，下列哪些陈述是正确的？',
      options: [
        'XGBoost 引入损失函数的**二阶泰勒展开（`g_i` 与 `h_i`）**与显式树复杂度正则 `γT + ½λΣw_j²`，导出了闭式最优叶权 `w_j* = -G_j / (H_j + λ)` 并具备稀疏/缺失值自动寻向能力',
        'LightGBM 采用**直方图分箱（Histogram Binning）+ 直方图做差加速**，将寻优复杂度降至 `O(#bins)`，并支持基于 Fisher 排序的原生类别特征最优切分',
        '表格数据充斥着断崖式非平滑业务阈值与大量无信息噪声特征；决策树的轴对齐切分天然忽略噪声列并精准刻画突变，而神经网络偏向平滑函数且易受噪声列稀释',
        '决策树具备极强的线性趋势外推能力，即便明年商品价格全部突破历史最高价，普通 LightGBM 也能自动线性外推出高于训练集最大值的精准预测'
      ],
      answer: [0, 1, 2],
      hint: '检查第 4 个选项：决策树叶节点输出值的范围上下界被什么锁死了？',
      explanation: 'A、B 精准概括了 XGBoost 与 LightGBM 称霸表格建模的数学与系统加速底座；C 准确对应 Grinsztajn et al. (NeurIPS 2022) 揭示的树模型核心归纳偏置优势。D 是经典陷阱——普通树模型**完全没有外推能力**，其预测值永远不可能超出训练集标签的最小值与最大值，预测单调上升趋势必须先去趋势/预测增长率或改用线性叶模式。'
    },
    {
      id: 'ai-ex-p2-15',
      chapterId: 'ml-eval-feature-eng',
      type: 'multi',
      difficulty: '高级',
      tags: ['L1/L2 正则化', '特征工程', 'SHAP'],
      source: '《Stanford CS229》& 《Interpretable Machine Learning》',
      question: '【多选题】关于**泛化正则化、时序特征构造与 SHAP 可解释性**，以下哪些工程认知是完全正确的？',
      options: [
        'L1 正则化（Lasso）的菱形约束尖角位于坐标轴上，能够产生**精确为 `0` 的稀疏权重**从而自动执行特征选择；L2 正则化（Ridge）平滑收缩权重以抑制多重共线性',
        '在学习曲线诊断中，若训练集误差与验证集误差随着样本量增加早早贴合且**两者都居高不下（高偏差/欠拟合）**，盲目继续花钱标注更多同类训练数据几乎没有效果',
        '在按时间构造用户历史滑动窗口特征（如过去 7 天平均消费额）时，必须严格使用 `.shift(1)` 或 `< current_ts` 排除当前行本身，否则会引入严重特征穿越',
        'SHAP 基于合作博弈论 Shapley 值，满足局部准确性（所有特征贡献与基线之和严格等于单样本模型输出），且 TreeSHAP 能以多项式复杂度精确计算树模型单客归因',
        '当某列存在缺失值（如信贷申请表中的“月收入”）时，为了不损失信息，一律直接用全表（含测试集）均值填充且不加缺失标记是最优做法'
      ],
      answer: [0, 1, 2, 3],
      hint: '前四项分别覆盖了 L1/L2、高偏差诊断、防穿越滑窗与 TreeSHAP 核心性质；审视第 5 项犯了哪两个禁忌。',
      explanation: 'A、B、C、D 全部是资深算法工程师的压箱底原则。E 同时踩了两大红线：（1）用含测试集的全表均值填充构成典型的 Preprocessing Leakage；（2）金融场景中“月收入缺失”是非随机缺失（MNAR），本身往往与高违约风险强相关，直接填均值抹去缺失状态会丢失关键信号（应增加 `add_indicator=True` 缺失指示列或交给树模型原生分支处理）。'
    },
    {
      id: 'ai-ex-p2-16',
      chapterId: 'ml-unsupervised-embedding',
      type: 'multi',
      difficulty: '中级',
      tags: ['聚类', 'Word2Vec', '稠密 Embedding', 'BM25'],
      source: '第 9 章无监督与表示学习综合检验',
      question: '【多选题】关于**聚类算法与文本表示学习的演进规律**，下列哪些判断是正确的？',
      options: [
        'K-Means++ 按与已有最近质心距离平方 `D(x)²` 的概率挑选初始质心，大幅缓解局部最优；使用 K-Means 前务必对量纲差异悬殊的数值特征做标准化',
        'DBSCAN 与 HDBSCAN 无需预先指定簇数 `K`，能够发现任意非凸形状的密度簇并自动将离群点标记为噪声（`-1`）',
        'Word2Vec（Skip-gram/CBOW）首次实现了静态低维语义向量，但致命局限是**无法处理一词多义**（如“苹果手机”与“吃苹果”共享同一个向量）；而基于 Transformer 的上下文 Embedding 能根据语境动态生成不同向量',
        '经过 L2 单位归一化后的稠密 Embedding，其**余弦相似度（Cosine Similarity）在排序上严格等价于高效内积点乘（Dot Product）**',
        '现代 RAG 只要换用了最新的 3072 维大模型 Embedding，就完全可以淘汰 BM25，因为稠密向量对任意罕见报错码与专有 SKU 编号的精确匹配率都是 100%'
      ],
      answer: [0, 1, 2, 3],
      hint: '检查第 5 项是否与企业 RAG 实战中 Hybrid Search 存在的根本理由相矛盾。',
      explanation: 'A、B、C、D 全面准确地串联了聚类与表示学习的核心机制。E 则是现代 RAG 落地最常见的认知盲区——无论 Embedding 维度多高，受限于子词分词与对比学习的语义平滑目标，纯向量检索面对未见过的专有编号、错误码与精确缩写依然存在召回盲区，因此生产级 RAG 始终需要 **BM25 + Dense + RRF** 的混合架构。'
    }
  ]
};
