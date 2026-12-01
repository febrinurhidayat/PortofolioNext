export const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Certificates", href: "#certificates" },
];

export const introCards = [
  {
    number: "01",
    title: "Software Development",
    description:
      "Developing digital applications with a focus on functionality, usability, and maintainable code.",
  },
  {
    number: "02",
    title: "Data Analytics",
    description:
      "Exploring data, discovering meaningful insights, and transforming information into useful solutions.",
  },
  {
    number: "03",
    title: "Continuous Learning",
    description:
      "Continuously learning new technologies and improving technical skills through practical projects.",
  },
];

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  images: string[];
  tags: string[];
  codeUrl?: string;
  demoUrl?: string;
}

export const projects: ProjectItem[] = [
  {
    id: "simadamas",
    title: "SIMADAMAS — Internship Management System",
    description:
      "Web-based internship data and letter administration system developed for Dinas Pendidikan Kabupaten Banyumas to streamline daily permit and correspondence tracking.",
    images: [
      "/projects/simadamas-1.png",
      "/projects/simadamas-2.png",
      "/projects/simadamas-3.png",
    ],
    tags: ["Laravel", "React", "Inertia.js", "Tailwind CSS", "PostgreSQL"],
    codeUrl: "https://github.com/FallenTeen/cahintern",
  },
  {
    id: "sbps-mobile",
    title: "SBPS Mobile & Fleet Operations",
    description:
      "Enterprise mobile and web modules for SBPS Corp featuring GPS attendance tracking, fleet management, quality control slump testing, and digital guestbook.",
    images: [
      "/projects/sbps-1.png",
      "/projects/sbps-2.png",
      "/projects/sbps-3.png",
    ],
    tags: ["Flutter", "Laravel", "Inertia.js", "React"],
    demoUrl: "https://staging.sbpscorp.com",
  },
  {
    id: "fintrack",
    title: "FinTrack — Personal Finance App",
    description:
      "Cross-platform mobile application for personal expense tracking, budget categorization, and real-time financial summaries.",
    images: ["/projects/fintrack-1.png", "/projects/fintrack-2.png"],
    tags: ["Flutter", "Dart", "Supabase"],
    codeUrl: "https://github.com/febrinurhidayat/fintrack",
  },
  {
    id: "shoe-ecommerce",
    title: "Modern Footwear E-Commerce",
    description:
      "Full-stack online store featuring dynamic product filtering, slideable product galleries, cart context, wishlist drawer, and user authentication.",
    images: [
      "/projects/ecommerce-1.png",
      "/projects/ecommerce-2.png",
      "/projects/ecommerce-3.png",
    ],
    tags: ["Next.js", "TypeScript", "Prisma", "MySQL", "Tailwind CSS"],
    codeUrl: "https://github.com/febrinurhidayat",
    demoUrl: "#",
  },
  {
    id: "mbg-sentiment",
    title: "MBG Public Sentiment Analysis",
    description:
      "Machine learning classification pipeline evaluating 7,837 YouTube and TikTok comments using TF-IDF feature extraction and Support Vector Machine (SVM).",
    images: ["/projects/sentiment-1.png", "/projects/sentiment-2.png"],
    tags: ["Python", "Scikit-Learn", "TF-IDF", "SVM"],
    codeUrl: "https://github.com/febrinurhidayat",
  },
  {
    id: "es-teh-desa-pos",
    title: "Es Teh Desa — Web POS & Inventory",
    description:
      "Lightweight point-of-sale and daily stock management web app powered by Google Apps Script and Google Sheets for real-time sales reporting.",
    images: ["/projects/estehdesa-1.png", "/projects/estehdesa-2.png"],
    tags: ["Google Apps Script", "JavaScript", "Google Sheets"],
    demoUrl: "#",
  },
];

export type SkillCategory = "tech" | "tools";

export interface SkillItem {
  name: string;
  iconKey: string;
  color: string;
}

export const skillCategories: Record<SkillCategory, SkillItem[]> = {
  tech: [
    { name: "Flutter", iconKey: "flutter", color: "#02569B" },
    { name: "Dart", iconKey: "dart", color: "#0175C2" },
    { name: "Laravel", iconKey: "laravel", color: "#FF2D20" },
    { name: "React", iconKey: "react", color: "#06B6D4" },
    { name: "Next.js", iconKey: "nextjs", color: "currentColor" },
    { name: "TypeScript", iconKey: "typescript", color: "#3178C6" },
    { name: "JavaScript", iconKey: "javascript", color: "#F7DF1E" },
    { name: "Tailwind CSS", iconKey: "tailwind", color: "#38BDF8" },
    { name: "Python", iconKey: "python", color: "#3776AB" },
    { name: "HTML", iconKey: "html", color: "#E34F26" },
    { name: "CSS", iconKey: "css", color: "#1572B6" },
    { name: "Bootstrap", iconKey: "bootstrap", color: "#7952B3" },
  ],
  tools: [
    { name: "PostgreSQL", iconKey: "postgresql", color: "#4169E1" },
    { name: "MySQL", iconKey: "mysql", color: "#00758F" },
    { name: "GitHub", iconKey: "github", color: "currentColor" },
    { name: "Git", iconKey: "git", color: "#F05032" },
    { name: "Visual Studio Code", iconKey: "vscode", color: "#007ACC" },
    { name: "Figma", iconKey: "figma", color: "#F24E1E" },
    { name: "Postman", iconKey: "postman", color: "#FF6C37" },
    { name: "Supabase", iconKey: "supabase", color: "#3ECF8E" },
  ],
};

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  validUntil?: string;
  credentialId?: string;
  image: string;
  credentialUrl?: string;
  skills: string[];
}

export const certificates: CertificateItem[] = [
  {
    id: "bnsp-software-dev",
    title: "Sertifikasi Kompetensi BNSP — Software Development",
    issuer: "Badan Nasional Sertifikasi Profesi (BNSP)",
    issueDate: "Feb 2025",
    validUntil: "Feb 2028",
    credentialId: "BNSP-2025-0205",
    image: "/certificates/bnsp.png",
    credentialUrl: "#",
    skills: ["Software Engineering", "System Design", "Database"],
  },
  {
    id: "hak-cipta-hki",
    title: "Surat Pencatatan Ciptaan (Hak Cipta / HKI)",
    issuer: "Direktorat Jenderal Kekayaan Intelektual (DJKI)",
    issueDate: "Sep 2026",
    credentialId: "EC002026",
    image: "/certificates/hki.png",
    credentialUrl: "#",
    skills: ["Intellectual Property", "Software Product"],
  },
  {
    id: "dindik-banyumas",
    title: "Sertifikat Magang — Staf Administrasi & Web Developer",
    issuer: "Dinas Pendidikan Kabupaten Banyumas",
    issueDate: "Jan 2026",
    image: "/certificates/dindik.png",
    skills: ["Laravel", "React", "PostgreSQL", "Administration"],
  },
];
