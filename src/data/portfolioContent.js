export const PORTFOLIO_OWNER = {
  name: 'Nitin Maurya',
  institutionShort: 'IIIT Pune',
  degreeSummary: 'Computer Science and Engineering student at IIIT Pune.',
};

export const CHAPTERS = [
  {
    id: 'about',
    number: '01',
    roman: 'I',
    title: 'About Me',
    subtitle: 'Background & Engineering Focus',
    leftPageNum: '01',
    rightPageNum: '02',
  },
  {
    id: 'education',
    number: '02',
    roman: 'II',
    title: 'Education',
    subtitle: 'Academic Foundation',
    leftPageNum: '03',
    rightPageNum: '04',
  },
  {
    id: 'skills',
    number: '03',
    roman: 'III',
    title: 'Technical Skills',
    subtitle: 'Languages, Core CS & Stack',
    leftPageNum: '05',
    rightPageNum: '06',
  },
  {
    id: 'projects',
    number: '04',
    roman: 'IV',
    title: 'Projects',
    subtitle: 'Selected Software Works',
    leftPageNum: '07',
    rightPageNum: '08',
  },
  {
    id: 'achievements',
    number: '05',
    roman: 'V',
    title: 'Achievements & Activities',
    subtitle: 'Community & Hackathons',
    leftPageNum: '09',
    rightPageNum: '10',
  },
  {
    id: 'certifications',
    number: '06',
    roman: 'VI',
    title: 'Certifications',
    subtitle: 'Verified Credentials',
    leftPageNum: '11',
    rightPageNum: '12',
  },
  {
    id: 'contact',
    number: '07',
    roman: 'VII',
    title: 'Contact',
    subtitle: 'Profiles & Correspondence',
    leftPageNum: '13',
    rightPageNum: '14',
  },
];

export const ABOUT_CONTENT = {
  name: 'Nitin Maurya',
  headline: 'Computer Science and Engineering student at IIIT Pune.',
  paragraphs: [
    'I am a Computer Science and Engineering undergraduate at the Indian Institute of Information Technology, Pune, driven by an enduring interest in software development and structured problem-solving.',
    'With a strong grounding in data structures and algorithms, I focus on backend and full-stack development—designing clean APIs, relational data models, and responsive user interfaces that turn complex requirements into dependable applications.',
    'Whether building networked desktop utilities or modern web platforms, I enjoy translating ideas into practical software built with clarity, reliability, and care.',
  ],
  pillars: [
    {
      label: 'Software Development',
      detail: 'Writing maintainable, modular code across client and server layers.',
    },
    {
      label: 'Problem-Solving & DSA',
      detail: 'Applying algorithmic thinking and core computer science principles.',
    },
    {
      label: 'Backend & Full-Stack',
      detail: 'Connecting FastAPI, SQL databases, and interactive React interfaces.',
    },
    {
      label: 'Practical Software',
      detail: 'Crafting tools designed for real-world clarity and usability.',
    },
  ],
};

export const EDUCATION_CONTENT = {
  institution: 'Indian Institute of Information Technology, Pune',
  degree: 'Bachelor of Engineering — Computer Science and Engineering',
  semester: '4th Semester',
  cgpa: '8.42',
};

export const SKILLS_CONTENT = [
  {
    category: 'Programming',
    items: ['C', 'C++', 'Python', 'JavaScript', 'SQL'],
  },
  {
    category: 'Core CS',
    items: [
      'Data Structures and Algorithms',
      'Object-Oriented Programming',
      'Computer Architecture',
      'Statistics',
    ],
  },
  {
    category: 'Development',
    items: ['React.js', 'FastAPI', 'HTML', 'CSS', 'SQLAlchemy'],
  },
  {
    category: 'Tools',
    items: ['Git', 'GitHub', 'VS Code', 'MySQL'],
  },
];

export const PROJECTS_CONTENT = [
  {
    code: 'A',
    title: 'ExpenseFlow',
    description: 'A full-stack personal expense management application.',
    technologies: ['React.js', 'FastAPI', 'MySQL', 'SQLAlchemy', 'JWT'],
    features: [
      'Secure authentication',
      'Transaction management',
      'Expense categorization',
      'Search and filtering',
      'Financial analytics',
      'Dashboard with visual statistics',
    ],
    liveUrl: 'https://expenseflow-frontend-b0tf.onrender.com',
    githubUrl: 'https://github.com/nitinmaurya3052025-code/ExpenseFlow',
  },
  {
    code: 'B',
    title: 'Future Smart Living',
    description:
      'An interactive smart-home and connected-living experience.',
    technologies: ['React', 'JavaScript', 'CSS', 'Vite'],
    features: [
      'Interactive visual experience',
      'Smart-home concepts',
      'Energy monitoring visualization',
      'Security visualization',
      'Responsive interface',
    ],
    liveUrl: 'https://future-smart-living.vercel.app',
  },
  {
    code: 'C',
    title: 'Python Desktop Expense Tracker',
    description: 'A desktop-based expense management application.',
    technologies: ['Python', 'Tkinter', 'TCP Sockets', 'MySQL', 'Matplotlib'],
    features: [
      'Add, edit, delete and view expenses',
      'Expense summaries',
      'Category-based visualizations',
      'Client-server architecture',
    ],
  },
];

export const ACHIEVEMENTS_CONTENT = [
  {
    title: 'Member, ACM Student Chapter at IIIT Pune',
    note: 'Active member participating in chapter technical initiatives and peer learning.',
  },
  {
    title: 'Participant, Smart India Hackathon 2026',
    note: 'Collaborated on problem-solving and software prototyping under hackathon constraints.',
  },
];

export const CERTIFICATIONS_CONTENT = [
  {
    number: '01',
    title: 'IBM Python for Data Science, AI & Development',
    issuer: 'IBM',
    date: 'October 2026',
  },
  {
    number: '02',
    title: 'IBM Databases and SQL for Data Science with Python',
    issuer: 'IBM',
    date: 'October 2026',
  },
];

export const CONTACT_CONTENT = {
  note: 'Thank you for turning through these pages. You can explore my code repositories, ongoing builds, and professional background through the profiles below.',
  links: [
    {
      label: 'GitHub',
      handle: 'github.com/nitinmaurya3052025-code',
      url: 'https://github.com/nitinmaurya3052025-code',
      caption: 'Source repositories & project history',
    },
    {
      label: 'LinkedIn',
      handle: 'linkedin.com/in/nitin-maurya-468a50381',
      url: 'https://www.linkedin.com/in/nitin-maurya-468a50381/',
      caption: 'Academic & professional profile',
    },
  ],
};
