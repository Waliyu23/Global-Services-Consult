import { Linkedin, Twitter } from 'lucide-react';

interface TeamCardProps {
  photo: string;
  name: string;
  title: string;
  bio: string;
}

export default function TeamCard({ photo, name, title, bio }: TeamCardProps) {
  return (
    <div className="bg-white border border-gsc-border-gray rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <img src={photo} alt={name} width={400} height={280} className="w-full h-[280px] object-cover object-top" loading="lazy" decoding="async" />
      <div className="p-6">
        <h4 className="text-base font-montserrat font-bold text-gsc-blue uppercase mb-1">{name}</h4>
        <p className="text-sm font-inter font-semibold text-gsc-orange mb-3">{title}</p>
        <p className="text-sm text-gsc-medium-gray font-inter mb-4 line-clamp-3">{bio}</p>
        <div className="flex items-center gap-3">
          <button className="text-gsc-medium-gray hover:text-gsc-blue transition-colors duration-200">
            <Linkedin className="w-4 h-4" />
          </button>
          <button className="text-gsc-medium-gray hover:text-gsc-blue transition-colors duration-200">
            <Twitter className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
