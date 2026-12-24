export const personalInfo = {
  name: 'Krishnadev M',
  email: 'kdisop2003@gmail.com',
  phone: '+91 7356432693',
  address: 'Kannur , Kerala ,India',
  shortBio: 'Experienced in developing and deploying full-functional, robust and scalable web applications from base to production.',
  bio: 'I’m Krishnadev M, a developer who began my journey in tech as a Intern at Fellowship.ai and later as a Generative AI Engineer at UST Global. I Graduated from College Of Engineering Vadakara as an Computer Science Engineering Graduate in 2025 . I have Expertise in  Java , SpringBoot , Python , NextJS , React.JS , PostgrSQL , MongoDB and many more. I am Passionate about building Scalable , Reliable and Available Solutions',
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
  resumeLink: 'https://docs.google.com/document/d/1LYsoj5SDBFeZrx8ZkE2ilYm4A6BkBV60/edit?usp=sharing&ouid=106453264344342090622&rtpof=true&sd=true'
};

export const skills = {
  core: [
    { name: 'Python', level: 95 },
    { name: 'JavaScript', level: 90 },
    { name: 'TypeScript', level: 95 },
    { name: 'React.js', level: 90 },
    { name: 'Next.js', level: 80 },
    { name: 'Mongo DB', level: 70 },
    { name: 'My Sql (Queries)', level: 75 },
    { name: 'PostgreSQL (Queries)', level: 75 },
    { name: 'Redis (Queries)', level: 75 },
    { name: 'Machine Learning', level: 75 },
    { name: 'Tensorflow', level: 80 },
    { name: 'Docker', level: 90 },
  ],
  other: [
    { name: 'Git/Github', level: 85 },
    { name: 'Tailwind CSS', level: 70 },
    { name: 'Cloud Functions', level: 70 },
    { name: 'Data Structures & Algorithms', level: 80 },
    { name: 'Socket.io', level: 70 },
  ],
};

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
    title: 'MarketOps',
    kind: 'Publishing platform',
    tone: '#5c3a12',
    video: '/videos/marketops.mp4',
    poster: '/videos/marketops.jpg',
    description: ' compliance-driven platform for publishing marketing content across LinkedIn and web, enforcing dual-authorization approvals, version locking, pre-publish checks, and immutable audit logs.',
    technologies: ['TypeScript', 'Next.js', 'LLM', 'File Management', 'Socket.io', 'WebRTC'],
    image: '/images/MarketOps.png', // Update with your project image path
    liveUrl: 'https://marketing-ops-frontend.vercel.app/',
    githubUrl: 'https://github.com/Krishnadev-cmd/MarketingOps',
  },
  {
    id: 2,
    title: 'Casual Competitor',
    kind: 'Causal analysis app',
    tone: '#1c3a4d',
    description: 'A Streamlit web application for discovering causal relationships in your data using Microsoft\'s DoWhy library. This tool helps you identify and quantify causal effects between variables in your datasets through correlation-based graph discovery and rigorous causal inference.',
    technologies: ['Causica', 'DoWhy', 'Correlation Analysis', 'Streamlit', 'Data Analysis', 'Machine Learning'],
    image: '/images/casual-competitor.png', // Update with your project image path
    liveUrl: 'https://casual-competitor-susbk7aqfls5uxswyrp2qz.streamlit.app/',
    githubUrl: 'https://github.com/Krishnadev-cmd/Casual-Competitor',
  },
  {
    id: 3,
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
    company: 'Fellowship.AI',
    title: 'Data Science Fellow',
    date: 'Oct 2024 - Dec 2024',
    description: [
      'Orchestrated data collection and analysis for over 10,000 inventory items across multiple departments.',
      'Participated in structured internship training and collaborative development sprints with cross-functional teams.',
    ],
    link: 'https://drive.google.com/file/d/1xQUV55womg2LMQSV_e-OiZs6VQwEabF5/view?usp=sharing',
  },
  {
    company: 'UST Global',
    logo: '/logos/ust.svg',
    title: 'Generative AI Engineer',
    date: 'Dec 2025 - Present',
    description: [
      "Collaborated with Teams and Provided Solutions to Problems which improved Efficiency by 20%.",
      "Worked on Creating Prototype Solutions and Moving them to Production with Scalability , Reliability and Availability",
      "Developed and deployed a specialized RAG system to enable AI-driven insights from enterprise documents, which increased information retrieval speed for Financial clients by 18%."
    ],
    // link: 'https://drive.google.com/file/d/1xQUV55womg2LMQSV_e-OiZs6VQwEabF5/view?usp=sharing',
  },
];

export const hero = {
  titleLight: 'Generative AI Engineer',
  titleBold: 'Full Stack & ML',
  tagline: 'I build, ship and scale AI-powered products, from the first prototype to production.',
  note: 'Currently building RAG systems for enterprise clients at UST Global.',
}

// Icons come from the devicon CDN. `invert` is for logos drawn in black.
export const stack = [
  { name: 'Python', icon: 'python/python-original.svg', color: '#3b82f6' },
  { name: 'TypeScript', icon: 'typescript/typescript-original.svg', color: '#0ea5e9' },
  { name: 'React', icon: 'react/react-original.svg', color: '#06b6d4' },
  { name: 'Next.js', icon: 'nextjs/nextjs-original.svg', color: '#f0f0f0', invert: true },
  { name: 'Java', icon: 'java/java-original.svg', color: '#ef4444' },
  { name: 'Spring Boot', icon: 'spring/spring-original.svg', color: '#22c55e' },
  { name: 'PostgreSQL', icon: 'postgresql/postgresql-original.svg', color: '#60a5fa' },
  { name: 'MongoDB', icon: 'mongodb/mongodb-original.svg', color: '#22c55e' },
  { name: 'Docker', icon: 'docker/docker-original.svg', color: '#0ea5e9' },
  { name: 'TensorFlow', icon: 'tensorflow/tensorflow-original.svg', color: '#f59e0b' },
]

export const impact = [
  { value: '20%', label: 'Team efficiency gained', company: 'UST Global' },
  { value: '18%', label: 'Faster document retrieval', company: 'UST Global' },
  { value: '10K+', label: 'Inventory items analysed', company: 'Fellowship.AI' },
  { value: '7+', label: 'Projects shipped', company: 'Personal & freelance' },
]

export const softSkills = [
  'Teamwork',
  'Problem solving',
  'Ownership',
  'Fast learner',
  'Clear communication',
  'Attention to detail',
  'Curiosity',
]

export const education = [
  {
    abbreviation: 'CEV',
    level: 'Bachelor of Technology',
    title: 'Computer Science & Engineering',
    university: 'College of Engineering Vadakara',
    start: '2021',
    end: '2025',
  },
]

// Keycaps of the 3D keyboard in the Tech Stack section, in keyboard order:
// 4 rows of 5 keys (physical keys 1-5, Q-T, A-G, Z-B press them too).
// `icon` is a devicon path; leave it out to print `short` on the keycap instead.
// `level` comes from `skills` above; leave it out to hide the bar.
export const techStack = [
  { name: 'Python', icon: 'python/python-original.svg', color: '#3b82f6', level: 95, desc: 'My go-to for ML pipelines, data work and quick backend services.' },
  { name: 'JavaScript', icon: 'javascript/javascript-original.svg', color: '#f0db4f', level: 90, desc: 'The language of the web, from small scripts to full apps.' },
  { name: 'TypeScript', icon: 'typescript/typescript-original.svg', color: '#3178c6', level: 95, desc: 'Typed JavaScript for every serious frontend and Node project.' },
  { name: 'React', icon: 'react/react-original.svg', color: '#61dafb', level: 90, desc: 'Component-driven UIs with hooks, state and smooth interactions.' },
  { name: 'Next.js', icon: 'nextjs/nextjs-original.svg', color: '#f0f0f0', invert: true, level: 80, desc: 'Full-stack React: routing, server rendering and API routes. This site runs on it.' },
  { name: 'Java', icon: 'java/java-original.svg', color: '#f89820', desc: 'Strongly typed backend work and data structures practice.' },
  { name: 'Spring Boot', icon: 'spring/spring-original.svg', color: '#6db33f', desc: 'Production-ready Java services and REST APIs.' },
  { name: 'MongoDB', icon: 'mongodb/mongodb-original.svg', color: '#47a248', level: 70, desc: 'Document storage for fast-moving, flexible schemas.' },
  { name: 'PostgreSQL', icon: 'postgresql/postgresql-original.svg', color: '#336791', level: 75, desc: 'Relational data, joins and solid queries.' },
  { name: 'MySQL', icon: 'mysql/mysql-original.svg', color: '#00758f', level: 75, desc: 'Classic relational database for structured app data.' },
  { name: 'Redis', icon: 'redis/redis-original.svg', color: '#dc382d', level: 75, desc: 'Caching, queues and anything that needs to be fast.' },
  { name: 'Docker', icon: 'docker/docker-original.svg', color: '#2496ed', level: 90, desc: 'Containers that run the same on my laptop and in production.' },
  { name: 'Git / GitHub', icon: 'git/git-original.svg', color: '#f05032', level: 85, desc: 'Branches, reviews and clean history.' },
  { name: 'Tailwind CSS', icon: 'tailwindcss/tailwindcss-original.svg', color: '#38bdf8', level: 70, desc: 'Utility-first styling, used all over this page.' },
  { name: 'Socket.io', icon: 'socketio/socketio-original.svg', color: '#f0f0f0', invert: true, level: 70, desc: 'Real-time features like chat and live updates.' },
  { name: 'TensorFlow', icon: 'tensorflow/tensorflow-original.svg', color: '#ff6f00', level: 80, desc: 'Training and serving deep learning models.' },
  { name: 'Machine Learning', icon: 'scikitlearn/scikitlearn-original.svg', color: '#f7931e', level: 75, desc: 'Classic ML, causal inference and computer vision projects.' },
  { name: 'LLMs & RAG', short: 'LLM', color: '#ffae23', desc: 'Retrieval-augmented generation and LLM apps, my day job at UST Global.' },
  { name: 'Cloud Functions', icon: 'googlecloud/googlecloud-original.svg', color: '#4285f4', level: 70, desc: 'Serverless functions for event-driven backends.' },
  { name: 'Data Structures & Algorithms', short: 'DSA', color: '#a78bfa', level: 80, desc: 'Problem solving fundamentals behind everything else.' },
]

export const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'Tech Stack', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Education', href: '#education' },
  { name: 'Contact', href: '#contact' },
];
