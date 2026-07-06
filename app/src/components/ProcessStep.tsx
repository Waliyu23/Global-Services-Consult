import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface ProcessStepProps {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  delay: number;
}

export default function ProcessStep({ number, title, description, icon: Icon, delay }: ProcessStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className="text-center relative"
    >
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gsc-blue flex items-center justify-center text-white relative z-10">
        <Icon className="w-7 h-7" />
      </div>
      <div className="w-8 h-8 mx-auto -mt-12 mb-4 rounded-full bg-gsc-orange flex items-center justify-center text-white text-xs font-montserrat font-bold relative z-20 -mr-10 ml-auto">
        {number}
      </div>
      <h4 className="text-sm font-montserrat font-semibold text-gsc-blue uppercase mb-2">{title}</h4>
      <p className="text-sm text-gsc-medium-gray font-inter leading-relaxed max-w-[240px] mx-auto">{description}</p>
    </motion.div>
  );
}
