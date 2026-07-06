import PageHero from '@/components/PageHero';
import ScrollReveal from '@/components/ScrollReveal';
import CTABanner from '@/components/CTABanner';
import {
  Award, FileCheck, Building2, PenTool,
  Globe, Plane, Bed,
  Briefcase, FileEdit, MessageSquare,
  Search, Feather, SpellCheck,
  Check
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ServiceItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

interface ServiceSectionProps {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  image: string;
  items: ServiceItem[];
  reversed?: boolean;
}

function ServiceSection({ id, eyebrow, heading, description, image, items, reversed }: ServiceSectionProps) {
  return (
    <section id={id} className={`w-full py-20 px-6 ${reversed ? 'bg-gsc-light-blue' : 'bg-white'}`}>
      <div className="max-w-[1140px] mx-auto">
        <div className="mb-10">
          <p className="text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange mb-2">{eyebrow}</p>
          <h2 className="text-3xl md:text-4xl font-montserrat font-bold text-gsc-blue uppercase leading-tight mb-4">
            {heading}
          </h2>
          <p className="text-lg text-gsc-dark-gray font-inter max-w-2xl leading-relaxed">
            {description}
          </p>
        </div>
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-10 items-center ${reversed ? 'lg:flex-row-reverse' : ''}`}>
          {!reversed && (
            <ScrollReveal direction="left">
              <img src={image} alt={heading} width={800} height={450} className="w-full rounded-2xl object-cover aspect-video" loading="lazy" decoding="async" />
            </ScrollReveal>
          )}
          <ScrollReveal direction={reversed ? 'left' : 'right'}>
            <div className="divide-y divide-gsc-border-gray">
              {items.map((item, i) => (
                <div key={i} className="flex items-start gap-4 py-5">
                  <div className="w-12 h-12 rounded-full bg-gsc-light-blue flex items-center justify-center shrink-0">
                    <item.icon className="w-6 h-6 text-gsc-blue" />
                  </div>
                  <div>
                    <h4 className="text-sm font-montserrat font-bold text-gsc-blue uppercase mb-1">{item.title}</h4>
                    <p className="text-sm text-gsc-medium-gray font-inter leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>
          {reversed && (
            <ScrollReveal direction="right">
              <img src={image} alt={heading} width={800} height={450} className="w-full rounded-2xl object-cover aspect-video" loading="lazy" decoding="async" />
            </ScrollReveal>
          )}
        </div>
      </div>
    </section>
  );
}

const educationItems: ServiceItem[] = [
  { icon: Award, title: 'Scholarship Assistance', description: 'We identify relevant scholarships worldwide and assist with complete application preparation, including essays and documentation.' },
  { icon: FileCheck, title: 'Admissions Processing', description: 'End-to-end support for university applications, document preparation, submission tracking, and follow-up.' },
  { icon: Building2, title: 'University Selection', description: 'Personalized university recommendations based on your academic profile, budget, career goals, and preferred location.' },
  { icon: PenTool, title: 'SOP & CV Support', description: 'Professional writing and editing services for Statements of Purpose, personal essays, and academic CVs.' },
];

const travelItems: ServiceItem[] = [
  { icon: Globe, title: 'Visa Guidance', description: 'Expert assistance with all types of visa applications — student, work, tourist, and business visas. We ensure accurate documentation and prepare you for interviews.' },
  { icon: Plane, title: 'Flight Ticket Booking', description: 'Access to competitive airfares and flexible booking options. We find the best routes and prices for your destination.' },
  { icon: Bed, title: 'Hostel & Accommodation Booking', description: 'Safe, affordable accommodation options near your university or workplace. We verify all listings for quality and security.' },
];

const careerItems: ServiceItem[] = [
  { icon: Briefcase, title: 'Job Application Support', description: 'We help you identify suitable job opportunities, tailor your applications, and track submissions to maximize your chances of success.' },
  { icon: FileEdit, title: 'CV Revamp & Optimization', description: 'Professional CV rewriting and formatting to highlight your strengths and meet international standards. ATS-friendly designs.' },
  { icon: MessageSquare, title: 'Interview Preparation', description: 'Mock interviews, feedback sessions, and coaching to help you ace any interview — from behavioral to technical rounds.' },
];

const academicItems: ServiceItem[] = [
  { icon: Search, title: 'Research Assistance', description: 'Guidance on research design, methodology, data analysis, and literature review. Our experts cover all academic disciplines.' },
  { icon: Feather, title: 'Academic Writing', description: 'Professional support for essays, research papers, theses, and dissertations. We help with structure, argumentation, and clarity.' },
  { icon: SpellCheck, title: 'Editing & Proofreading', description: 'Thorough editing for grammar, style, formatting, and consistency. We ensure your work meets the highest academic standards.' },
];

const logisticsFeatures = [
  'Express document delivery',
  'Package tracking system',
  'Customs clearance support',
  'Door-to-door service',
];

export default function Services() {
  return (
    <>
      <PageHero
        breadcrumb="Home / Our Services"
        title="Our Services"
        subtitle="Comprehensive solutions for education, travel, career, and academic success."
        bgImage="/assets/services-hero.jpg"
        height="45vh"
      />

      <ServiceSection
        id="education"
        eyebrow="Service Category"
        heading="Education Services"
        description="From scholarship applications to university admissions, we provide end-to-end support to help you achieve your academic dreams abroad."
        image="/assets/services/Education Services.jpg"
        items={educationItems}
      />

      <ServiceSection
        id="travel"
        eyebrow="Service Category"
        heading="Travel Services"
        description="Hassle-free travel support including visa guidance, flight booking, and accommodation arrangements."
        image="/assets/services/Travel Services.jpg"
        items={travelItems}
        reversed
      />

      <ServiceSection
        id="career"
        eyebrow="Service Category"
        heading="Career Services"
        description="Accelerate your professional growth with our career support services, from CV optimization to interview coaching."
        image="/assets/services/Career Services.jpg"
        items={careerItems}
      />

      <ServiceSection
        id="academic"
        eyebrow="Service Category"
        heading="Academic Support"
        description="Expert assistance with research, academic writing, and editing to help you excel in your studies."
        image="/assets/services/Academic Support.jpg"
        items={academicItems}
        reversed
      />

      {/* Logistics */}
      <section id="logistics" className="w-full py-20 px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <ScrollReveal direction="left">
              <div>
                <p className="text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange mb-2">Service Category</p>
                <h2 className="text-3xl md:text-4xl font-montserrat font-bold text-gsc-blue uppercase leading-tight mb-4">
                  Logistics & Shipping
                </h2>
                <p className="text-lg text-gsc-dark-gray font-inter leading-relaxed mb-6">
                  We provide secure and efficient shipping services for all your international logistics needs. Whether it's important documents, personal items, or commercial goods, we ensure safe and timely delivery to any destination worldwide.
                </p>
                <div className="space-y-3">
                  {logisticsFeatures.map((f) => (
                    <div key={f} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-gsc-orange flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-base text-gsc-dark-gray font-inter">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal direction="right">
              <img src="/assets/services/Logistics.jpg" alt="Logistics Services" width={800} height={450} className="w-full rounded-2xl object-cover aspect-video" loading="lazy" decoding="async" />
            </ScrollReveal>
          </div>
        </div>
      </section>

      <CTABanner
        heading="Not Sure Which Service You Need?"
        description="Book a free consultation and our experts will recommend the best services for your goals."
        buttonText="Book Free Consultation"
        buttonLink="/contact"
      />
    </>
  );
}
