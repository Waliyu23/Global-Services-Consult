import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import CardImage from '@/components/CardImage';

const badgeColors: Record<string, string> = {
  Scholarship: 'bg-gsc-blue',
  Conference: 'bg-gsc-orange',
  Fellowship: 'bg-green-600',
  Course: 'bg-purple-600',
  Internship: 'bg-teal-600',
  Exchange: 'bg-red-700',
  Job: 'bg-sky-700',
};

/** Shown when an opportunity has no feature image, or its image fails to load. */
const FALLBACK_IMAGE = '/assets/opportunities-hero.jpg';

interface OpportunityCardProps {
  type: string;
  title: string;
  organization: string;
  deadline: string;
  description: string;
  image?: string;
  link?: string;
  slug?: string;
}

export default function OpportunityCard({ type, title, organization, deadline, description, image, link, slug }: OpportunityCardProps) {
  const cardClasses =
    'flex flex-col h-full bg-white border border-gsc-border-gray rounded-2xl overflow-hidden transition-all duration-300 hover:border-gsc-blue hover:shadow-[0_4px_20px_rgba(39,51,173,0.1)] group';

  const cardBody = (
    <>
      <div className="relative">
        <CardImage src={image} fallback={FALLBACK_IMAGE} alt={title} />
        <span
          className={`absolute top-4 left-4 inline-block px-3 py-1 rounded-full text-xs font-inter font-medium text-white shadow-sm ${badgeColors[type] || 'bg-gsc-blue'}`}
        >
          {type}
        </span>
      </div>
      <div className="flex flex-col flex-1 p-6">
        <h4 className="text-base font-montserrat font-bold text-gsc-blue uppercase mb-2 leading-snug">{title}</h4>
        <p className="text-sm text-gsc-medium-gray font-inter mb-1">{organization}</p>
        <p className="text-sm text-gsc-orange font-inter font-semibold mb-3">{deadline}</p>
        <p className="text-sm text-gsc-medium-gray font-inter mb-4 line-clamp-3">{description}</p>
        <div className="mt-auto flex items-center gap-2 text-gsc-blue font-montserrat font-bold text-sm group-hover:gap-3 transition-all duration-300">
          <span>Learn More</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </>
  );

  if (slug) {
    return (
      <Link to={`/opportunities/${slug}`} className={`${cardClasses} cursor-pointer`}>
        {cardBody}
      </Link>
    );
  }

  if (link) {
    return (
      <a href={link} target="_blank" rel="noopener noreferrer" className={`${cardClasses} cursor-pointer`}>
        {cardBody}
      </a>
    );
  }

  return <div className={`${cardClasses} cursor-default`}>{cardBody}</div>;
}
