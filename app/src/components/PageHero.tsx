import { motion } from 'framer-motion';

interface PageHeroProps {
  breadcrumb: string;
  title: string;
  subtitle: string;
  bgImage: string;
  height?: string;
}

export default function PageHero({ breadcrumb, title, subtitle, bgImage, height = '50vh' }: PageHeroProps) {
  return (
    <section
      className="relative w-full flex items-center justify-center overflow-hidden"
      style={{ minHeight: height }}
    >
      <div
        className="absolute inset-0 bg-cover bg-center z-[1]"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/50 to-black/40 z-[2]" />
      <div className="relative z-[3] text-center px-6 py-20 max-w-3xl">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-sm text-white/70 font-inter mb-4"
        >
          {breadcrumb}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-4xl md:text-5xl lg:text-6xl font-montserrat font-bold text-white uppercase leading-tight mb-4"
          style={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}
        >
          {title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="text-lg text-white/85 font-inter max-w-2xl mx-auto"
        >
          {subtitle}
        </motion.p>
      </div>
    </section>
  );
}
