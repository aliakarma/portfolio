import scholarData from './scholar.json'

/*
  Every sentence that describes the research lives here, and every page reads
  it from here: hero, about, meta descriptions, structured data, footer.
  Change the wording once and the whole site follows. Counts (papers, notes,
  systems) are never typed in; they are computed from the data files.
*/
export const profile = {
  name: "Ali Akarma",
  title: "AI Researcher",
  // Used in page titles and search snippets.
  headline: "Agentic AI, Trustworthy AI & AI V&V Researcher",
  institution: "Islamic University of Madinah",
  location: "Madinah, Saudi Arabia",
  degree: "B.S. Information Technology (2023–2027)",
  email: "aliakarma974@gmail.com",
  academicEmail: "443059463@stu.iu.edu.sa",
  github: "https://github.com/aliakarma",
  scholar: "https://scholar.google.com/citations?user=kQZZJtYAAAAJ&hl=en",
  linkedin: "https://www.linkedin.com/in/aliakarma",
  orcid: "https://orcid.org/0009-0002-6687-9380",
  cv: "/Ali_Akarma_CV.pdf",

  // One sentence for meta descriptions and schema.org "description".
  summary: "AI researcher working on agentic AI, trustworthy AI, AI verification and validation (V&V), and secure AI.",

  // Takes live counts so the numbers can never go stale.
  bio: ({ published, underReview }) =>
    `I build and test agentic AI systems that can be checked, secured, and held to account. My recent work covers machine-readable verification and validation (V&V) specifications, governance controls for multi-agent systems, and attacks on and defenses for the machine learning that autonomous systems depend on. I am a final-year Information Technology student at the Islamic University of Madinah and a research intern at KFUPM, with ${published} peer-reviewed publications and ${underReview} more manuscripts under review.`,

  researchVision: `Agentic AI systems now plan, call tools, and act on real infrastructure with little human review. My research asks what evidence we should require before trusting such a system, and how to keep that trust once it is deployed.

I work on this from three directions. Verification and validation: turning high-level requirements into machine-checkable specifications and linking them to the tests that run, as in VNVSpec. Secure AI: measuring how agentic and federated systems leak data or can be manipulated, and testing defenses against those attacks. Accountable autonomy: building human-authorization gates, tamper-evident audit trails, and constrained policies into the agent's control loop rather than adding them afterwards.`,

  researchVisionLead: "Agentic AI systems now plan, call tools, and act on real infrastructure with little human review. My research asks what evidence we should require before trusting such a system, and how to keep that trust once it is deployed.",

  researchPillars: [
    {
      title: "Verification & Validation",
      text: "Turning high-level requirements into machine-checkable specifications and linking them to the tests that run, as in VNVSpec.",
    },
    {
      title: "Secure AI",
      text: "Measuring how agentic and federated systems leak data or can be manipulated, and testing defenses against those attacks.",
    },
    {
      title: "Accountable Autonomy",
      text: "Building human-authorization gates, tamper-evident audit trails, and constrained policies into the agent's control loop rather than adding them afterwards.",
    },
  ],

  // `label` is the full name; `short` is used where space is tight;
  // `text` is the one-line description on the homepage research-area cards.
  // Each card links to /research/?tag=<tag>; `tag` defaults to `short` and must
  // match a paper tag in data/publications.js.
  researchInterests: [
    {
      label: "Agentic AI & Multi-Agent Systems", short: "Agentic AI",
      text: "Multi-agent pipelines that plan and call tools inside restricted action spaces, with explicit policy checks at every step.",
    },
    {
      label: "Trustworthy & Accountable AI", short: "Trustworthy AI",
      text: "Making autonomous decisions traceable, with tamper-evident audit trails that record who acted, on what evidence, and why.",
    },
    {
      label: "AI Verification & Validation (V&V)", short: "AI V&V",
      text: "Turning high-level requirements into machine-checkable specifications and linking them to the tests that run, as in VNVSpec.",
    },
    {
      label: "Secure AI: Prompt Injection, Privacy & Adversarial Attacks", short: "Secure AI",
      text: "Measuring how agentic and federated systems leak data or can be manipulated, and testing defenses against those attacks.",
    },
    {
      label: "AI Governance & Human Oversight", short: "AI Governance",
      text: "Building human-authorization gates and governance controls into the agent's control loop rather than adding them afterwards.",
    },
    {
      label: "Safe Autonomy & Constrained Decision-Making", short: "Safe Autonomy",
      text: "Constrained multi-agent reinforcement learning that keeps autonomous policies within safety limits, including under distribution shift.",
    },
  ],

  // "Research Statement" on the About page (linked from the homepage).
  // DRAFT built from the existing vision text and papers: edit it into your own words.
  // `papers` are publication ids shown as evidence under each question.
  researchStatement: {
    intro: "Agentic AI systems now plan, call tools, and act on real infrastructure with little human review. My research asks what evidence we should require before trusting such a system, and how to keep that trust once it is deployed. So far I have approached this from three directions: making requirements machine-checkable and traceable to tests, measuring how agentic and federated systems can be attacked, and building human authorization into the agent's control loop rather than adding it afterwards.",
    questions: [
      {
        q: "How do we specify and verify an agent whose behavior depends on tools, memory, and other agents?",
        detail: "Requirements for a single model do not cover prompt security, tool authorization, memory leakage, or multi-agent coordination. I am extending machine-readable V&V specifications with typed controls for each of these, so that an agentic system can be checked against its requirements the way conventional software is checked against unit tests.",
        papers: [101, 105],
      },
      {
        q: "Do safety guarantees survive when the signals they rely on can be corrupted?",
        detail: "Constrained learning and governance layers assume that cost reports, validators, and audit records are honest. My recent work shows how corrupted cost feedback biases constrained multi-agent RL, and bounds the residual risk when human authorization is enforced as a state-transition invariant. I want to make such guarantees hold under adversarial conditions, not only in expectation.",
        papers: [109, 107, 10],
      },
      {
        q: "How do we keep humans able to oversee systems that do more of the work?",
        detail: "Oversight fails quietly when automation removes the practice people need to supervise it. I study allocation and authorization mechanisms that keep human proficiency and authority intact, with tamper-evident records of who approved each action and why.",
        papers: [103, 18],
      },
    ],
    closing: "I am looking for graduate research opportunities where I can pursue these questions, particularly in AI verification and validation, safe multi-agent systems, and secure agentic AI.",
  },

  // "Selected Publications" on the homepage, in display order. `id` is a paper id
  // from data/publications.js; `why` is one line on what the paper contributes.
  selectedPublications: [
    { id: 108, why: "Proves between-client heterogeneity in federated explainers is unidentifiable from single point attributions and introduces FedHetX (AAAI 2027) to separate true signal from noise via meta-analysis." },
    { id: 101, why: "Introduces VNVSpec, an open-source framework that links high-level requirements to the low-level tests that run, producing traceable V&V evidence for AI-enabled systems." },
    { id: 17, why: "Shows that federated-learning updates reveal which vehicle sent them with near-perfect accuracy, and measures the privacy–utility cost of a clip-then-noise defense." },
    { id: 10, why: "Moves mandatory human authorization into a blockchain-enforced state-transition invariant for UAV wildfire monitoring, backed by formal assurances." },
    { id: 14, why: "Maps the EU AI Act's four pillars to computable engineering metrics and governs fairness, privacy, transparency, and accountability in one lifecycle." },
  ],

  // Rotating line under the name in the homepage hero.
  heroLines: [
    "Verifying agentic AI systems.",
    "Securing autonomous AI pipelines.",
    "Building accountable multi-agent systems.",
    "Testing AI against its requirements.",
  ],

  // "Current research" card in the homepage hero.
  currentFocus: {
    title: "Verifiable Agentic AI",
    subtitle: "AI V&V · Governance controls · Secure agents",
    text: "Extending machine-readable V&V specifications to agentic systems, with typed controls for prompt security, tool authorization, memory leakage, human oversight, and multi-agent coordination.",
  },

  // Collaboration call-to-action (homepage banner and contact page).
  collaboration: "Open to research collaborations and graduate opportunities in agentic AI, AI verification and validation, and secure, trustworthy AI.",

  // "Methods & Expertise" cards on the About page.
  expertise: [
    { title: "Agentic AI Systems", desc: "Multi-agent pipelines built with LangChain, LangGraph, and MCP, designed with restricted action spaces and explicit policy checks." },
    { title: "AI Verification & Validation", desc: "Machine-readable requirements, traceability from requirements to tests, and evidence reports for AI-enabled systems." },
    { title: "Secure & Private ML", desc: "Threat modelling, prompt-injection defenses, and privacy attacks and defenses for federated learning." },
    { title: "Governance & Accountability", desc: "Human-authorization gates, permissioned-blockchain audit trails, and fairness and privacy metrics mapped to regulatory requirements." },
  ],

  // Scholar metrics (automated via scripts/update_scholar.js)
  scholarMetrics: {
    citations: scholarData.citations,
    hIndex: scholarData.hIndex,
    i10Index: scholarData.i10Index,
    lastUpdated: scholarData.lastUpdated,
  },

  education: [
    {
      degree: "B.S. Information Technology",
      institution: "Islamic University of Madinah",
      location: "Saudi Arabia",
      period: "2023 – 2027",
      details: [
        "Merit-based fully funded scholarship (Competitive selection)",
        "Current Cumulative GPA: 4.31 / 5.00",
        "Undergraduate researcher in agentic AI, AI verification and validation, and secure AI",
      ],
      thesisInterest: "Verification and governance of multi-agent AI systems under adversarial conditions.",
      current: true,
    },
  ],

  experience: [
    {
      role: "Research Intern",
      institution: "AI V&V Lab, King Fahd University of Petroleum and Minerals (KFUPM)",
      period: "Jun 2026 – Present",
      bullets: [
        "Developing and evaluating HiVA, a value-aware hierarchical multi-agent RL system for wildfire suppression using Cell2Fire, with robustness testing across 16 distribution-shift conditions, including California↔Saudi transfer, rotated wind, ignition, and asset-layout changes.",
        "Contributing to the agentic extension of VNVspec, a machine-readable AI V&V framework, by developing typed governance controls for prompt security, tool authorization, memory leakage, human oversight, and multi-agent coordination.",
      ],
    },
    {
      role: "Undergraduate AI Researcher",
      institution: "Islamic University of Madinah",
      period: "Jan 2025 – Present",
      bullets: [
        "Designed agentic AI systems with explicit safety constraints, restricted action spaces, and policy-aligned decision rules.",
        "Conducted failure-mode and misuse analyses for autonomous systems, focusing on adversarial inputs, unintended behaviors, and oversight gaps.",
        "Explored LLM-based components within agentic pipelines: prompt design, orchestration, and robustness considerations.",
        "Investigated governance mechanisms for preventing unsafe behaviors triggered by untrusted or adversarial data sources.",
        "Analyzed system trustworthiness in scenarios analogous to log analysis, automated triage, and decision support pipelines.",
      ],
    },
    {
      role: "Summer Intern",
      institution: "Xgrid.co",
      location: "Lahore, Punjab, Pakistan (Hybrid)",
      period: "Jun 2026 – Jul 2026",
      bullets: [
        "Developed a governance-aware autonomous Canary Deployment Simulator in Python for staged, cross-region software rollouts, integrating deployment orchestration, health analysis, rollback, and operational safety controls.",
        "Implemented automated failure detection and rollback workflows, including configuration-drift validation, forced/manual rollback, failure injection, and recovery handling for degraded deployments.",
        "Designed thread-safe deployment coordination with synchronized cluster state, asynchronous abort handling, idempotent rollback protection, and concurrency-safe audit logging.",
        "Built a governance and approval layer capable of blocking unsafe deployment transitions, enforcing risk-based policies, and requiring simulated human approval at critical rollout stages.",
        "Implemented operational resilience features including point-in-time cluster snapshots, region quarantine, staged recovery planning, deterministic event replay, causal audit tracing, and observability metrics.",
        "Developed automated testing and CI/CD quality controls covering unit, integration, stress, formatting, linting, coverage, and release validation workflows.",
        "Applied systematic code review and stress testing to identify and resolve concurrency, rollback consistency, and event-lineage issues in the deployment system.",
      ],
    },
    {
      role: "Research Intern",
      institution: "IEEE EMBS E-JUST SBC",
      period: "May 2026 – Jul 2026",
      bullets: [
        "Engineered biomedical image processing pipelines for automated feature extraction, noise reduction, and enhancement in diagnostic imaging datasets.",
        "Implemented deep learning architectures for image segmentation and classification, optimizing preprocessing workflows to improve model reliability.",
      ],
    },
  ],

  awards: [
    {
      title: "Certificate of Appreciation (Research Excellence)",
      issuer: "ICETAS 2026",
      year: 2026,
      description: "Recognized for high-quality research contribution and presentation on Agentic AI Governance.",
    },
    {
      title: "Certificate of Appreciation (Presented Research)",
      issuer: "ICBDT 2025",
      year: 2025,
      description: "Recognized for presented research contributions at the International Conference on Business and Digital Technology (Bahrain).",
    },
    {
      title: "Mindware: Critical Thinking",
      issuer: "University of Michigan (Coursera)",
      year: 2024,
      description: "Advanced certification in cognitive biases, statistical reasoning, and scientific methodology.",
    },
    {
      title: "Computational Thinking",
      issuer: "University of Michigan (Coursera)",
      year: 2024,
      description: "Formal training in algorithmic problem-solving and abstraction techniques.",
    },
    {
      title: "Merit-Based Fully Funded Bachelor's Scholarship",
      issuer: "Islamic University of Madinah",
      year: 2023,
      description: "Awarded for exceptional academic performance and potential in computer science and information technology.",
    },
  ],

  funding: [
    {
      funder: "King Salman Center for Disability Research (KSCDR)",
      grantId: "KSRG-2026-321",
      year: "2026",
      description: "Funded disability-inclusive assistive and federated agentic AI research producing ADAPT (Journal of Disability Research) and FedAgent-Chain (MDPI Smart Cities).",
      publicationIds: [12, 11],
    },
  ],

  skills: [
    { group: "AI & ML", items: ["PyTorch", "Hugging Face Transformers", "scikit-learn", "NumPy", "SHAP / XAI"] },
    { group: "Agentic AI & LLMs", items: ["LangChain", "LangGraph", "Model Context Protocol (MCP)", "Prompt-Injection Defense", "Adversarial Robustness"] },
    { group: "Reinforcement Learning", items: ["MAPPO", "CTDE", "C-Dec-POMDP", "Lagrangian Constrained RL", "PPO"] },
    { group: "Trustworthy AI & V&V", items: ["AI V&V (VNVSpec)", "Safety Evaluation", "Human Oversight", "Federated Learning Privacy", "Blockchain Auditability"] },
    { group: "Research Engineering", items: ["Python", "Git", "Linux", "Docker", "pytest", "LaTeX", "Zenodo"] },
  ],

  languages: [
    { name: "Urdu", level: "Native" },
    { name: "English", level: "Professional proficiency" },
    { name: "Arabic", level: "Professional proficiency" },
  ],

  volunteer: [
    {
      role: "Volunteer",
      institution: "Masjid Al Nabawi, Madinah",
      period: "2024 & 2025",
      bullets: [
        "Supported public-service operations in a large, high-traffic institutional environment.",
        "Assisted visitors and contributed to orderly, inclusive, and reliable service delivery.",
      ],
    },
  ],
}
