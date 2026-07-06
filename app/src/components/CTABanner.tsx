import { Link } from 'react-router-dom';
import ScrollReveal from './ScrollReveal';

interface CTABannerProps {
  heading: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  emailInput?: boolean;
}

export default function CTABanner({ heading, description, buttonText, buttonLink, emailInput = false }: CTABannerProps) {
  return (
    <section className="w-full bg-gsc-blue py-20 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <ScrollReveal>
          <h2 className="text-3xl md:text-4xl font-montserrat font-bold text-white uppercase leading-tight mb-5">
            {heading}
          </h2>
        </ScrollReveal>
        <ScrollReveal delay={0.2}>
          <p className="text-lg text-white/90 font-inter mb-8 leading-relaxed">
            {description}
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.4}>
          {emailInput ? (
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center max-w-lg mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full sm:w-80 px-5 py-3.5 rounded-full border border-white/30 bg-white/10 text-white placeholder-white/50 font-inter focus:outline-none focus:ring-2 focus:ring-gsc-orange focus:border-transparent"
              />
              <button className="w-full sm:w-auto px-8 py-3.5 bg-gsc-orange text-white font-montserrat font-bold uppercase text-sm rounded-full hover:bg-[#E0A520] transition-all duration-300">
                {buttonText}
              </button>
            </div>
          ) : (
            <Link
              to={buttonLink}
              className="inline-block px-10 py-4 bg-gsc-orange text-white font-montserrat font-bold uppercase text-base rounded-full hover:bg-[#E0A520] transition-all duration-300"
            >
              {buttonText}
            </Link>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
