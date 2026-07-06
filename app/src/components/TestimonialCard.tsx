import { Star, Quote } from 'lucide-react';

interface TestimonialCardProps {
  quote: string;
  author: string;
  role: string;
}

export default function TestimonialCard({ quote, author, role }: TestimonialCardProps) {
  return (
    <div className="bg-white border border-gsc-border-gray rounded-2xl p-8 transition-all duration-300 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
      <Quote className="w-8 h-8 text-gsc-orange mb-4" />
      <div className="flex gap-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-4 h-4 text-gsc-orange fill-gsc-orange" />
        ))}
      </div>
      <p className="text-gsc-dark-gray font-inter text-sm leading-relaxed mb-6 italic">"{quote}"</p>
      <div>
        <p className="text-sm font-inter font-semibold text-gsc-blue">{author}</p>
        <p className="text-xs text-gsc-medium-gray font-inter">{role}</p>
      </div>
    </div>
  );
}
