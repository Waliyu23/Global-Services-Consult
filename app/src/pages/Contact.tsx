import { useState } from 'react';
import PageHero from '@/components/PageHero';
import SectionHeading from '@/components/SectionHeading';
import ScrollReveal from '@/components/ScrollReveal';
import ContactCard from '@/components/ContactCard';
import CTABanner from '@/components/CTABanner';
import { MessageCircle, Mail, Phone, MapPin } from 'lucide-react';

const contactMethods = [
  {
    icon: MessageCircle,
    title: 'WhatsApp',
    detail: '+233 248 144 340',
    cta: 'Chat Now',
    href: 'https://wa.me/233248144340',
    iconBg: 'bg-[#25D366]/10',
    iconColor: 'text-[#25D366]',
  },
  {
    icon: Mail,
    title: 'Email',
    detail: 'info@globalservicesconsult.com',
    cta: 'Send Email',
    href: 'mailto:info@globalservicesconsult.com',
  },
  {
    icon: Phone,
    title: 'Phone',
    detail: '+233 248 144 340 / +60 197 434 721',
    cta: 'Call Now',
    href: 'tel:+233248144340',
  },
  {
    icon: MapPin,
    title: 'Office Address',
    detail: 'Central Region, Winneba',
    cta: 'Get Directions',
    href: 'https://maps.google.com/?q=Central+Region%2C+Winneba',
  },
];

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', service: '', date: '', time: '', message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.name.trim()) e.name = 'Full name is required';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Invalid email format';
    if (!formData.phone.trim()) e.phone = 'Phone number is required';
    if (!formData.service) e.service = 'Please select a service';
    if (!formData.date) e.date = 'Please select a preferred date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const whatsappNumber = '233248144340';
      const message = [
        'Hello Global Services Consult,',
        '',
        `Name: ${formData.name}`,
        `Email: ${formData.email}`,
        `Phone: ${formData.phone}`,
        `Service: ${formData.service}`,
        `Preferred Date: ${formData.date}`,
        `Preferred Time: ${formData.time || 'Not specified'}`,
        `Message: ${formData.message || 'No additional message'}`,
      ].join('\n');

      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      setSubmitted(true);
    }
  };

  return (
    <>
      <PageHero
        breadcrumb="Home / Contact Us"
        title="Contact Us"
        subtitle="We're here to help. Reach out to us via any channel or book an appointment."
        bgImage="/assets/contact-hero.jpg"
        height="40vh"
      />

      {/* Contact Information */}
      <section className="w-full py-20 px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <SectionHeading
            eyebrow="Get in Touch"
            heading="We're Here to Help"
            description="Choose the most convenient way to reach us. Our team is available Monday through Friday, 9:00 AM — 6:00 PM (GMT)."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactMethods.map((method, i) => (
              <ScrollReveal key={method.title} delay={i * 0.15}>
                <ContactCard {...method} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Google Map */}
      <section className="w-full relative" style={{ height: '450px' }}>
        <iframe
          src="https://www.google.com/maps?q=Winneba%2C%20Central%20Region%20Ghana&output=embed"
          width="100%"
          height="450"
          style={{ border: 0, filter: 'grayscale(0.2) saturate(0.8)' }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="GSC Office Location"
        />
        <div className="absolute bottom-6 left-6 bg-white rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.15)] max-w-xs z-10">
          <div className="flex items-center mb-3">
            <span className="w-12 h-12 rounded-xl overflow-hidden border border-gsc-border-gray bg-white p-1">
              <img src="/header_logo.png" alt="Global Services Consult" className="w-full h-full object-contain" loading="lazy" decoding="async" />
            </span>
          </div>
          <p className="text-sm font-semibold text-gsc-blue font-montserrat mb-1">
            Global Services Consult
          </p>
          <p className="text-sm text-gsc-dark-gray font-inter mb-2">
            Central Region, Winneba
          </p>
          <p className="text-xs text-gsc-medium-gray font-inter mb-3">
            Mon — Fri: 9:00 AM — 6:00 PM (GMT)
          </p>
          <a
            href="https://maps.google.com/?q=123+Global+Avenue+New+York+NY+10001"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-montserrat font-bold text-gsc-blue hover:text-gsc-orange transition-colors duration-300"
          >
            Get Directions &rarr;
          </a>
        </div>
      </section>

      {/* Appointment Form */}
      <section className="w-full py-20 px-6 bg-white">
        <div className="max-w-[800px] mx-auto">
          <SectionHeading
            eyebrow="Book an Appointment"
            heading="Schedule a Free Consultation"
            description="Fill out the form below and our team will contact you to confirm your appointment within 24 hours."
          />

          {submitted ? (
            <ScrollReveal>
              <div className="bg-gsc-light-blue rounded-2xl p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-500 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-montserrat font-bold text-gsc-blue uppercase mb-3">
                  Appointment Requested!
                </h3>
                <p className="text-base text-gsc-medium-gray font-inter">
                  Thank you for booking. Our team will contact you within 24 hours to confirm your appointment.
                </p>
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal>
              <form onSubmit={handleSubmit} className="bg-white border border-gsc-border-gray rounded-2xl p-8 md:p-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">
                      Full Name <span className="text-gsc-orange">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your full name"
                      className={`w-full px-4 py-3 border rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors ${errors.name ? 'border-red-500' : 'border-gsc-border-gray'}`}
                    />
                    {errors.name && <p className="text-xs text-red-500 font-inter mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">
                      Email Address <span className="text-gsc-orange">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter your email address"
                      className={`w-full px-4 py-3 border rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors ${errors.email ? 'border-red-500' : 'border-gsc-border-gray'}`}
                    />
                    {errors.email && <p className="text-xs text-red-500 font-inter mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">
                      Phone Number <span className="text-gsc-orange">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter your phone number"
                      className={`w-full px-4 py-3 border rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors ${errors.phone ? 'border-red-500' : 'border-gsc-border-gray'}`}
                    />
                    {errors.phone && <p className="text-xs text-red-500 font-inter mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">
                      Service Needed <span className="text-gsc-orange">*</span>
                    </label>
                    <select
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className={`w-full px-4 py-3 border rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors bg-white ${errors.service ? 'border-red-500' : 'border-gsc-border-gray'}`}
                    >
                      <option value="">Select a service</option>
                      <option>Education Services</option>
                      <option>Travel Services</option>
                      <option>Career Services</option>
                      <option>Academic Support</option>
                      <option>Logistics</option>
                      <option>General Inquiry</option>
                    </select>
                    {errors.service && <p className="text-xs text-red-500 font-inter mt-1">{errors.service}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">
                      Preferred Date <span className="text-gsc-orange">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className={`w-full px-4 py-3 border rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors ${errors.date ? 'border-red-500' : 'border-gsc-border-gray'}`}
                    />
                    {errors.date && <p className="text-xs text-red-500 font-inter mt-1">{errors.date}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">
                      Preferred Time
                    </label>
                    <select
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full px-4 py-3 border border-gsc-border-gray rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors bg-white"
                    >
                      <option value="">Select a time</option>
                      {['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-5">
                  <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">
                    Message
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us more about what you need help with..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gsc-border-gray rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-6 px-10 py-4 bg-gsc-blue text-white font-montserrat font-bold uppercase text-sm rounded-full hover:bg-gsc-orange transition-all duration-300 w-full md:w-auto"
                >
                  Book Appointment
                </button>
              </form>
            </ScrollReveal>
          )}
        </div>
      </section>

      <CTABanner
        heading="Prefer to Apply Online?"
        description="You can also fill out our online application form and we'll get back to you within 48 hours."
        buttonText="Start Application"
        buttonLink="/apply"
      />
    </>
  );
}
