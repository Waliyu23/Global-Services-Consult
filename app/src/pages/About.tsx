import PageHero from '@/components/PageHero';
import SectionHeading from '@/components/SectionHeading';
import ScrollReveal from '@/components/ScrollReveal';
import TeamCard from '@/components/TeamCard';
import TestimonialCard from '@/components/TestimonialCard';
import CTABanner from '@/components/CTABanner';
import { Check } from 'lucide-react';

const teamMembers = [
  { photo: '/assets/team/1.jpg', name: 'Mr. Abass Awudu', title: 'Founder & Managing Director', bio: 'A fully funded scholarship recipient in Malaysia with a Master’s in Technology Education and over five years of international travel experience. He is an expert in Resume, SOP, and Cover Letter writing and served as a former SRC Executive for Students’ Welfare at Albukhary International University (2023/24), Malaysia.' },
  { photo: '/assets/team/2.jpg', name: 'Mr. Khalid Abdussamii', title: 'Director, Research & Innovation', bio: 'A Bachelor’s degree professional at Albukhary International University, Malaysia, with a strong interest in technology, artificial intelligence, machine learning, research, and innovation. He has experience in academic research, data analysis, and technology-focused projects, contributing to innovative initiatives and practical solutions that support student development and international opportunities.' },
  { photo: '/assets/team/3.jpg', name: 'Miss Khadija Oubbih', title: 'Director, Media & Communication', bio: 'A Moroccan Business Administration professional at Albukhary International University (AIU), Malaysia. She has experience in media, content creation, communication, and student leadership. As Director of Media & Communications, she supports digital content creation, social media management, promotional campaigns, and the promotion of international scholarships and study opportunities.' },
  { photo: '/assets/team/4.jpg', name: 'Mr. MD Nabidul Huda', title: 'Country Director, Bangladesh & Ass. Director of Media & Communication', bio: 'A professional with experience in technology, creativity, communication, digital content, and student engagement. He contributes to media development, social media management, promotional campaigns, and the promotion of scholarships, international employment opportunities, study-abroad programs, and student services.' },
  { photo: '/assets/team/5.jpg', name: 'Miss. Rashida Suleiman', title: 'Director of Applications', bio: 'A Student Nutritionist at the University for Development Studies (UDS), Tamale, with over 3 years of experience in application management. She currently serves as the Director of Applications, supporting students with university applications, admissions, scholarships and related processes.' },
  { photo: '/assets/team/6.jpg', name: 'Mr. Yusuf Abdul Basit', title: 'Public Relations Manager', bio: 'A Bachelor’s degree professional in Early Childhood Education at Albukhary International University, Malaysia, where he studied under a fully funded scholarship. He has experience in communication, student leadership, event coordination, and community engagement, with a strong interest in education, youth development, public relations, and creating meaningful social impact.' },
  { photo: '/assets/team/7.jpg', name: 'Mr. Bokhoree Lamdoh', title: 'Country Director, Thailand', bio: 'A recipient of a fully funded Türkiye Bursları scholarship, pursuing a Master’s in Classroom Education at Muğla Sıtkı Koçman University, Türkiye. He holds a First-Class Honors Bachelor’s degree in Elementary Education from Albukhary International University, Malaysia, where he received the Vice Chancellor’s Award in 2025. He has international teaching experience and previously served as an SRC Executive for Academic Affairs (2023–2025).' },
  { photo: '/assets/team/8.jpg', name: 'Mr. Alsadig Mohamed Alsadig', title: 'Country Director, Sudan', bio: 'A Bachelor of Economics (Honours) professional with experience in leadership, communication, public relations, sports, and community engagement. He has actively supported educational initiatives and student communities, with a strong focus on outreach, international education opportunities, relationship building, and community development.' },
  { photo: '/assets/team/9.jpg', name: 'Mr. Abdurrahman Abdurrahman', title: 'Country Director, Nigeria', bio: 'Is a Computer Engineering student at Bayero University Kano (BUK), Nigeria, with a strong passion for technology, education, youth development, and international opportunities. His academic interests include computer systems, programming, networking, electronics, problem-solving, and emerging technologies. He is continuously developing his skills in software development, technical problem-solving, system analysis, and digital technology.' },
];

const boardMembers = [
  teamMembers[0],
  teamMembers[1],
  teamMembers[2],
  { ...teamMembers[3], title: 'Ass. Director of Media & Communication' },
  teamMembers[4],
  teamMembers[5],
];

const countryHeads = [
  { ...teamMembers[3], title: 'Country Director', country: 'Bangladesh', flag: '🇧🇩' },
  { ...teamMembers[6], title: 'Country Director', country: 'Thailand', flag: '🇹🇭' },
  { ...teamMembers[7], title: 'Country Director', country: 'Sudan', flag: '🇸🇩' },
  { ...teamMembers[8], title: 'Country Director', country: 'Nigeria', flag: '🇳🇬' },
];

const testimonials = [
  { quote: 'GSC helped me secure a full scholarship to study Computer Science at MIT. Their SOP editing and interview prep were exceptional. Forever grateful!', author: 'Kwame Asante', role: 'MIT Scholarship Recipient' },
  { quote: 'After struggling with my visa application twice, GSC stepped in and got my UK student visa approved in just 10 days. Their expertise is unmatched.', author: 'Fatima Al-Hassan', role: 'UK Student Visa Client' },
  { quote: 'The career coaching team revamped my CV and prepped me for interviews. I landed my dream job at a tech company in Canada within 2 months!', author: 'David Okonkwo', role: 'Career Services Client' },
  { quote: 'I needed help with my research paper for my PhD. GSC\'s academic writing team delivered outstanding work that helped me publish in a top journal.', author: 'Dr. Nana Yaa', role: 'Academic Support Client' },
  { quote: 'From flight booking to hostel reservation, GSC handled my entire travel to Australia. Everything was seamless and stress-free.', author: 'Linda Mensah', role: 'Travel Services Client' },
  { quote: 'I attended the Global Health Conference through GSC\'s opportunity alerts. It led to a research collaboration that changed my career trajectory.', author: 'Dr. Ibrahim Suleiman', role: 'Conference & Fellowship Client' },
];

const values = [
  { title: 'Integrity', desc: 'We operate with honesty and transparency in everything we do.' },
  { title: 'Excellence', desc: 'We strive for the highest standards in service delivery.' },
  { title: 'Empathy', desc: 'We put ourselves in your shoes and care about your success.' },
  { title: 'Innovation', desc: 'We constantly seek better ways to serve you.' },
];

export default function About() {
  return (
    <>
      <PageHero
        breadcrumb="Home / About Us"
        title="About Us"
        subtitle="Learn more about our mission, vision, and the team behind your success."
        bgImage="/assets/about-hero.jpg"
        height="50vh"
      />

      {/* Company Story */}
      <section className="w-full py-20 px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <ScrollReveal direction="left">
              <div>
                <p className="text-xs font-montserrat font-semibold uppercase tracking-[2px] text-gsc-orange mb-2">Our Story</p>
                <h2 className="text-3xl md:text-4xl font-montserrat font-bold text-gsc-blue uppercase leading-tight mb-6">
                  Committed to Your Success
                </h2>
                <p className="text-lg text-gsc-dark-gray font-inter leading-relaxed mb-6">
                  Global Services Consult (GSC) was founded with a simple mission: to make education and travel accessible to everyone. Over the past decade, we have helped thousands of students, professionals, and travelers achieve their dreams of studying abroad, advancing their careers, and exploring the world.
                </p>
                <p className="text-base text-gsc-dark-gray font-inter leading-relaxed mb-8">
                  Our team of experienced consultants brings deep expertise in international education, visa processing, career development, and academic support. We believe that everyone deserves access to global opportunities, and we work tirelessly to remove the barriers that stand in your way.
                </p>

                {/* Mission */}
                <div className="border-l-[3px] border-gsc-orange pl-5 mb-6">
                  <h4 className="text-base font-montserrat font-bold text-gsc-blue uppercase mb-2">Our Mission</h4>
                  <p className="text-base text-gsc-medium-gray font-inter leading-relaxed">
                    To empower individuals worldwide by providing reliable, transparent, and personalized consulting services that open doors to education, career growth, and international travel.
                  </p>
                </div>

                {/* Vision */}
                <div className="border-l-[3px] border-gsc-orange pl-5 mb-8">
                  <h4 className="text-base font-montserrat font-bold text-gsc-blue uppercase mb-2">Our Vision</h4>
                  <p className="text-base text-gsc-medium-gray font-inter leading-relaxed">
                    To become the world's most trusted consultancy for education, travel, and career services, known for our integrity, excellence, and life-changing impact.
                  </p>
                </div>

                {/* Core Values */}
                <h4 className="text-base font-montserrat font-bold text-gsc-blue uppercase mb-4">Our Core Values</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {values.map((v) => (
                    <div key={v.title} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-gsc-orange flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-inter font-semibold text-gsc-dark-gray">{v.title}</p>
                        <p className="text-sm text-gsc-medium-gray font-inter">{v.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal direction="right">
              <img
                src="/assets/company-story.PNG"
                alt="GSC Team"
                className="w-full rounded-2xl object-cover aspect-[3/4]"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Board of Directors */}
      <section className="w-full py-20 px-6 bg-gsc-light-blue">
        <div className="max-w-[1140px] mx-auto">
          <SectionHeading
            eyebrow="Leadership"
            heading="Meet Our Board of Directors"
            description="Experienced professionals dedicated to guiding GSC and ensuring the highest standards of service."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {boardMembers.map((member, i) => (
              <ScrollReveal key={member.name} delay={i * 0.15}>
                <TeamCard {...member} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Country Heads */}
      <section className="w-full py-20 px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <SectionHeading
            eyebrow="Global Representation"
            heading="Meet Our Country Heads"
            description="Our country heads connect GSC with students and opportunities across their regions."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {countryHeads.map((member, i) => (
              <ScrollReveal key={member.name} delay={i * 0.15}>
                <TeamCard {...member} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="w-full py-20 px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <SectionHeading
            eyebrow="Testimonials"
            heading="Success Stories from Our Clients"
            description="Hear from students, professionals, and travelers whose lives have been transformed by our services."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <ScrollReveal key={t.author} delay={i * 0.12}>
                <TestimonialCard {...t} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <CTABanner
        heading="Let's Build Your Success Story Together"
        description="Whether you're looking to study abroad, advance your career, or explore the world, we're here to help."
        buttonText="Get in Touch"
        buttonLink="/contact"
      />
    </>
  );
}
