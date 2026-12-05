/* =====================================================================
   CONFIG — all site content lives here (sourced from Love Singh's resumes).
   heroImage / aboutImage: image URLs. Empty = built-in artwork.
   project.thumb: screenshot, project.link: live URL, project.tags: stack.
   ===================================================================== */
import photo from '../assets/love-singh.jpg';
import sikhify from '../assets/projects/sikhify.jpg';
import googlixlabs from '../assets/projects/googlixlabs.jpg';
import lifeos from '../assets/projects/lifeos.jpg';
import wewake from '../assets/projects/wewake.jpg';
import decorcity from '../assets/projects/decorcity.jpg';
import portfolio from '../assets/projects/portfolio.jpg';
import cpjeweller from '../assets/projects/cpjeweller.jpg';
import yjkp from '../assets/projects/yjkp.jpg';
import mpas from '../assets/projects/mpas.jpg';
import simplex from '../assets/projects/simplex.jpg';
import pradeep from '../assets/projects/pradeep.jpg';

export const CONFIG = {
  name: 'Love Singh',
  heroImage: photo, aboutImage: photo,
  driveUrl: 'https://github.com/lovesingh02k',
  whatsapp: '+91 62670 91775',
  email: 'lovesingh6475@gmail.com',
  github: 'https://github.com/lovesingh02k',
  linkedin: 'https://linkedin.com/in/lovesingh08',
  location: 'Bhilai, Chhattisgarh, India',
  formEndpoint: '', // e.g. a Formspree URL; empty = hand off to WhatsApp
  stats: [{ n: 10, s: '+', l: 'Live Websites Deployed' }, { n: 15, s: '+', l: 'Technologies In My Stack' }, { n: 2, s: '', l: 'Industry Roles & Trainings' }],
  projects: [
    { t: 'Sikhify', c: 'Client Website', link: 'https://www.sikhify.in/', thumb: sikhify, tags: ['React.js', 'Tailwind CSS', 'GSAP', 'Node.js', 'Turso'],
      d: 'Developed and deployed a responsive client website with React.js and Tailwind CSS — GSAP animations on the front, Node.js with Turso handling application functionality and data.' },
    { t: 'C.P. Jewellers', c: 'Client Website · Jewellery', link: 'https://www.cpjeweller.in/', thumb: cpjeweller, tags: ['Responsive Design', 'Product Collections', 'Deployment'],
      d: 'Developed and deployed an elegant website for a gold, silver and diamond jewellery store in Bhilai — collections, jewellery guides, store locations and contact details for both branches.' },
    { t: 'GooglixLabs', c: 'Digital Product Studio', link: 'https://googlixlabs.com', thumb: googlixlabs, tags: ['React.js', 'Responsive UI', 'Reusable Components'],
      d: 'Contributed responsive user interfaces and reusable UI components to a live digital product studio website.' },
    { t: 'Pradeep Jewellers', c: 'Client Website · Jewellery', link: 'https://pradeepjewellerspj.com/', thumb: pradeep, tags: ['Responsive Design', 'Product Catalogue', 'Deployment'],
      d: 'Developed and deployed a website for a BIS-hallmark jewellery house (since 1981) — searchable gold, silver, diamond and gemstone catalogue, live showroom gold rates and a wishlist-style selection.' },
    { t: 'Simplex Metals', c: 'Client Website · Manufacturing', link: 'https://www.simplexmetals.com/', thumb: simplex, tags: ['Responsive Design', 'Corporate Website', 'Deployment'],
      d: 'Developed and deployed a corporate website for a Bhilai manufacturer of forged and cast mechanical spares — products, industries served, quality & testing and infrastructure.' },
    { t: 'mpas', c: 'Client Website · Advisory Firm', link: 'https://www.mpadvs.com/', thumb: mpas, tags: ['Responsive Design', 'Corporate Website', 'Deployment'],
      d: 'Developed and deployed the website for Mahesh Palashikar Advisory Services — an independent strategic advisory firm — covering leadership, strategic capabilities, industry sectors and markets.' },
    { t: 'Yuva Jan Kalyan Parishad', c: 'Client Website · Exam Portal', link: 'https://yuvajankalyanparishad.in/', thumb: yjkp, tags: ['Responsive Design', 'Hindi / English', 'Registration'],
      d: 'Developed and deployed a bilingual (Hindi / English) portal for the Durg District General Knowledge Examination — exam details, process, syllabus, downloads and student registration.' },
    { t: 'LifeOS', c: 'Productivity Tool · GooglixLabs', link: 'https://googlixlabs.com/lifeos', thumb: lifeos, tags: ['React.js', 'Dashboard UI', 'Reusable Components'],
      d: 'Developed responsive interfaces and reusable frontend elements for productivity-focused workflows — dashboards, tasks, habits and goals.' },
    { t: 'WeWake IndiGreen', c: 'Client Website', link: 'https://www.wewakeindigreen.com', thumb: wewake, tags: ['Responsive Design', 'Deployment'],
      d: 'Developed and deployed responsive sections presenting company information, technologies, applications and sustainability initiatives.' },
    { t: 'Decorcity Vision', c: 'Client Website', link: 'https://www.decorcityvision.in', thumb: decorcity, tags: ['Responsive Design', 'Deployment'],
      d: 'Developed and deployed responsive service and project pages for an interior design and execution business.' },
    { t: 'Cinematic Portfolio', c: 'Personal Project', link: 'https://github.com/lovesingh02k', thumb: portfolio, tags: ['Vite', 'Tailwind CSS', 'Canvas', 'JavaScript'],
      d: 'This site — a Vite + Tailwind build with a canvas particle engine, scroll-scrubbed 3D scenes and a glass-shatter portrait effect.' },
  ],
  badges: ['React.js', 'JavaScript', 'Tailwind CSS', 'GSAP', 'Node.js', 'Express.js', 'REST APIs', 'Turso', 'Git & GitHub', 'Vercel'],
  experience: [
    { role: 'AI Web Development Intern', org: 'InAmigos Foundation', date: 'May 2026 – Present', now: 1,
      pts: ['Selected for an AI web development internship focused on web development and AI-integrated web solutions.', 'Worked on frontend development tasks and responsive web application components.', 'Applied responsive design and user-focused development practices.'] },
    { role: 'Website Development Trainee', org: 'Logixhunt', date: 'May 2025 – June 2025',
      pts: ['Developed responsive web pages using HTML, CSS, Bootstrap, jQuery, PHP and MySQL.', 'Implemented responsive layouts and interactive components; practiced frontend–backend integration and database connectivity.'] },
    { role: 'B.Tech — Computer Science Engineering', org: 'RSR Rungta College of Engineering and Technology, Bhilai', date: '2022 – 2026', edu: 1,
      pts: ['Volunteer / Coordinator for a college-level C Programming Workshop.', 'Member of Coder’s Club, RSRRCET.'] },
  ],
  certs: [
    { t: 'Website Development Vocational Training', o: 'Logixhunt · 2025' },
    { t: 'C Programming Training', o: 'Seed IT Solution · Grade A+' },
    { t: 'Workshop on Nuances of C Programming', o: 'RSRRCET' },
    { t: 'Languages', o: 'English & Hindi — Professional Working Proficiency' },
  ],
  services: [
    { n: 'Frontend Development', pop: 1, l: 'Pricing', p: 'Custom Quote', d: 'Fast, responsive interfaces built with React.js and Tailwind CSS — pixel-tidy on every screen size.', f: ['React.js + Tailwind CSS', 'Reusable component systems', 'Mobile-first responsive layouts', 'Clean, maintainable code'] },
    { n: 'Full Stack Web Apps', l: 'Pricing', p: 'Custom Quote', d: 'End-to-end web applications with a Node.js / Express backend, REST APIs and a real database behind them.', f: ['Node.js & Express.js APIs', 'Turso, MongoDB or MySQL', 'Frontend–backend integration', 'Auth & data management'] },
    { n: 'Business & Client Websites', l: 'Pricing', p: 'Custom Quote', d: 'Professional websites for businesses — services, projects and company story presented clearly, like C.P. Jewellers, Simplex Metals and Decorcity Vision.', f: ['Service & project pages', 'Contact / WhatsApp integration', 'SEO-friendly structure', 'Live on your own domain'] },
    { n: 'Animated Landing Pages', l: 'Pricing', p: 'Custom Quote', d: 'Scroll-driven, GSAP-animated landing pages that make a product launch feel premium.', f: ['GSAP & scroll animations', 'Micro-interactions', 'Performance-minded motion', 'Launch-ready in days'] },
    { n: 'Deployment & Maintenance', l: 'Pricing', p: 'Custom Quote', d: 'Getting your site live and keeping it healthy — hosting, domains and updates handled.', f: ['Vercel, Netlify or Hostinger', 'Domain & SSL setup', 'Bug fixes & updates', 'Git-based workflow'] },
  ],
  skills: [
    { n: 'React.js', s: 'Frontend', l: 'Core', w: 94, hot: 1 }, { n: 'JavaScript (ES6+)', s: 'Language', l: 'Core', w: 92, hot: 1 },
    { n: 'Tailwind CSS', s: 'Styling', l: 'Core', w: 92, hot: 1 }, { n: 'HTML5 & CSS3', s: 'Frontend', l: 'Core', w: 95, hot: 1 },
    { n: 'GSAP Animation', s: 'Motion', l: 'Frontend', w: 84 }, { n: 'Node.js & Express.js', s: 'Backend', l: 'Backend', w: 80 },
    { n: 'REST APIs & Integration', s: 'Backend', l: 'Backend', w: 82 }, { n: 'Turso · MongoDB · MySQL', s: 'Databases', l: 'Data', w: 78 },
    { n: 'Git, GitHub & Postman', s: 'Tooling', l: 'Tools', w: 86 }, { n: 'Vercel · Netlify · Hostinger', s: 'Deployment', l: 'Deploy', w: 85 },
    { n: 'Python · C · C++ · SQL', s: 'Languages', l: 'Languages', w: 74 }, { n: 'AI-Assisted Development', s: 'Workflow', l: 'Workflow', w: 82 },
  ],
  tools: [['Re', 'React.js'], ['JS', 'JavaScript'], ['Tw', 'Tailwind CSS'], ['Gs', 'GSAP'], ['No', 'Node.js'], ['Ex', 'Express.js'], ['Tu', 'Turso'], ['Mg', 'MongoDB'], ['Sq', 'MySQL'], ['Gt', 'Git & GitHub'], ['Pm', 'Postman'], ['Vc', 'Vercel'], ['Nf', 'Netlify'], ['</>', 'VS Code']],
};
