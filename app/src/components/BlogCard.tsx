import { Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import CardImage from '@/components/CardImage';

/** Shown when a post has no cover image, or its image fails to load. */
const FALLBACK_IMAGE = '/assets/featured-article.jpg';

interface BlogCardProps {
  image: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  link?: string;
  slug?: string;
}

export default function BlogCard({ image, category, title, excerpt, date, link, slug }: BlogCardProps) {
  const cardClasses = 'bg-white border border-gsc-border-gray rounded-2xl overflow-hidden transition-all duration-300 hover:border-gsc-blue hover:shadow-[0_4px_20px_rgba(39,51,173,0.1)] group flex flex-col h-full';

  const cardBody = (
    <>
      <CardImage src={image} fallback={FALLBACK_IMAGE} alt={title} />
      <div className="p-6">
        <p className="text-xs font-inter font-medium text-gsc-orange uppercase tracking-wide mb-2">{category}</p>
        <h4 className="text-base font-montserrat font-bold text-gsc-blue uppercase mb-2 line-clamp-2 leading-snug">{title}</h4>
        <p className="text-sm text-gsc-medium-gray font-inter mb-4 line-clamp-3">{excerpt}</p>
        <div className="flex items-center gap-2 text-gsc-medium-gray">
          <Calendar className="w-3.5 h-3.5" />
          <span className="text-xs font-inter">{date}</span>
        </div>
      </div>
    </>
  );

  if (slug) {
    return (
      <Link to={`/resources/${slug}`} className={cardClasses}>
        {cardBody}
      </Link>
    );
  }

  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className={cardClasses}
      >
        {cardBody}
      </a>
    );
  }

  return (
    <div className={`${cardClasses} cursor-default`}>
      {cardBody}
    </div>
  );
}
