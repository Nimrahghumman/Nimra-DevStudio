export const CV_PDF_PATH = '/assets/aistudio/Nimra_Iftikhar_CV_e0d0864d.pdf';
export const CV_DOWNLOAD_FILENAME = 'Nimra_Iftikhar_CV.pdf';

export const CV_DETAILS = {
  fullName: 'Nimra Iftikhar',
  headline: 'Artificial Intelligence | Web Development | Computer Operations',
  phone: '03053412470',
  email: 'mudashirahmed6@gmail.com',
  location: 'Karachi, Pakistan',
  profileSummary:
    'Technology professional with 1 year of practical experience in Artificial Intelligence and 1 year in Web Development, supported by a background as a Computer Operator. Currently pursuing a 2-year BS degree, with working knowledge of Python and data analysis and experience building web applications. Keen to grow in AI development, full-stack development and modern technologies.',
  experience: [
    {
      role: 'Artificial Intelligence',
      duration: '1 Year',
      highlights: [
        'Practical AI learning and project work',
        'AI tools, technologies & prompt engineering',
        'AI-assisted application development',
        'Data processing and analysis',
      ],
    },
    {
      role: 'Web Development',
      duration: '1 Year',
      highlights: [
        'Frontend, backend & responsive website development',
        'Full-stack application development & API integration',
        'Database management & GitHub project management',
      ],
    },
    {
      role: 'Computer Operator',
      duration: 'Background',
      highlights: [
        'Computer operations, data entry & data organization',
        'MS Word, Excel & document formatting',
        'Basic troubleshooting',
      ],
    },
  ],
  education: [
    { title: 'BS Degree (2-year program)', status: 'Currently Pursuing' },
    { title: 'Computer Operator Certificate', status: 'Completed' },
  ],
  skillGroups: [
    {
      label: 'Web Development',
      items: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Next.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB'],
    },
    {
      label: 'Python & Data Analysis',
      items: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Data Cleaning', 'Data Manipulation', 'Data Visualization'],
    },
    {
      label: 'Artificial Intelligence',
      items: ['AI Tools', 'Prompt Engineering', 'AI-Assisted Development', 'AI Applications', 'Data Processing'],
    },
    {
      label: 'Developer Tools',
      items: ['Git & GitHub', 'Visual Studio Code', 'Jupyter Notebook', 'Microsoft Office', 'MS Excel'],
    },
  ],
  featuredProjects: [
    {
      name: 'Full-Stack E-commerce Website',
      stack: 'React / Vite · Node.js · Express.js · MongoDB',
      description: 'Full-stack online store with user authentication, product, cart and order features, plus admin functionality.',
    },
    {
      name: 'Personal Portfolio Website',
      stack: 'Next.js · Tailwind CSS',
      description: 'Modern, responsive personal portfolio website.',
    },
    {
      name: "Women's Shoes E-commerce Website",
      stack: 'Responsive Frontend Design',
      description: 'Product listings and shopping interface designed to adapt to different screen sizes.',
    },
    {
      name: 'Python Data Analysis Projects',
      stack: 'Pandas · NumPy · Matplotlib',
      description: 'Data analysis and visualizations using Python libraries.',
    },
    {
      name: 'AI-Based Projects',
      stack: 'AI Tools',
      description: 'Practical AI-assisted applications and prompt-engineered workflows.',
    },
  ],
  certifications:
    'Computer Operator Certificate, Web Development course, Artificial Intelligence course, and currently pursuing a 2-year BS degree.',
  softSkills:
    'Problem-solving, communication, team collaboration, time management, quick learning, adaptability, creativity, and attention to detail.',
} as const;

export function triggerCvDownload(): void {
  const link = document.createElement('a');
  link.href = CV_PDF_PATH;
  link.download = CV_DOWNLOAD_FILENAME;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
