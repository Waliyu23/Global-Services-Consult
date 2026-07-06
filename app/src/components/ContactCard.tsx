import type { LucideIcon } from 'lucide-react';

interface ContactCardProps {
  icon: LucideIcon;
  title: string;
  detail: string;
  cta: string;
  href: string;
  iconBg?: string;
  iconColor?: string;
}

export default function ContactCard({ icon: Icon, title, detail, cta, href, iconBg = 'bg-gsc-light-blue', iconColor = 'text-gsc-blue' }: ContactCardProps) {
  return (
    <div className="bg-white border border-gsc-border-gray rounded-2xl p-8 text-center transition-all duration-300 hover:border-gsc-blue hover:shadow-[0_4px_20px_rgba(39,51,173,0.1)]">
      <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${iconBg} flex items-center justify-center`}>
        <Icon className={`w-8 h-8 ${iconColor}`} />
      </div>
      <h4 className="text-base font-montserrat font-bold text-gsc-blue uppercase mb-2">{title}</h4>
      <p className="text-sm text-gsc-medium-gray font-inter mb-4">{detail}</p>
      <a
        href={href}
        className="inline-block px-5 py-2 border-2 border-gsc-blue text-gsc-blue font-montserrat font-bold uppercase text-xs rounded-full hover:bg-gsc-blue hover:text-white transition-all duration-300"
      >
        {cta}
      </a>
    </div>
  );
}
