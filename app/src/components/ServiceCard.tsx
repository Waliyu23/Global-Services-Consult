import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ServiceCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  image?: string;
  details?: string[];
  link?: string;
}

export default function ServiceCard({ icon: Icon, title, description, details = [], link = '/services' }: ServiceCardProps) {
  return (
    <Link
      to={link}
      className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-gsc-border-gray bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gsc-blue hover:shadow-[0_16px_34px_rgba(39,51,173,0.14)]"
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gsc-orange opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gsc-light-blue transition-colors duration-300 group-hover:bg-gsc-blue">
          <Icon className="h-11 w-11 text-gsc-blue transition-colors duration-300 group-hover:text-white" strokeWidth={1.6} />
        </div>
        <div className="h-px flex-1 bg-gsc-border-gray transition-colors duration-300 group-hover:bg-gsc-orange" />
      </div>

      <div className="flex flex-1 flex-col">
        <h3 className="mb-3 text-lg font-montserrat font-bold uppercase leading-snug text-gsc-blue">
          {title}
        </h3>
        <p className="mb-5 text-sm font-inter leading-relaxed text-gsc-medium-gray">
          {description}
        </p>

        {details.length > 0 && (
          <ul className="mb-6 space-y-2">
            {details.slice(0, 2).map((detail) => (
              <li key={detail} className="flex items-center gap-2 text-sm font-inter text-gsc-dark-gray">
                <span className="h-1.5 w-1.5 rounded-full bg-gsc-orange" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center gap-2 border-t border-gsc-border-gray pt-4 text-sm font-montserrat font-bold uppercase text-gsc-blue transition-colors duration-300 group-hover:text-gsc-orange">
          Explore Service
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}
