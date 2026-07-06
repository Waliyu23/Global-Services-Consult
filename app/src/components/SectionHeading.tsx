import ScrollReveal from './ScrollReveal';

interface SectionHeadingProps {
  eyebrow: string;
  heading: string;
  description?: string;
  align?: 'center' | 'left';
  light?: boolean;
}

export default function SectionHeading({ eyebrow, heading, description, align = 'center', light = false }: SectionHeadingProps) {
  return (
    <ScrollReveal className={`mb-12 ${align === 'center' ? 'text-center' : 'text-left'}`}>
      <p className={`text-xs font-montserrat font-semibold uppercase tracking-[2px] mb-2 ${light ? 'text-gsc-orange' : 'text-gsc-orange'}`}>
        {eyebrow}
      </p>
      <h2 className={`text-3xl md:text-4xl font-montserrat font-bold uppercase leading-tight mb-4 ${light ? 'text-white' : 'text-gsc-blue'}`}>
        {heading}
      </h2>
      {description && (
        <p className={`text-base md:text-lg max-w-xl ${align === 'center' ? 'mx-auto' : ''} leading-relaxed ${light ? 'text-white/80' : 'text-gsc-medium-gray'}`}>
          {description}
        </p>
      )}
    </ScrollReveal>
  );
}
