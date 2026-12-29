/**
 * Project data for Areef Rasool's 3D portfolio.
 *
 * Each project includes:
 *  - id        : stable identifier (used as a React-free DOM key / aria id)
 *  - title     : display name
 *  - category  : domain tag (AI/ML, Computer Vision, Data Analytics, etc.)
 *  - desc      : short description shown on the card
 *  - type      : 'live' (Vercel deployment) | 'repo' (GitHub source)
 *  - url       : link to open when the card is clicked
 *  - color     : accent color used for the card badge / 3D node tint
 *  - featured  : whether to show in the featured grid
 *
 * Sources:
 *   - GitHub: https://github.com/AreefRasool  (existing repos)
 *   - Local downloads: C:\Users\areef\Downloads\  (faultlens-ai, project/DocuMind AI,
 *     Smart Food Delivery, UONE-Model4.0) — these are being published to GitHub
 *     and deployed to Vercel as part of this portfolio setup.
 */
export const PROJECTS = [
  {
    id: 'faultlens-ai',
    title: 'FaultLens AI',
    category: 'Multi-Agent Systems',
    desc:
      'Adaptive, self-reflective multi-agent framework for evidence-based incident investigation and root cause analysis. Four role-specific agents, LangGraph orchestration, 60 synthetic cases, React/TypeScript dashboard.',
    type: 'live',
    url: 'https://faultlens-ai.vercel.app',
    color: '#22c55e',
    featured: true,
  },
  {
    id: 'insight-ai',
    title: 'InsightAI',
    category: 'AI / Analytics',
    desc:
      'AI-powered analytics dashboard for business intelligence and data insights. Featured project on GitHub.',
    type: 'repo',
    url: 'https://github.com/AreefRasool/Insight-AI',
    color: '#38bdf8',
    featured: true,
  },
  {
    id: 'visionscope-ai',
    title: 'VisionScope AI',
    category: 'Computer Vision',
    desc:
      'Computer vision pipeline for image understanding and analysis. Built with YOLO/OpenCV. Featured project on GitHub.',
    type: 'repo',
    url: 'https://github.com/AreefRasool/VisionScope-AI',
    color: '#818cf8',
    featured: true,
  },
  {
    id: 'codewire-pro',
    title: 'CodeWire Pro',
    category: 'Engineering Tools',
    desc:
      'Power systems engineering toolbox — voltage drop calculations, PDF report generation, and electrical design utilities.',
    type: 'repo',
    url: 'https://github.com/AreefRasool/CodeWirePro',
    color: '#f59e0b',
    featured: true,
  },
  {
    id: 'devscope-ai',
    title: 'DevScope AI',
    category: 'Developer Tools',
    desc:
      'Developer analytics and GitHub data visualization tool using Plotly and the GitHub API.',
    type: 'repo',
    url: 'https://github.com/AreefRasool/DevScope-AI',
    color: '#a855f7',
    featured: true,
  },
  {
    id: 'resumeiq',
    title: 'ResumeIQ',
    category: 'AI / NLP',
    desc:
      'AI resume parser and ATS checker built with Gradio, processing PDFs and evaluating resumes against job descriptions.',
    type: 'repo',
    url: 'https://github.com/AreefRasool/ResumeIQ',
    color: '#ef4444',
    featured: true,
  },
  {
    id: 'parallelcare',
    title: 'ParallelCare',
    category: 'Healthcare AI',
    desc:
      'Healthcare-focused AI application for patient care coordination and parallel processing of medical data.',
    type: 'repo',
    url: 'https://github.com/AreefRasool/ParallelCare',
    color: '#10b981',
    featured: false,
  },
  {
    id: 'documind-ai',
    title: 'DocuMind AI',
    category: 'AI / RAG',
    desc:
      'Retrieval-Augmented Generation PDF chatbot using Google Gemini, LangChain, and ChromaDB. Chat with your documents with source citations.',
    type: 'repo',
    url: 'https://github.com/AreefRasool/DocuMind-AI',
    color: '#6366f1',
    featured: false,
  },
  {
    id: 'smart-food-delivery',
    title: 'Smart Food Delivery Agent',
    category: 'Agent-Based Modeling',
    desc:
      'Seven single-agent architectures (reflex, model-based, goal-based, utility-based, learning, hierarchical, contextual) solving the same food-delivery routing problem. Interactive Python demo.',
    type: 'repo',
    url: 'https://github.com/AreefRasool/Smart-Food-Delivery',
    color: '#f97316',
    featured: false,
  },
  {
    id: 'uone-model4',
    title: 'UONE Model 4.0',
    category: 'Web Application',
    desc:
      'Secure customer verification workspace with campaign management, token billing, and audit logs. Desktop-gated web application.',
    type: 'live',
    url: 'https://uone-model4.vercel.app',
    color: '#0ea5e9',
    featured: false,
  },
];

export function getFeaturedProjects() {
  return PROJECTS.filter((p) => p.featured);
}

export function getProjectById(id) {
  return PROJECTS.find((p) => p.id === id);
}
