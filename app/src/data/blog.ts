export interface BlogPost {
  id: number | string;
  image: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  /** External link (used by the built-in fallback data). */
  link?: string;
  readTime?: string;
  /** Set for posts managed in the admin dashboard; links to /resources/:slug. */
  slug?: string;
  content?: string;
  author?: string;
  isDraft?: boolean;
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    image: '/assets/education-services.jpg',
    category: 'Visa Tips',
    title: 'How to Ace Your Student Visa Interview',
    excerpt: 'Top tips and common questions to prepare for your student visa interview with confidence.',
    date: 'April 10, 2025',
  },
  {
    id: 2,
    image: '/assets/featured-article.jpg',
    category: 'Scholarship Updates',
    title: 'Top 10 Fully-Funded Scholarships for African Students',
    excerpt: 'A curated list of the best scholarship opportunities available right now for students from Africa.',
    date: 'April 5, 2025',
  },
  {
    id: 3,
    image: '/assets/travel-services.jpg',
    category: 'Study Abroad',
    title: 'Why Studying in Canada is a Smart Choice',
    excerpt: 'From world-class education to post-study work permits, discover why Canada is a top destination.',
    date: 'March 28, 2025',
  },
  {
    id: 4,
    image: '/assets/apply-hero.jpg',
    category: 'Travel Advice',
    title: 'Essential Travel Documents Checklist for Students',
    excerpt: "Don't forget anything important. Our comprehensive checklist covers all documents you need.",
    date: 'March 22, 2025',
  },
  {
    id: 5,
    image: '/assets/career-services.jpg',
    category: 'Job Search',
    title: 'How to Build a CV That Gets Noticed by International Employers',
    excerpt: 'Learn the secrets to creating a standout CV that passes ATS filters and impresses recruiters.',
    date: 'March 15, 2025',
  },
  {
    id: 6,
    image: '/assets/about-hero.jpg',
    category: 'Conference Alerts',
    title: '5 Must-Attend Conferences for Researchers in 2025',
    excerpt: 'Networking opportunities, funding insights, and the latest research trends at these events.',
    date: 'March 8, 2025',
  },
  {
    id: 7,
    image: '/assets/contact-hero.jpg',
    category: 'Visa Tips',
    title: 'Understanding the UK Points-Based Immigration System',
    excerpt: 'A clear breakdown of how the UK visa points system works and how to maximize your score.',
    date: 'February 28, 2025',
  },
  {
    id: 8,
    image: '/assets/opportunities-hero.jpg',
    category: 'Study Abroad',
    title: 'How to Choose the Right University for Your Goals',
    excerpt: 'Factors to consider when selecting a university — from rankings to location and cost of living.',
    date: 'February 20, 2025',
  },
  {
    id: 9,
    image: '/assets/academic-support.jpg',
    category: 'Scholarship Updates',
    title: 'Writing a Winning Statement of Purpose (SOP)',
    excerpt: 'Step-by-step guide to crafting an SOP that tells your story and impresses admission committees.',
    date: 'February 15, 2025',
  },
];

export const blogCategories = ['All', 'Visa Tips', 'Scholarship Updates', 'Study Abroad', 'Travel Advice', 'Job Search', 'Conference Alerts'];
