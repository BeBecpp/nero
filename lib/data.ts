export type ProjectCategory =
  | 'AI Products'
  | 'Security'
  | 'Robotics & Hardware'
  | 'Education'
  | 'Creative & Systems';

export type Project = {
  slug: string;
  title: string;
  label: string;
  description: string;
  category: ProjectCategory;
  stack: string[];
  repo: string;
  demo?: string;
  featured?: boolean;
  visual: 'orbit' | 'vision' | 'sensor' | 'map' | 'shield' | 'terminal' | 'signal' | 'grid';
};

export const projects: Project[] = [
  {
    slug: 'dolly',
    title: 'Dolly',
    label: 'Flagship production project',
    description:
      'A local-first production system that coordinates two cameras, voice commands, recording state, session integrity, OBS workflows, and post-production handoff.',
    category: 'AI Products',
    stack: ['React', 'TypeScript', 'XState', 'FastAPI', 'WebSocket', 'OBS'],
    repo: 'https://github.com/BeBecpp/Dolly_adx26',
    featured: true,
    visual: 'orbit',
  },
  {
    slug: 'huruink',
    title: 'HuruInk',
    label: 'Computer-vision drawing studio',
    description:
      'A privacy-friendly browser experience where real-time hand gestures become drawing, erasing, pause, and undo controls.',
    category: 'AI Products',
    stack: ['React', 'TypeScript', 'MediaPipe', 'Canvas', 'Vite'],
    repo: 'https://github.com/BeBecpp/HuruInk',
    demo: 'https://bebecpp.github.io/HuruInk/',
    featured: true,
    visual: 'vision',
  },
  {
    slug: 'aura-guide',
    title: 'Aura Guide',
    label: 'Assistive wearable prototype',
    description:
      'A four-direction obstacle-detection wearable with Bluetooth communication and Mongolian voice warnings for visually impaired users.',
    category: 'Robotics & Hardware',
    stack: ['ESP32', 'Arduino', 'Bluetooth', 'Kivy', 'Sensors'],
    repo: 'https://github.com/BeBecpp/Aura_Guide',
    featured: true,
    visual: 'sensor',
  },
  {
    slug: 'skillproof-ai',
    title: 'SkillProof AI',
    label: 'Developer evidence engine',
    description:
      'Analyzes public GitHub projects and turns repository evidence into a builder score, skill map, findings, and exportable reports.',
    category: 'AI Products',
    stack: ['FastAPI', 'Python', 'SQLite', 'GitHub API', 'Pydantic'],
    repo: 'https://github.com/BeBecpp/SkillProof_AI',
    visual: 'grid',
  },
  {
    slug: 'taliinatlas',
    title: 'TaliinAtlas',
    label: 'Visual learning-map platform',
    description:
      'Turns confusing topics into structured visual knowledge maps with dependencies, node lessons, unlock states, and progress.',
    category: 'Education',
    stack: ['Next.js', 'TypeScript', 'React Flow', 'Tailwind CSS'],
    repo: 'https://github.com/BeBecpp/TaliinAtlas',
    demo: 'https://taliin-atlas-3n568151m-nero404.vercel.app/',
    visual: 'map',
  },
  {
    slug: 'breachpilot',
    title: 'BreachPilot',
    label: 'Splunk incident-response workflow',
    description:
      'An MCP-oriented incident commander concept for investigating suspicious activity and producing analyst-ready incident briefs.',
    category: 'Security',
    stack: ['Splunk', 'MCP', 'AI Agents', 'Incident Response'],
    repo: 'https://github.com/BeBecpp/BreachPilot',
    demo: 'https://breach-pilot.vercel.app/',
    visual: 'shield',
  },
  {
    slug: 'tutall',
    title: 'TUTall',
    label: 'Guided STEM learning system',
    description:
      'A structured learning product with guided lessons, quizzes, progress, and separate frontend and backend services.',
    category: 'Education',
    stack: ['React', 'FastAPI', 'TypeScript', 'Python'],
    repo: 'https://github.com/BeBecpp/TUTall_frontend',
    demo: 'https://tutall.vercel.app/',
    visual: 'map',
  },
  {
    slug: 'helioguard-ai',
    title: 'HelioGuard AI',
    label: 'Space-risk intelligence dashboard',
    description:
      'A data-driven dashboard concept for interpreting asteroid and space-weather risk through accessible visual intelligence.',
    category: 'AI Products',
    stack: ['NASA Data', 'AI', 'Dashboard', 'Risk Intelligence'],
    repo: 'https://github.com/BeBecpp/helioguard-ai',
    visual: 'signal',
  },
  {
    slug: 'bluewatch-lite',
    title: 'BlueWatch Lite',
    label: 'Defensive monitoring prototype',
    description:
      'A lightweight SIEM-style security monitoring experiment focused on logs, detection ideas, alerting, and analyst visibility.',
    category: 'Security',
    stack: ['Security Monitoring', 'Logs', 'Detection', 'Dashboard'],
    repo: 'https://github.com/BeBecpp/Blue_Watch_lite',
    visual: 'shield',
  },
  {
    slug: 'case404',
    title: 'Case404',
    label: 'Investigation workflow experiment',
    description:
      'A security-oriented case workspace exploring structured evidence, investigation flow, and clear technical reporting.',
    category: 'Security',
    stack: ['Cybersecurity', 'Investigation', 'Web App'],
    repo: 'https://github.com/BeBecpp/Case404',
    visual: 'terminal',
  },
  {
    slug: 'zeroday-ctf-platform',
    title: 'ZeroDay CTF Platform',
    label: 'Challenge platform prototype',
    description:
      'A CTF platform experiment built around challenge discovery, scoring, and legal hands-on cybersecurity practice.',
    category: 'Security',
    stack: ['CTF', 'Web Security', 'Platform', 'Challenges'],
    repo: 'https://github.com/BeBecpp/ZeroDay_CtfPlatform',
    visual: 'terminal',
  },
  {
    slug: 'crypto-tool',
    title: 'Crypto Tool',
    label: 'Cryptography utility',
    description:
      'A practical collection of cryptography helpers for learning, CTF practice, and repeatable encoding or decoding workflows.',
    category: 'Security',
    stack: ['Cryptography', 'Python', 'CTF Utilities'],
    repo: 'https://github.com/BeBecpp/Crypto-tool',
    visual: 'terminal',
  },
  {
    slug: 'store-ai-assistant',
    title: 'Store AI Assistant',
    label: 'Retail assistant concept',
    description:
      'An AI assistant prototype designed to make product information, customer questions, and store workflows easier to navigate.',
    category: 'AI Products',
    stack: ['AI Assistant', 'Web UI', 'Product Search'],
    repo: 'https://github.com/BeBecpp/Store_AI_Assistant',
    visual: 'grid',
  },
  {
    slug: 'moodmeal',
    title: 'MoodMeal AI',
    label: 'Personalized food suggestion concept',
    description:
      'A lightweight recommendation experiment that connects mood, preference, and meal discovery in a simple user flow.',
    category: 'AI Products',
    stack: ['Recommendations', 'AI', 'Web App'],
    repo: 'https://github.com/BeBecpp/MoodMeal',
    visual: 'grid',
  },
  {
    slug: 'algoforge-ai',
    title: 'AlgoForge AI',
    label: 'Algorithm-learning assistant',
    description:
      'A learning-tool direction for explaining algorithmic thinking, practice structure, and problem-solving feedback.',
    category: 'Education',
    stack: ['Algorithms', 'AI', 'Education', 'Web App'],
    repo: 'https://github.com/BeBecpp/AlgoForge_Ai',
    visual: 'map',
  },
  {
    slug: 'cnn-image-classification',
    title: 'CNN Image Classification',
    label: 'Machine-learning experiment',
    description:
      'A computer-vision learning project focused on image classification, model training, and practical ML experimentation.',
    category: 'AI Products',
    stack: ['Python', 'CNN', 'Machine Learning', 'Computer Vision'],
    repo: 'https://github.com/BeBecpp/CNN-Image-Classification',
    visual: 'vision',
  },
  {
    slug: 'clapconnect',
    title: 'ClapConnect',
    label: 'Interaction product prototype',
    description:
      'A compact product experiment focused on direct interaction, simple collaboration flow, and clear interface states.',
    category: 'Creative & Systems',
    stack: ['Product Design', 'Web App', 'Interaction'],
    repo: 'https://github.com/BeBecpp/ClapConnect',
    visual: 'signal',
  },
  {
    slug: 'aligna',
    title: 'Aligna',
    label: 'Focused product prototype',
    description:
      'A small product build exploring structured workflows, clean interaction, and a focused user experience.',
    category: 'Creative & Systems',
    stack: ['Product Prototype', 'Web UI', 'Workflow'],
    repo: 'https://github.com/BeBecpp/Aligna',
    visual: 'grid',
  },
  {
    slug: 'void-runner',
    title: 'VOID RUNNER',
    label: 'Game and software experiment',
    description:
      'A larger game-oriented build used to explore systems, interaction, assets, iteration, and complete project packaging.',
    category: 'Creative & Systems',
    stack: ['Game Development', 'Software Design', 'Interaction'],
    repo: 'https://github.com/BeBecpp/VOID-RUNNER',
    visual: 'signal',
  },
  {
    slug: 'pixelie',
    title: 'Pixelie',
    label: 'Visual product experiment',
    description:
      'A compact creative coding project centered on visual identity, interface experimentation, and lightweight interaction.',
    category: 'Creative & Systems',
    stack: ['Creative Coding', 'UI', 'Web'],
    repo: 'https://github.com/BeBecpp/Pixelie',
    visual: 'grid',
  },
  {
    slug: 'dimos-windows',
    title: 'DimOS Windows',
    label: 'Desktop systems experiment',
    description:
      'A Windows-oriented software experiment exploring desktop workflows, utilities, and system-like interface design.',
    category: 'Creative & Systems',
    stack: ['Windows', 'Desktop', 'Systems'],
    repo: 'https://github.com/BeBecpp/DimOs_Windows',
    visual: 'terminal',
  },
  {
    slug: 'mongolian-matrix-windows',
    title: 'Mongolian Matrix Windows',
    label: 'Localized desktop visual',
    description:
      'A small Windows visual experiment combining localization, terminal aesthetics, and playful software presentation.',
    category: 'Creative & Systems',
    stack: ['Windows', 'Localization', 'Visual Effect'],
    repo: 'https://github.com/BeBecpp/mongolian-matrix-windows',
    visual: 'terminal',
  },
  {
    slug: 'midnight-tea-garden',
    title: 'Midnight Tea Garden',
    label: 'Atmospheric interface experiment',
    description:
      'A visually polished web experience used to explore mood, typography, motion, and intentional interface composition.',
    category: 'Creative & Systems',
    stack: ['Web Design', 'Motion', 'Creative UI'],
    repo: 'https://github.com/BeBecpp/midnight_tea_garden',
    visual: 'signal',
  },
  {
    slug: 'magnetic-coherent-states',
    title: 'Magnetic Coherent States',
    label: 'Scientific Python exploration',
    description:
      'A numerical and visualization-oriented Python project exploring magnetic coherent-state concepts through code.',
    category: 'Education',
    stack: ['Python', 'Scientific Computing', 'Visualization'],
    repo: 'https://github.com/BeBecpp/magnetic-coherent-states-python',
    visual: 'orbit',
  },
  {
    slug: 'notfound404-web',
    title: 'NOtFound_404 Web',
    label: 'Team identity and project hub',
    description:
      'The public web home for the junior CTF team I lead, bringing together team identity, projects, and defensive-security direction.',
    category: 'Security',
    stack: ['Team Platform', 'CTF', 'Web', 'Leadership'],
    repo: 'https://github.com/BeBecpp/NOtFound_404-Web',
    demo: 'https://notfound404.asuu.app/',
    visual: 'shield',
  },
];

export const featuredProjects = projects.filter((project) => project.featured).slice(0, 3);

export const achievements = [
  {
    value: 'Youngest',
    title: "Mongolia's youngest founder",
    detail: 'A founder milestone reached while still in high school, supported by a growing archive of shipped technical projects.',
    type: 'Founder milestone',
  },
  {
    value: '2nd',
    title: 'HZ U18 Cybersecurity Competition Mongolia',
    detail: 'Second-place result in an under-18 cybersecurity competition in Mongolia.',
    type: 'Award',
  },
  {
    value: '#34',
    title: 'National AI Engineering ranking',
    detail: 'Placed 34th nationwide in AI Engineering.',
    type: 'National ranking',
  },
  {
    value: 'Top 150',
    title: 'AITU International CTF',
    detail: 'International team placement in a competitive CTF field.',
    type: 'International result',
  },
  {
    value: 'Multiple',
    title: 'C++ algorithm medals and certificates',
    detail: 'Earned competitive-programming medals and certificates at provincial and national levels.',
    type: 'Competitive programming',
  },
  {
    value: '2026',
    title: 'AdventureX Creator Seat',
    detail: 'Accepted as a Creator Seat participant and represented a Mongolia-based student-builder identity internationally.',
    type: 'International participation',
  },
  {
    value: 'Lead',
    title: 'NOtFound_404 junior CTF team',
    detail: 'Leads a junior CTF team focused on legal practice, defensive security, projects, and international growth.',
    type: 'Leadership',
  },
  {
    value: 'Invite',
    title: 'Project Cipher / Shipd',
    detail: 'Invited into a cybersecurity challenge-authoring opportunity and received an interview invitation.',
    type: 'Industry opportunity',
  },
  {
    value: 'Impact',
    title: '“Эрхэм Нандин” volunteer project',
    detail: 'Participated in Barloworld Mongolia’s community volunteer initiative.',
    type: 'Community',
  },
];

export const skillGroups = [
  {
    title: 'AI & backend systems',
    items: ['Python', 'FastAPI', 'Flask', 'Pydantic', 'REST APIs', 'SQLite', 'PostgreSQL', 'Structured AI workflows'],
  },
  {
    title: 'Product engineering',
    items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Vite', 'Responsive UI', 'Canvas interaction', 'Motion systems'],
  },
  {
    title: 'Security & investigation',
    items: ['CTF', 'OSINT', 'Cryptography', 'Splunk workflows', 'MCP concepts', 'Log analysis', 'Defensive security', 'Technical reporting'],
  },
  {
    title: 'Robotics & computer vision',
    items: ['MediaPipe', 'OpenCV concepts', 'ESP32', 'Arduino', 'Bluetooth', 'Ultrasonic sensors', 'OBS integration', 'WebSocket systems'],
  },
  {
    title: 'Programming foundations',
    items: ['C++', 'Python', 'Java', 'JavaScript', 'TypeScript', 'PHP', 'Algorithms', 'Data structures'],
  },
  {
    title: 'Leadership & communication',
    items: ['B2 English', 'Technical presentations', 'Team leadership', 'Project documentation', 'Demo storytelling', 'Self-directed learning'],
  },
];

export const socialLinks = [
  { name: 'GitHub', handle: 'BeBecpp', url: 'https://github.com/BeBecpp' },
  { name: 'LinkedIn', handle: 'Bayarbayasgalan Enkhtulga', url: 'https://www.linkedin.com/in/bayarbayasgalan-enkhtulga-2219a13b9/' },
  { name: 'X', handle: '@nero_4040', url: 'https://x.com/nero_4040' },
  { name: 'Instagram', handle: '@nero_the_dev', url: 'https://www.instagram.com/nero_the_dev/' },
  { name: 'Facebook', handle: 'BeBe the Dev', url: 'https://www.facebook.com/BeBetheDev/' },
  { name: 'Team', handle: 'NOtFound_404', url: 'https://notfound404.asuu.app/' },
  { name: 'Email', handle: 'bayarbayasgalanbb@gmail.com', url: 'mailto:bayarbayasgalanbb@gmail.com' },
  { name: 'Phone', handle: '+976 8619 5522', url: 'tel:+97686195522' },
];
