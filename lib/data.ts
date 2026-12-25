export const personalInfo = {
  name: 'Krishnadev M',
  email: 'kdisop2003@gmail.com',
  phone: '+91 7356432693',
  address: 'Kannur , Kerala ,India',
  shortBio: 'Generative AI Engineer building RAG systems and LLM services for fintech.',
  bio: 'I’m a Generative AI Engineer at UST, where I build RAG systems, LLM integrations and serverless AI services on AWS. I started as a Data Science Intern at Fellowship.ai and graduated in Computer Science from College of Engineering Vadakara in 2025. I work mainly with Python, TypeScript, Next.js, FastAPI and PostgreSQL.',
  profilePicture: '/images/profile.png',
  social: {
    github: 'https://github.com/Krishnadev-cmd',
    linkedin: 'https://www.linkedin.com/in/krishnadev2263/',
  },
  location: 'Kannur , Kerala ,India',
  recentSkills: [
    'NextJS',
    'NLP',
    'Deep Learning',
    'LLM',
  ],
  achievementsLink: '/achievements',
  resumeLink: 'https://docs.google.com/document/d/1nIF-y-g5kuufMEKLO1SQj9bSb4zMuZoJWXJy0zHYY8k/edit?usp=sharing',
};

// Same groups as the resume, Generative AI first.
export const skillGroups = [
  { name: 'Generative AI', items: ['LLMs', 'RAG', 'Prompt Engineering', 'LangChain', 'LangGraph', 'MCP', 'Guardrails', 'Telemetry'] },
  { name: 'Programming Languages', items: ['Python', 'TypeScript', 'JavaScript', 'C', 'C++'] },
  { name: 'Databases', items: ['MySQL', 'MongoDB', 'PostgreSQL', 'Supabase'] },
  { name: 'Machine Learning', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'Computer Vision', 'NLP', 'Data Analysis', 'Pandas', 'NumPy', 'PySpark'] },
  { name: 'Full-Stack & Web', items: ['Next.js', 'React.js', 'Node.js', 'FastAPI', 'Tailwind CSS', 'HTML'] },
  { name: 'DevOps & Tools', items: ['Git', 'GitHub', 'Docker', 'AWS'] },
]

export type Project = {
  id: number
  title: string
  kind: string
  description: string
  technologies: string[]
  image: string
  /** Muted screen recording in public/videos. Without one the card shows `image`. */
  video?: string
  poster?: string
  /** Flat colour behind the preview window. */
  tone: string
  liveUrl?: string
  githubUrl?: string
}

export const projects: Project[] = [
  {
    id: 1,
    title: 'Scheme-Saathi',
    kind: 'Conversational AI',
    tone: '#1f4636',
    video: '/videos/scheme-saathi.mp4',
    poster: '/videos/scheme-saathi.jpg',
    description: 'A multilingual conversational AI platform that helps citizens discover suitable Indian government schemes, check eligibility, understand required documents, and access official application links.',
    technologies: ['TypeScript', 'Next.js', 'LLM', 'Telegram Bot', "Pipeline"],
    image: '/images/Gemini_Generated_Image_eeegfneeegfneeeg.png', // Update with your project image path
    liveUrl: 'https://scheme-saathi-xi.vercel.app/',
    githubUrl: 'https://github.com/Krishnadev-cmd/scheme-saathi',
  },
  {
    id: 2,
    title: 'MarketOps',
    kind: 'Publishing platform',
    tone: '#4a3a26',
    video: '/videos/marketops.mp4',
    poster: '/videos/marketops.jpg',
    description: ' compliance-driven platform for publishing marketing content across LinkedIn and web, enforcing dual-authorization approvals, version locking, pre-publish checks, and immutable audit logs.',
    technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'LLM'],
    image: '/images/MarketOps.png', // Update with your project image path
    liveUrl: 'https://marketing-ops-frontend.vercel.app/',
    githubUrl: 'https://github.com/Krishnadev-cmd/MarketingOps',
  },
  {
    id: 3,
    title: 'ClaimBot',
    kind: 'AI agent for GitHub issues',
    tone: '#1c3a4d',
    video: '/videos/claimbot.mp4',
    poster: '/videos/claimbot.jpg',
    description: 'A bidding marketplace for GitHub issues. Contributors claim an issue with a deadline, the best offer wins on trust, speed and current load, and an AI agent checks in on progress and reopens issues that go quiet.',
    technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'LLM', 'GitHub Webhooks'],
    image: '/videos/claimbot.jpg',
    liveUrl: 'https://claim-sentry.vercel.app/',
    githubUrl: 'https://github.com/Krishnadev-cmd/ClaimBot',
  },
  {
    id: 4,
    title: 'House Energy prediction (AWS)',
    kind: 'Machine learning pipeline',
    tone: '#4a2a3a',
    description: 'An end-to-end machine learning pipeline for predicting household energy consumption using AWS services and Next.js web interface.',
    technologies: ['AWS', 'PySpark', 'SageMaker', 'NextJS', 'Machine Learning', 'DataScience'],
    image: '/images/Gemini_Generated_Image_ohq17dohq17dohq1.png',
    githubUrl: 'https://github.com/Krishnadev-cmd/House-Energy',
  },
];

export const otherProjects = [
  {
    id: 1,
    title: 'Astro-talk',
    description: 'A web application for discussing and exploring astronomical topics, featuring a community-driven Q&A platform and real-time chat functionality.',
    technologies: ['Next.js', 'Firebase', 'TypeScript', 'WebRTC', 'Socket.io', 'MongoDB', 'Tailwind CSS'],
    githubUrl: 'https://github.com/Krishnadev-cmd/Astro-talk',
    liveUrl: 'https://astro-talk-three.vercel.app/',
  },
  {
    id: 2,
    title: 'Appointment Booking System',
    description: 'A modern web application built with Next.js that allows users to book appointments with service providers and manage their calendars through Google Calendar integration.',
    technologies: ['Next.js', 'PostgreSQL', 'Database Management', 'Google Calendar API', 'SupaBase'],
    githubUrl: 'https://github.com/Krishnadev-cmd/Calender',
    liveUrl: 'https://calender-peach.vercel.app/dashboard',
  },
  {
    id: 3,
    title: 'The Football Player Detector',
    description: 'A computer vision application designed to detect football players in video footage using the YOLOv10 object detection model. This tool utilizes the OpenCV library for video processing and annotation.',
    technologies: ['Tensorflow', 'OpenCV', 'YOLOv10', 'Computer Vision', 'Python'],
    githubUrl: 'https://github.com/Krishnadev-cmd/Football_Player_Detector',
  },
];

export type Job = {
  company: string
  title: string
  date: string
  description: string[]
  /** Drawn on a dark tile, so use a white or light version. */
  logo?: string
  link?: string
}

export const experience: Job[] = [
  {
    company: 'Fellowship.ai',
    title: 'Data Science Intern',
    date: 'Oct 2024 – Dec 2024',
    description: [
      'Built a causal inference solution for a warehouse, identifying cause-and-effect links between inventory products.',
      'Built the machine learning logic for the project, reducing wait time by 20%.',
      'Collaborated with a globally distributed team through Agile Scrum ceremonies and regular meetings.',
    ],
    link: 'https://drive.google.com/file/d/1xQUV55womg2LMQSV_e-OiZs6VQwEabF5/view?usp=sharing',
  },
  {
    company: 'UST',
    logo: '/logos/ust.svg',
    title: 'Generative AI Engineer',
    date: 'Dec 2025 – Present',
    description: [
      'Integrated LLMs into fintech applications through AI gateways, giving secure, centralized model access.',
      'Developed and deployed a RAG system over enterprise documents, making retrieval 18% faster for financial clients.',
      'Improved response rate and latency by 20%, working in Agile sprints with cross-functional teams.',
      'Built serverless GenAI services on AWS Lambda for scalable, cost-efficient LLM workflows.',
    ],
    // link: 'https://drive.google.com/file/d/1xQUV55womg2LMQSV_e-OiZs6VQwEabF5/view?usp=sharing',
  },
];

export const hero = {
  titleLight: 'Generative AI Engineer',
  titleBold: 'Full Stack & ML',
  tagline: personalInfo.shortBio,
}

export const impact = [
  { value: '20%', label: 'Better response rate and latency', company: 'UST' },
  { value: '18%', label: 'Faster document retrieval', company: 'UST' },
  { value: '10K+', label: 'Inventory items analysed', company: 'Fellowship.ai' },
  { value: '7+', label: 'Projects shipped', company: 'Personal & freelance' },
]

export const education = [
  {
    abbreviation: 'CEV',
    level: 'Bachelor of Engineering',
    title: 'Computer Science',
    university: 'College of Engineering Vadakara',
    start: '2021',
    end: '2025',
  },
]

// Keycaps of the 3D keyboard in the Tech Stack section, in keyboard order:
// 4 rows of 5 keys (physical keys 1-5, Q-T, A-G, Z-B press them too), one theme per row.
// `icon` is a devicon path; leave it out to print `short` on the keycap instead.
export const techStack = [
  // Generative AI
  { name: 'LLMs', short: 'LLM', color: '#f4b860', desc: 'Integrated into fintech applications through AI gateways.' },
  { name: 'RAG', short: 'RAG', color: '#f4b860', desc: 'Retrieval over enterprise documents, live with financial clients.' },
  { name: 'LangChain', short: 'Chain', color: '#7fd1b9', desc: 'Prompts, retrievers and tools wired into LLM applications.' },
  { name: 'LangGraph', short: 'Graph', color: '#7fd1b9', desc: 'Stateful, multi-step agent workflows.' },
  { name: 'MCP', short: 'MCP', color: '#f4b860', desc: 'Model Context Protocol: connecting models to tools and data.' },
  // Python and machine learning
  { name: 'Python', icon: 'python/python-original.svg', color: '#3b82f6', desc: 'My go-to for AI services, ML pipelines and data work.' },
  { name: 'C++', icon: 'cplusplus/cplusplus-original.svg', color: '#659ad2', desc: 'Compiled, strongly typed programming.' },
  { name: 'PyTorch', icon: 'pytorch/pytorch-original.svg', color: '#ee4c2c', desc: 'Building and training deep learning models.' },
  { name: 'TensorFlow', icon: 'tensorflow/tensorflow-original.svg', color: '#ff6f00', desc: 'Training and serving deep learning models.' },
  { name: 'scikit-learn', icon: 'scikitlearn/scikitlearn-original.svg', color: '#f7931e', desc: 'Classic machine learning and data analysis.' },
  // Full-stack and web
  { name: 'TypeScript', icon: 'typescript/typescript-original.svg', color: '#3178c6', desc: 'Typed JavaScript for every serious frontend and Node project.' },
  { name: 'JavaScript', icon: 'javascript/javascript-original.svg', color: '#f0db4f', desc: 'The language of the web, from small scripts to full apps.' },
  { name: 'React', icon: 'react/react-original.svg', color: '#61dafb', desc: 'Component-driven UIs with hooks, state and smooth interactions.' },
  { name: 'Next.js', icon: 'nextjs/nextjs-original.svg', color: '#f0f0f0', invert: true, desc: 'Full-stack React: routing, server rendering and API routes. This site runs on it.' },
  { name: 'FastAPI', icon: 'fastapi/fastapi-original.svg', color: '#009688', desc: 'Fast, typed Python APIs behind AI features.' },
  // Databases, DevOps and cloud
  { name: 'PostgreSQL', icon: 'postgresql/postgresql-original.svg', color: '#336791', desc: 'Relational data, joins and solid queries.' },
  { name: 'MongoDB', icon: 'mongodb/mongodb-original.svg', color: '#47a248', desc: 'Document storage for fast-moving, flexible schemas.' },
  { name: 'Docker', icon: 'docker/docker-original.svg', color: '#2496ed', desc: 'Containers that run the same on my laptop and in production.' },
  { name: 'Git / GitHub', icon: 'git/git-original.svg', color: '#f05032', desc: 'Branches, reviews and clean history.' },
  { name: 'AWS', short: 'AWS', color: '#ff9900', desc: 'Serverless GenAI services on AWS Lambda.' },
]

export const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'Tech Stack', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Education', href: '#education' },
  { name: 'Contact', href: '#contact' },
];
