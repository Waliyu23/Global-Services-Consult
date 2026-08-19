import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GraduationCap, Plane, Briefcase, BookOpen, Truck,
  Calendar, FileEdit, Handshake, Trophy,
  ChevronDown, ArrowRight,
  Facebook, Instagram, Linkedin, Youtube, MessageCircle, Phone, Send, Music2
} from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import ScrollReveal from '@/components/ScrollReveal';
import ServiceCard from '@/components/ServiceCard';
import TestimonialCard from '@/components/TestimonialCard';
import StatCard from '@/components/StatCard';
import ProcessStep from '@/components/ProcessStep';
import FAQItem from '@/components/FAQItem';
import CTABanner from '@/components/CTABanner';
import OpportunityCard from '@/components/OpportunityCard';
import { opportunities } from '@/data/opportunities';
import { getWordPressOpportunities } from '@/lib/wordpress';

const services = [
  {
    icon: GraduationCap,
    title: 'Education Services',
    description: 'Scholarships, admissions processing, university selection, and SOP/CV support to help you study abroad.',
    image: '/assets/services/Education Services.jpg',
    details: ['Scholarship matching', 'Admission applications', 'SOP and CV support'],
    link: '/services#education',
  },
  {
    icon: Plane,
    title: 'Travel Services',
    description: 'Visa guidance, flight ticket booking, and hostel booking for seamless international travel.',
    image: '/assets/services/Travel Services.jpg',
    details: ['Visa documentation', 'Flight booking', 'Accommodation support'],
    link: '/services#travel',
  },
  {
    icon: Briefcase,
    title: 'Career Services',
    description: 'Job applications, CV revamp, and interview preparation to advance your professional career.',
    image: '/assets/services/Career Services.jpg',
    details: ['Job application support', 'CV optimization', 'Interview coaching'],
    link: '/services#career',
  },
  {
    icon: BookOpen,
    title: 'Academic Support',
    description: 'Research assistance, academic writing, and professional editing services for students and scholars.',
    image: '/assets/services/Academic Support.jpg',
    details: ['Research guidance', 'Academic writing', 'Editing and proofreading'],
    link: '/services#academic',
  },
  {
    icon: Truck,
    title: 'Logistics',
    description: 'Reliable shipping services for documents, packages, and goods across international borders.',
    image: '/assets/services/Logistics.jpg',
    details: ['Document delivery', 'Package tracking', 'Customs support'],
    link: '/services#logistics',
  },
];

const stats = [
  { number: 2000, suffix: '+', label: 'Students Assisted' },
  { number: 50, suffix: '+', label: 'Partner Universities' },
  { number: 98, suffix: '%', label: 'Visa Success Rate' },
  { number: 6, suffix: '+', label: 'Years of Experience' },
];

const processSteps = [
  { number: '01', title: 'Book a Free Consultation', description: 'Schedule a call with our experts to discuss your goals and explore the best options for you.', icon: Calendar },
  { number: '02', title: 'Get a Personalized Plan', description: 'We create a tailored roadmap based on your profile, goals, and timeline.', icon: FileEdit },
  { number: '03', title: 'We Handle the Process', description: 'Our team manages applications, documentation, and follow-ups on your behalf.', icon: Handshake },
  { number: '04', title: 'Achieve Your Goals', description: 'Celebrate your success — admission, visa, job, or scholarship secured!', icon: Trophy },
];

const topDestinations = [
  {
    country: 'Canada',
    flag: '/assets/top%20destinations/Flag-Canada.webp',
    description: 'World-class universities, strong post-study pathways, and welcoming student communities.',
  },
  {
    country: 'United States',
    flag: '/assets/top%20destinations/usa.png',
    description: 'Flexible programs, leading research institutions, and broad scholarship opportunities.',
  },
  {
    country: 'United Kingdom',
    flag: '/assets/top%20destinations/uk.svg',
    description: 'Globally respected degrees, shorter study routes, and rich academic traditions.',
  },
  {
    country: 'Malaysia',
    flag: '/assets/top%20destinations/malaysi.webp',
    description: 'Affordable tuition, international campuses, and a vibrant multicultural student life.',
  },
  {
    country: 'Saudi Arabia',
    flag: '/assets/top%20destinations/saudi%20arabia%20flag.webp',
    description: 'Expanding universities, competitive scholarships, and modern learning environments.',
  },
  {
    country: 'Germany',
    flag: '/assets/top%20destinations/germany.svg',
    description: 'Excellent public universities, career-focused programs, and strong industry links.',
  },
];

const testimonials = [
  { quote: 'GSC made my dream of studying in the UK a reality. From scholarship application to visa approval, they handled everything professionally. I couldn\'t have done it without them!', author: 'Amina Hassan', role: 'Scholarship Recipient, University of Manchester' },
  { quote: 'The team at GSC helped me secure a fully-funded research fellowship in Germany. Their attention to detail and personalized support made all the difference.', author: 'Dr. James Osei', role: 'Research Fellow, Max Planck Institute' },
  { quote: 'I was struggling with my visa application until I found GSC. They guided me through every step, and my visa was approved within two weeks. Highly recommended!', author: 'Priya Sharma', role: 'Travel & Education Client' },
];

const socialMediaItems = [
  {
    icon: Facebook,
    href: 'https://www.facebook.com/share/1CaU744Mmr/?mibextid=wwXIfr',
    label: 'Facebook',
    color: 'bg-[#1877F2] text-white',
    size: 'h-14 w-14',
    style: { top: '14%', left: '16%', transform: 'translate(-50%, -50%)' },
  },
  {
    icon: MessageCircle,
    href: 'https://whatsapp.com/channel/0029Vb6F4LC3AzNUg7g6KP0j',
    label: 'WhatsApp',
    color: 'bg-[#25D366] text-white',
    size: 'h-16 w-16',
    style: { top: '16%', left: '80%', transform: 'translate(-50%, -50%)' },
  },
  {
    icon: Linkedin,
    href: 'https://www.linkedin.com/company/worldwidestudies-info/',
    label: 'LinkedIn',
    color: 'bg-[#0A66C2] text-white',
    size: 'h-12 w-12',
    style: { top: '18%', left: '52%', transform: 'translate(-50%, -50%)' },
  },
  {
    icon: Phone,
    href: 'tel:+233248144340',
    label: 'Call',
    color: 'bg-[#8B5CF6] text-white',
    size: 'h-12 w-12',
    style: { top: '52%', left: '18%', transform: 'translate(-50%, -50%)' },
  },
  {
    icon: Send,
    href: 'https://t.me/+kozmbtmyNJI5YWI0',
    label: 'Telegram',
    color: 'bg-[#0088CC] text-white',
    size: 'h-12 w-12',
    style: { top: '52%', left: '82%', transform: 'translate(-50%, -50%)' },
  },
  {
    icon: Youtube,
    href: 'https://youtube.com/@globalservicesconsult?si=fuiW4EJyzyrhIm4X',
    label: 'YouTube',
    color: 'bg-[#FF0000] text-white',
    size: 'h-20 w-20',
    style: { top: '78%', left: '28%', transform: 'translate(-50%, -50%)' },
  },
  {
    icon: Instagram,
    href: 'https://www.instagram.com/global_services_consult_?igsh=MWI5Ymk4OWxpNXBkMQ%3D%3D&utm_source=qr',
    label: 'Instagram',
    color: 'bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white',
    size: 'h-14 w-14',
    style: { top: '82%', left: '70%', transform: 'translate(-50%, -50%)' },
  },
  {
    icon: Music2,
    href: 'https://www.tiktok.com/@globalservicesconsult?is_from_webapp=1&sender_device=pc',
    label: 'TikTok',
    color: 'bg-[#000000] text-white',
    size: 'h-12 w-12',
    style: { top: '86%', left: '50%', transform: 'translate(-50%, -50%)' },
  },
];

const faqs = [
  { question: 'What services does Global Services Consult offer?', answer: 'We offer comprehensive services across five categories: Education Services (scholarships, admissions, university selection, SOP/CV help), Travel Services (visa guidance, flight booking, hostel booking), Career Services (job applications, CV revamp, interview prep), Academic Support (research assistance, academic writing, editing), and Logistics (shipping services).' },
  { question: 'How do I get started with GSC?', answer: 'Getting started is easy! Simply book a free consultation through our website or contact us via WhatsApp. Our team will assess your needs and create a personalized plan tailored to your goals.' },
  { question: 'What is your visa success rate?', answer: 'We are proud to maintain a 98% visa success rate. Our experienced team ensures all documentation is accurate and complete before submission, and we provide thorough preparation for visa interviews.' },
  { question: 'Do you offer scholarship assistance?', answer: 'Yes! We help students identify and apply for scholarships worldwide. Our team assists with scholarship research, application preparation, essay writing, and documentation to maximize your chances of success.' },
  { question: 'How long does the application process take?', answer: 'The timeline varies depending on the service. University admissions typically take 4-8 weeks, visa processing 2-6 weeks, and scholarship applications 6-12 weeks. We keep you updated at every stage.' },
  { question: 'Are there any hidden fees?', answer: 'No hidden fees at all. We provide a transparent pricing structure upfront. All costs are clearly outlined in your personalized plan before we begin any work.' },
];

export default function Home() {
  const [featuredOpportunities, setFeaturedOpportunities] = useState(opportunities.slice(0, 3));
  const [opportunityStatus, setOpportunityStatus] = useState<'loading' | 'live' | 'fallback'>('loading');
  const [activeService, setActiveService] = useState(0);
  const [slidePosition, setSlidePosition] = useState(0);
  const [isResettingSlide, setIsResettingSlide] = useState(false);
  const heroSlides = [...services, services[0]];

  useEffect(() => {
    const timer = window.setInterval(() => {
      showNextService();
    }, 6500);

    return () => window.clearInterval(timer);
  }, []);

  const showNextService = () => {
    setIsResettingSlide(false);
    setActiveService((current) => (current + 1) % services.length);
    setSlidePosition((current) => current + 1);
  };

  const handleHeroSlideEnd = () => {
    if (slidePosition !== services.length) {
      return;
    }

    setIsResettingSlide(true);
    window.requestAnimationFrame(() => {
      setSlidePosition(0);
      window.requestAnimationFrame(() => {
        setIsResettingSlide(false);
      });
    });
  };

  useEffect(() => {
    let isMounted = true;

    const loadFeaturedOpportunities = async () => {
      const items = await getWordPressOpportunities();
      if (!isMounted) {
        return;
      }

      const isFallback = items === opportunities;
      setFeaturedOpportunities((isFallback ? opportunities : items).slice(0, 3));
      setOpportunityStatus(isFallback ? 'fallback' : 'live');
    };

    void loadFeaturedOpportunities();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative w-full min-h-screen overflow-hidden flex items-center">
        <div className="absolute inset-0 z-[1] overflow-hidden">
          <div
            className={`flex h-full ${isResettingSlide ? '' : 'transition-transform duration-1000 ease-out'}`}
            style={{ transform: `translateX(-${slidePosition * 100}%)` }}
            onTransitionEnd={handleHeroSlideEnd}
          >
          {heroSlides.map((service, index) => {
            const realIndex = index % services.length;
            const isVisibleSlide = slidePosition === index || (slidePosition === services.length && index === services.length);

            return (
            <div
              key={`${service.title}-${index}`}
              className="h-full min-w-full"
              aria-hidden={activeService !== realIndex}
            >
              <img
                src={service.image}
                alt=""
                width={1600}
                height={900}
                className={`h-full w-full object-cover ${isVisibleSlide ? 'hero-image-zoom' : ''}`}
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
            </div>
            );
          })}
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20 z-[2]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent z-[2]" />

        <div className="relative z-[3] w-full px-6 py-28 md:py-32">
          <div className="mx-auto max-w-[1140px]">
            <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-sm font-inter font-medium uppercase tracking-[2px] text-gsc-orange mb-4"
          >
            Welcome to Global Services Consult
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-4xl md:text-5xl lg:text-6xl font-montserrat font-bold text-white uppercase leading-tight mb-5"
            style={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}
          >
            {services[activeService].title}
          </motion.h1>
          <motion.p
            key={services[activeService].description}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="text-lg md:text-xl text-white/90 font-inter max-w-2xl mb-7 leading-relaxed"
          >
            {services[activeService].description}
          </motion.p>
          <motion.div
            key={services[activeService].title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.55 }}
            className="mb-8 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {services[activeService].details.map((detail) => (
              <div
                key={detail}
                className="border-l-2 border-gsc-orange bg-white/10 px-4 py-3 backdrop-blur-sm"
              >
                <p className="text-sm font-inter font-semibold text-white">{detail}</p>
              </div>
            ))}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              to={services[activeService].link}
              className="px-10 py-4 bg-gsc-orange text-white font-montserrat font-bold uppercase text-sm rounded-full hover:bg-[#E0A520] transition-all duration-300"
            >
              View Service
            </Link>
            <Link
              to="/contact"
              className="px-10 py-4 border-2 border-white text-white font-montserrat font-bold uppercase text-sm rounded-full hover:bg-white hover:text-gsc-blue transition-all duration-300"
            >
              Book Appointment
            </Link>
          </motion.div>
            </div>
          </div>
        </div>


        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[3]"
        >
          <ChevronDown className="w-8 h-8 text-white/70" />
        </motion.div>
      </section>

      {/* Services Overview */}
      <section className="w-full py-20 px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <SectionHeading
            eyebrow="What We Offer"
            heading="Our Services"
            description="Comprehensive support for your education, travel, career, and academic goals — all in one place."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, i) => (
              <ScrollReveal key={service.title} delay={i * 0.15}>
                <ServiceCard {...service} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose GSC */}
      <section className="w-full py-20 px-6">
        <div className="max-w-[1140px] mx-auto bg-gsc-light-blue rounded-2xl p-8 md:p-16">
          <SectionHeading
            eyebrow="Why Global Services Consult"
            heading="Your Trusted Partner for Global Success"
            description="With years of experience and thousands of success stories, we are committed to making your dreams a reality."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <ScrollReveal direction="left">
              <img
                src="/assets/why-choose.PNG"
                alt="Why Choose GSC"
                className="w-full rounded-2xl object-cover aspect-[4/3]"
              />
            </ScrollReveal>
            <div className="grid grid-cols-2 gap-8">
              {stats.map((stat, i) => (
                <ScrollReveal key={stat.label} delay={i * 0.2}>
                  <StatCard {...stat} />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Process */}
      <section className="w-full py-20 px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <SectionHeading
            eyebrow="How It Works"
            heading="Your Journey With GSC"
            description="A simple, proven process to take you from where you are to where you want to be."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {processSteps.map((step, i) => (
              <ProcessStep key={step.number} {...step} delay={i * 0.2} />
            ))}
          </div>
        </div>
      </section>

      {/* Top Study Destinations */}
      <section className="w-full py-20 px-6 bg-gsc-light-gray">
        <div className="max-w-[1140px] mx-auto">
          <SectionHeading
            eyebrow="Study Abroad"
            heading="Top Study Destinations"
            description="Explore popular countries where we help students find the right programs, prepare applications, and plan their next move."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topDestinations.map((destination, i) => (
              <ScrollReveal key={destination.country} delay={i * 0.1}>
                <div className="h-full rounded-lg border border-gsc-border-gray bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gsc-blue hover:shadow-[0_8px_24px_rgba(39,51,173,0.1)]">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-gsc-border-gray bg-white">
                    <img
                      src={destination.flag}
                      alt={`${destination.country} flag`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <h3 className="mb-3 text-xl font-montserrat font-bold uppercase text-gsc-blue">
                    {destination.country}
                  </h3>
                  <p className="text-sm font-inter leading-relaxed text-gsc-medium-gray">
                    {destination.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="w-full py-20 px-6 bg-gsc-light-blue">
        <div className="max-w-[1140px] mx-auto">
          <SectionHeading
            eyebrow="Success Stories"
            heading="What Our Clients Say"
            description="Real stories from real people whose lives we've helped transform."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <ScrollReveal key={t.author} delay={i * 0.15}>
                <TestimonialCard {...t} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="w-full py-20 px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 gap-4">
            <div className="text-left">
              <p className="text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange mb-2">Latest Opportunities</p>
              <h2 className="text-3xl md:text-4xl font-montserrat font-bold text-gsc-blue uppercase leading-tight mb-4">
                Featured Programs & Scholarships
              </h2>
              <p className="text-base text-gsc-medium-gray font-inter max-w-xl leading-relaxed">
                Handpicked opportunities updated regularly to help you stay ahead.
              </p>
              {opportunityStatus === 'loading' && (
                <p className="text-sm text-gsc-medium-gray font-inter mt-2">
                  Syncing opportunities from WordPress...
                </p>
              )}
              {opportunityStatus === 'fallback' && (
                <p className="text-sm text-gsc-orange font-inter mt-2">
                  Showing fallback opportunities because WordPress is not reachable.
                </p>
              )}
            </div>
            <Link
              to="/opportunities"
              className="shrink-0 flex items-center gap-2 text-sm font-montserrat font-bold text-gsc-blue hover:text-gsc-orange transition-colors duration-300"
            >
              View All Opportunities <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredOpportunities.map((opp, i) => (
              <ScrollReveal key={opp.id} delay={i * 0.15}>
                <OpportunityCard {...opp} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* removed duplicate social section (kept the moved copy before FAQ) */}

      {/* FAQ */}
      <section className="w-full py-20 px-6 bg-gsc-light-blue">
        <div className="max-w-[800px] mx-auto">
          <SectionHeading
            eyebrow="Got Questions?"
            heading="Frequently Asked Questions"
            description="Find answers to the most common questions about our services."
          />
          <div>
            {faqs.map((faq, i) => (
              <FAQItem key={i} question={faq.question} answer={faq.answer} delay={i * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* Social Media Section */}
      <section className="w-full py-20 px-6 bg-[#f8fafc]">
        <div className="mx-auto max-w-[1140px]">
          <div className="mb-12 text-center">
            <p className="mb-3 text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange">Stay Connected</p>
            <h2 className="mb-4 text-3xl md:text-4xl font-montserrat font-bold uppercase text-gsc-blue leading-tight">
              Join Our Social Media Community
            </h2>
            <p className="mx-auto mb-8 max-w-3xl text-base text-gsc-medium-gray font-inter leading-relaxed">
              Follow us across your favorite platforms for updates, travel tips, scholarship news, and fast support. Tap any icon to connect instantly.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="flex items-center justify-center">
              <img
                src="/social.jpg"
                alt="Social media community"
                width={700}
                height={620}
                className="h-full w-full max-w-full rounded-[2rem] object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="relative min-h-[620px] overflow-visible">
              <span className="absolute top-[-4%] left-[18%] h-44 w-44 rounded-full bg-[#eef7ff] opacity-70 blur-3xl" />
              <span className="absolute top-[12%] right-[-6%] h-36 w-36 rounded-full bg-[#fff7e6] opacity-70 blur-3xl" />
              <span className="absolute bottom-[-6%] left-[10%] h-48 w-48 rounded-full bg-[#e8f7ee] opacity-70 blur-3xl" />
              <span className="absolute bottom-[10%] right-[22%] h-32 w-32 rounded-full bg-[#fbe7ef] opacity-70 blur-3xl" />
              <div className="absolute inset-0">
                {socialMediaItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className={`${item.size} ${item.color} absolute flex items-center justify-center rounded-full shadow-[0_16px_40px_rgba(15,23,42,0.18)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_18px_60px_rgba(15,23,42,0.22)]`}
                      style={{ ...item.style, position: 'absolute' }}
                    >
                      <Icon className={item.label === 'YouTube' ? 'h-8 w-8' : 'h-6 w-6'} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <a
              href="https://linktr.ee/worldwidestudies2"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-gsc-orange px-8 py-3 text-sm font-montserrat font-bold uppercase text-white transition-all duration-300 hover:bg-[#E0A520]"
            >
              Follow Us
            </a>
          </div>
        </div>
      </section>

      {/* YouTube Channel */}
      <section className="w-full bg-white px-6 py-16">
        <div className="mx-auto grid max-w-[1140px] items-center gap-10 rounded-3xl bg-[#fff5f5] px-6 py-10 sm:px-10 lg:grid-cols-2">
          <div>
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF0000] text-white shadow-[0_12px_30px_rgba(255,0,0,0.22)]">
              <Youtube className="h-8 w-8" aria-hidden="true" />
            </div>
            <p className="mb-2 text-xs font-montserrat font-semibold uppercase tracking-[2px] text-[#FF0000]">GSC on YouTube</p>
            <h2 className="mb-3 text-2xl font-montserrat font-bold uppercase leading-tight text-gsc-blue md:text-3xl">
              Latest From Our Channel
            </h2>
            <p className="mb-6 font-inter text-base leading-relaxed text-gsc-medium-gray">
              Watch our newest education, travel, career, and scholarship content right here. The player updates automatically when a new video is published.
            </p>
            <a
              href="https://www.youtube.com/@globalservicesconsult?sub_confirmation=1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF0000] px-6 py-3 text-sm font-montserrat font-bold uppercase text-white transition-colors duration-300 hover:bg-[#cc0000]"
            >
              <Youtube className="h-4 w-4" /> Subscribe on YouTube
            </a>
          </div>
          <div className="overflow-hidden rounded-2xl bg-black shadow-[0_16px_40px_rgba(15,23,42,0.18)]">
            <iframe
              className="aspect-video w-full"
              src="https://www.youtube.com/embed?listType=playlist&list=UUtUW3yS-aJpJeC-6pj5xJJg"
              title="Latest video from Global Services Consult"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* Sponsorship */}
      <section className="w-full bg-gsc-light-blue px-6 py-14">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-center gap-6 text-center sm:flex-row sm:text-left">
          <a
            href="https://worldwidestudies.info/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit WorldwideStudies.info"
            className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full transition-transform duration-300 hover:scale-105"
          >
            <img
              src="/partnership/wws..jpeg"
              alt="WorldwideStudies.info"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </a>
          <div>
            <p className="mb-2 text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange">Our Sponsor</p>
            <a
              href="https://worldwidestudies.info/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xl font-montserrat font-bold uppercase leading-tight text-gsc-blue transition-colors hover:text-gsc-orange sm:text-2xl"
            >
              Powered by WorldwideStudies.info
            </a>
            <p className="mt-2 max-w-2xl font-inter text-sm leading-relaxed text-gsc-medium-gray">
              Global Services Consult is proudly powered by WorldwideStudies.info, connecting students with global education opportunities.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <CTABanner
        heading="Ready to Start Your Global Journey?"
        description="Book a free consultation today and let our experts guide you toward your dreams."
        buttonText="Book a Free Consultation"
        buttonLink="/contact"
      />
    </>
  );
}
