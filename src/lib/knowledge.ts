// Knowledge layer: graph + multi-level explanations + search.

export type Level = "child" | "student" | "expert" | "research";

export type KNode = {
  id: string;
  label: { en: string; zh: string };
  domain: "physics" | "biology" | "cognition" | "society" | "economy" | "information";
  explain: Record<Level, { en: string; zh: string }>;
  links: string[]; // outbound
};

export const KNOWLEDGE: KNode[] = [
  {
    id: "entropy",
    label: { en: "Entropy", zh: "熵" },
    domain: "physics",
    explain: {
      child: { en: "Things get messy on their own.", zh: "东西会自己变乱。" },
      student: { en: "A measure of disorder; isolated systems trend toward higher entropy.", zh: "无序的度量；孤立系统趋向更高的熵。" },
      expert: { en: "S = k·ln Ω; second law constrains achievable transformations.", zh: "S = k·ln Ω；第二定律约束可达的变换。" },
      research: { en: "Information-theoretic equivalence ties Shannon to Boltzmann; relevant to bound thermodynamic compute limits.", zh: "信息论等价将香农熵与玻尔兹曼熵联系起来，约束热力学计算的极限。" },
    },
    links: ["information", "thermo", "computation"],
  },
  {
    id: "thermo",
    label: { en: "Thermodynamics", zh: "热力学" },
    domain: "physics",
    explain: {
      child: { en: "Heat moves from hot to cold.", zh: "热量从热处流向冷处。" },
      student: { en: "Conservation of energy plus directional entropy gives the laws of thermodynamics.", zh: "能量守恒加上熵的方向性给出热力学定律。" },
      expert: { en: "Free energy bounds available work; Gibbs vs Helmholtz selection by constraints.", zh: "自由能限定可做功；Gibbs 与 Helmholtz 的选择由约束决定。" },
      research: { en: "Non-equilibrium thermodynamics governs life, computation, and dissipative ecosystems.", zh: "非平衡热力学支配生命、计算与耗散生态。" },
    },
    links: ["entropy", "energy", "biology"],
  },
  {
    id: "energy",
    label: { en: "Energy", zh: "能源" },
    domain: "economy",
    explain: {
      child: { en: "What makes things go.", zh: "让事情运转起来的东西。" },
      student: { en: "Civilizations scale with the energy they can usefully harness.", zh: "文明的尺度取决于其能有效利用的能源。" },
      expert: { en: "Kardashev scaling, EROI, and grid topology determine practical capacity.", zh: "卡尔达肖夫尺度、能源回报率与电网拓扑共同决定实际容量。" },
      research: { en: "Coupling between energy density and information bandwidth shapes civilizational ceilings.", zh: "能量密度与信息带宽的耦合塑造了文明的天花板。" },
    },
    links: ["thermo", "civilization", "computation"],
  },
  {
    id: "computation",
    label: { en: "Computation", zh: "计算" },
    domain: "information",
    explain: {
      child: { en: "Following step-by-step rules.", zh: "按步骤遵守规则。" },
      student: { en: "A Turing machine plus memory; modern compute is just very fast specialization.", zh: "图灵机加内存；现代计算只是非常快的特化。" },
      expert: { en: "Complexity classes describe achievable computations under bounded resources.", zh: "复杂性类描述在有限资源下可达的计算。" },
      research: { en: "Landauer's bound, reversible computing, and quantum advantage define long-run compute frontiers.", zh: "Landauer 极限、可逆计算与量子优势共同定义了长期计算前沿。" },
    },
    links: ["entropy", "information", "cognition"],
  },
  {
    id: "cognition",
    label: { en: "Cognition", zh: "认知" },
    domain: "cognition",
    explain: {
      child: { en: "Thinking and remembering.", zh: "思考与记忆。" },
      student: { en: "Perception, memory, reasoning, and meta-reasoning operate as one system.", zh: "感知、记忆、推理与元推理作为一个系统协同运作。" },
      expert: { en: "Dual-process theory: fast pattern (S1) and slow analytic (S2) trade off under load.", zh: "双过程理论：快速直觉 (S1) 与慢速分析 (S2) 在负载下彼此权衡。" },
      research: { en: "Predictive-coding accounts unify perception, action, and inference under variational free energy.", zh: "预测编码理论以变分自由能统一感知、行动与推断。" },
    },
    links: ["bias", "computation", "society"],
  },
  {
    id: "bias",
    label: { en: "Cognitive bias", zh: "认知偏差" },
    domain: "cognition",
    explain: {
      child: { en: "When the brain takes shortcuts that fool us.", zh: "大脑走捷径骗了我们的时候。" },
      student: { en: "Systematic deviations from normative reasoning; predictable, not random.", zh: "对规范推理的系统性偏离；可预测，而非随机。" },
      expert: { en: "Anchoring, availability, framing, and survivorship are reproducible across populations.", zh: "锚定、易得性、框架与幸存者偏差在不同人群中均可重复。" },
      research: { en: "Bias is rational under bounded resources; debiasing must beat the baseline of computational cost.", zh: "在资源受限下偏差是理性的；去偏需要击败其计算代价基线。" },
    },
    links: ["cognition", "society", "ethics"],
  },
  {
    id: "ethics",
    label: { en: "Ethics", zh: "伦理" },
    domain: "society",
    explain: {
      child: { en: "What is right and wrong.", zh: "什么是对，什么是错。" },
      student: { en: "Frameworks differ on whether outcomes, rules, virtues, or contracts ground morality.", zh: "不同框架在以结果、规则、美德还是契约为道德根基上存在分歧。" },
      expert: { en: "Six dominant lenses: utilitarian, deontological, virtue, contractarian, care, longtermist.", zh: "六大主导视角：功利主义、义务论、美德伦理、契约论、关怀伦理、长期主义。" },
      research: { en: "Ethics under deep uncertainty requires meta-frameworks that weigh framework-disagreement explicitly.", zh: "深度不确定下的伦理需要明确权衡框架间分歧的元框架。" },
    },
    links: ["society", "decisions", "civilization"],
  },
  {
    id: "society",
    label: { en: "Society", zh: "社会" },
    domain: "society",
    explain: {
      child: { en: "How people live together.", zh: "人们如何共同生活。" },
      student: { en: "An emergent system of norms, institutions, and material flows.", zh: "由规范、制度与物质流动涌现而成的系统。" },
      expert: { en: "Coupled feedback loops between trust, inequality, and stability; tipping points are common.", zh: "信任、不平等与稳定性之间的耦合反馈，临界点普遍存在。" },
      research: { en: "Macro-history is path-dependent; small institutional choices compound over centuries.", zh: "宏观历史具有路径依赖性，制度选择在世纪尺度上不断复合。" },
    },
    links: ["civilization", "ethics", "economy"],
  },
  {
    id: "civilization",
    label: { en: "Civilization", zh: "文明" },
    domain: "society",
    explain: {
      child: { en: "Many societies stitched together over time.", zh: "许多社会在时间中拼接在一起。" },
      student: { en: "A civilization is a self-reproducing pattern of agents, norms, and infrastructure.", zh: "文明是智能体、规范与基础设施的自我复制模式。" },
      expert: { en: "Energy + information + coordination define its carrying capacity.", zh: "能源 + 信息 + 协调能力定义其承载力。" },
      research: { en: "Civilizational risk is dominated by tail correlations across energy, biotech, AI, and nuclear domains.", zh: "文明风险主要由能源、生物技术、AI 与核领域之间的尾部相关性主导。" },
    },
    links: ["society", "energy", "computation"],
  },
  {
    id: "decisions",
    label: { en: "Decisions", zh: "决策" },
    domain: "cognition",
    explain: {
      child: { en: "Choosing what to do.", zh: "选择该做什么。" },
      student: { en: "A decision is an irreversible commitment of resources under uncertainty.", zh: "决策是在不确定下对资源不可逆的投入。" },
      expert: { en: "Value of information, expected utility, and regret minimization frame normative choice.", zh: "信息价值、期望效用与后悔最小化共同构成规范化的选择框架。" },
      research: { en: "Robust decision-making weighs adversarial scenarios, not just expected value.", zh: "稳健决策同时考量对抗情境，而不仅仅是期望值。" },
    },
    links: ["cognition", "ethics", "civilization"],
  },
  {
    id: "information",
    label: { en: "Information", zh: "信息" },
    domain: "information",
    explain: {
      child: { en: "Knowing one thing instead of another.", zh: "知道是这件事，而不是另一件事。" },
      student: { en: "Information is reduced uncertainty; bits measure how much the world narrowed.", zh: "信息是不确定性的降低；比特量化世界被收窄的程度。" },
      expert: { en: "Mutual information links observables; channel capacity bounds communication.", zh: "互信息连接可观测量；信道容量限定了通信极限。" },
      research: { en: "Civilization throughput is the rate of useful information per unit energy.", zh: "文明吞吐量 ＝ 单位能量上有用信息的速率。" },
    },
    links: ["computation", "entropy", "knowledge"],
  },
  {
    id: "knowledge",
    label: { en: "Knowledge", zh: "知识" },
    domain: "cognition",
    explain: {
      child: { en: "What we have learned.", zh: "我们已经学到的东西。" },
      student: { en: "Justified true belief plus the structure that lets us extend it.", zh: "被证成的真信念，以及让我们扩展它的结构。" },
      expert: { en: "Knowledge graphs encode entities, relations, and confidences for retrieval and inference.", zh: "知识图谱编码实体、关系与置信度以支持检索与推断。" },
      research: { en: "Scalable epistemics: turning private knowledge into public, verifiable infrastructure.", zh: "可扩展的认识论：将私有知识转化为公共、可验证的基础设施。" },
    },
    links: ["information", "cognition", "ethics"],
  },
];

export function findNode(id: string): KNode | undefined {
  return KNOWLEDGE.find((n) => n.id === id);
}

export function searchNodes(q: string, lang: "en" | "zh"): KNode[] {
  const t = q.trim().toLowerCase();
  if (!t) return KNOWLEDGE;
  return KNOWLEDGE.filter((n) => {
    const lbl = n.label[lang].toLowerCase();
    return lbl.includes(t) || n.id.includes(t) || n.domain.includes(t);
  });
}

export function inboundLinks(id: string): KNode[] {
  return KNOWLEDGE.filter((n) => n.links.includes(id));
}
