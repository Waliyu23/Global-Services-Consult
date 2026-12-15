export interface Opportunity {
  id: number | string;
  type: string;
  title: string;
  organization: string;
  deadline: string;
  description: string;
  /** External link (used by the built-in fallback data). */
  link?: string;
  /** Set for items managed in the admin dashboard; links to /opportunities/:slug. */
  slug?: string;
  details?: string;
  applyUrl?: string;
  image?: string;
  featured?: boolean;
  isDraft?: boolean;
}

export const opportunities: Opportunity[] = [
  {
    id: 1,
    type: 'Scholarship',
    title: 'Chevening Scholarship 2025',
    organization: 'UK Foreign, Commonwealth & Development Office',
    deadline: 'Deadline: October 15, 2025',
    description: 'Fully-funded master\'s degree in the UK for emerging leaders.',
  },
  {
    id: 2,
    type: 'Conference',
    title: 'Global Education Summit 2025',
    organization: 'UNESCO & World Bank',
    deadline: 'Deadline: August 30, 2025',
    description: 'International conference on the future of education.',
  },
  {
    id: 3,
    type: 'Fellowship',
    title: 'Fulbright Foreign Student Program',
    organization: 'U.S. Department of State',
    deadline: 'Deadline: September 1, 2025',
    description: 'Prestigious fellowship for graduate study in the United States.',
  },
  {
    id: 4,
    type: 'Course',
    title: 'Data Science Professional Certificate',
    organization: 'Harvard University (edX)',
    deadline: 'Rolling admissions',
    description: 'Comprehensive data science program covering Python, ML, and visualization.',
  },
  {
    id: 5,
    type: 'Internship',
    title: 'UN Youth Internship Program',
    organization: 'United Nations',
    deadline: 'Deadline: July 15, 2025',
    description: 'Paid internships at UN offices worldwide for recent graduates.',
  },
  {
    id: 6,
    type: 'Exchange',
    title: 'Erasmus+ Student Exchange',
    organization: 'European Commission',
    deadline: 'Deadline: November 30, 2025',
    description: 'Study abroad at European universities with full financial support.',
  },
  {
    id: 7,
    type: 'Scholarship',
    title: 'Commonwealth Shared Scholarship',
    organization: 'Commonwealth Scholarship Commission',
    deadline: 'Deadline: December 12, 2025',
    description: 'Full scholarships for students from developing Commonwealth countries.',
  },
  {
    id: 8,
    type: 'Conference',
    title: 'World Economic Forum Annual Meeting',
    organization: 'WEF',
    deadline: 'Deadline: January 10, 2026',
    description: 'Global leaders conference in Davos, Switzerland.',
  },
  {
    id: 9,
    type: 'Fellowship',
    title: 'Humboldt Research Fellowship',
    organization: 'Alexander von Humboldt Foundation',
    deadline: 'Deadline: Rolling',
    description: 'Research fellowship in Germany for postdoctoral researchers.',
  },
  {
    id: 10,
    type: 'Course',
    title: 'Google UX Design Certificate',
    organization: 'Google (Coursera)',
    deadline: 'Self-paced',
    description: 'Professional certificate in user experience design.',
  },
  {
    id: 11,
    type: 'Internship',
    title: 'World Bank Young Professionals Program',
    organization: 'World Bank Group',
    deadline: 'Deadline: June 30, 2025',
    description: 'Two-year leadership development program for young professionals.',
  },
  {
    id: 12,
    type: 'Scholarship',
    title: 'Gates Cambridge Scholarship',
    organization: 'Bill & Melinda Gates Foundation',
    deadline: 'Deadline: October 1, 2025',
    description: 'Full-cost scholarship for postgraduate study at the University of Cambridge.',
  },
];

export const opportunityCategories = ['All', 'Scholarships', 'Conferences', 'Courses', 'Exchange Programs', 'Fellowships', 'Internships'];
