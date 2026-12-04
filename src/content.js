// All site copy lives here so it can be edited without touching layout code.

export const contact = {
  email: 'quantum.forge.hmsb@gmail.com', // TODO: replace with the Event Horizon inbox
  phone: '+91 86609 63056',
  phoneHref: 'tel:+918660963056',
  calendly: 'https://calendly.com/d/d3f4-5n8-bnd',
};

export const nav = [
  { href: '#services', label: 'Services' },
  { href: '#products', label: 'Products' },
  { href: '#cloud', label: 'Cloud & Security' },
  { href: '#process', label: 'Process' },
];

export const manifesto =
  'An event horizon is the boundary where nothing escapes. We build software the same way — once an idea crosses into our orbit, it is pulled all the way through to production. Fast, secure, and engineered to hold under pressure.';

export const services = [
  {
    no: '01',
    title: 'Rapid Product Development',
    body: 'From napkin sketch to a production MVP in weeks. Tight sprints, weekly demos and a working build in your hands from the very first cycle.',
    tags: ['MVPs', 'Prototypes', 'Weekly demos'],
  },
  {
    no: '02',
    title: 'Custom Software on Demand',
    body: 'Web platforms, internal tools, mobile apps and APIs designed around how your business actually operates — not the other way round.',
    tags: ['Web', 'Mobile', 'APIs'],
  },
  {
    no: '03',
    title: 'AI & Intelligent Automation',
    body: 'Voice agents, document intelligence, copilots and workflow automation that take repetitive work off your team’s plate.',
    tags: ['LLMs', 'Voice AI', 'Automation'],
  },
  {
    no: '04',
    title: 'Secure Engineering',
    body: 'Security is designed in, not bolted on. Threat modelling, least-privilege access, encrypted data and automated scanning in every pipeline.',
    tags: ['DevSecOps', 'OWASP', 'Audits'],
  },
  {
    no: '05',
    title: 'Cloud Architecture on Azure & AWS',
    body: 'Scalable, observable infrastructure as code. We design, deploy and operate on Microsoft Azure and Amazon Web Services.',
    tags: ['Azure', 'AWS', 'IaC'],
  },
  {
    no: '06',
    title: 'Integrations & ERP',
    body: 'Connect what you already run. Tally, payment gateways, CRMs, WhatsApp, telephony — stitched into one reliable flow of data.',
    tags: ['Tally', 'CRM', 'Payments'],
  },
];

export const products = [
  {
    id: 'caldwell',
    name: 'Caldwell24',
    kind: 'AI Receptionist',
    headline: 'Every call answered. Every hour of the day.',
    body: 'Caldwell24 is an AI receptionist that picks up instantly, speaks naturally, books appointments, answers questions about your business and hands off to a human when it matters — around the clock.',
    features: [
      'Natural, human-like voice conversations',
      'Appointment booking & calendar sync',
      'Multilingual call handling',
      'Call summaries, transcripts & CRM logging',
      'Smart escalation to your team',
    ],
  },
  {
    id: 'vitaran',
    name: 'VITARAN',
    kind: 'Distribution Management',
    headline: 'Industry-grade command for distributors.',
    body: 'Vitaran gives distributors complete control over their field force and books — track sales representatives, capture orders on the move, and keep Tally in sync both ways without manual entry.',
    features: [
      'Sales representative tracking & beat plans',
      'On-field order capture & collections',
      'Two-way Tally sync — in and out',
      'Inventory, outlets & scheme management',
      'Real-time sales analytics dashboards',
    ],
  },
];

export const cloudPillars = [
  { title: 'Zero-trust by default', body: 'Identity-first access, MFA, least privilege and network isolation across every environment.' },
  { title: 'Encrypted end to end', body: 'Data encrypted in transit and at rest, with managed keys and secrets kept out of code.' },
  { title: 'Infrastructure as code', body: 'Reproducible environments with Terraform and Bicep — reviewable, versioned, auditable.' },
  { title: 'Automated delivery', body: 'CI/CD with tests, dependency and container scanning on every change before it ships.' },
  { title: 'Observability', body: 'Logs, metrics, traces and alerts wired in from day one so issues surface before users notice.' },
  { title: 'Built to scale', body: 'Autoscaling, managed databases and multi-region options when your traffic demands it.' },
];

export const process = [
  { no: 'I', title: 'Gravity', sub: 'Discover', body: 'We map your goals, users and constraints, then define the smallest valuable thing to ship first.' },
  { no: 'II', title: 'Trajectory', sub: 'Design', body: 'Architecture, security model and interface design — agreed up front, so the build runs straight.' },
  { no: 'III', title: 'Acceleration', sub: 'Build', body: 'Short sprints, weekly demos and continuous deployment. You see real progress every week.' },
  { no: 'IV', title: 'Orbit', sub: 'Launch & scale', body: 'Hardened release on Azure or AWS, monitoring in place, and a team that stays on to evolve it.' },
];

export const stack = [
  'React', 'Next.js', 'Node.js', 'Python', '.NET', 'Flutter', 'PostgreSQL', 'Azure', 'AWS',
  'Docker', 'Kubernetes', 'Terraform', 'OpenAI', 'Tally', 'Redis', 'GitHub Actions',
];
