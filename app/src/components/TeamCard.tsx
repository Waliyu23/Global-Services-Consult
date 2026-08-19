import { useState } from 'react';
import { Linkedin, Twitter } from 'lucide-react';

interface TeamCardProps {
  photo: string;
  name: string;
  title: string;
  bio: string;
  country?: string;
  flag?: string;
}

export default function TeamCard({ photo, name, title, bio, country, flag }: TeamCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white border border-gsc-border-gray rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <img src={photo} alt={name} width={400} height={280} className="w-full h-[280px] object-cover object-top" loading="lazy" decoding="async" />
      <div className="p-6">
        <h4 className="text-base font-montserrat font-bold text-gsc-blue uppercase mb-1">{name}</h4>
        <p className="mb-3 text-sm font-inter font-semibold text-gsc-orange">
          {title}
          {flag && country && (
            <span className="ml-1" role="img" aria-label={`${country} flag`}>
              , {flag} {country}
            </span>
          )}
        </p>
        <p className={`text-sm text-gsc-medium-gray font-inter mb-4 ${isExpanded ? '' : 'line-clamp-3'}`}>
          {bio}
        </p>

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="mb-4 inline-flex items-center text-sm font-semibold text-gsc-blue hover:text-gsc-orange transition-colors duration-200"
          aria-expanded={isExpanded}
        >
          {isExpanded ? 'Hide profile' : 'View profile'}
        </button>

        <div className="flex items-center gap-3">
          <button className="text-gsc-medium-gray hover:text-gsc-blue transition-colors duration-200" aria-label={`View ${name} LinkedIn`}>
            <Linkedin className="w-4 h-4" />
          </button>
          <button className="text-gsc-medium-gray hover:text-gsc-blue transition-colors duration-200" aria-label={`View ${name} Twitter`}>
            <Twitter className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
