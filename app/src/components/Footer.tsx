import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Instagram, Linkedin, Youtube, Music2, MessageCircle, Send } from 'lucide-react';

const quickLinks = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Opportunities', path: '/opportunities' },
  { label: 'Resources', path: '/resources' },
  { label: 'Contact Us', path: '/contact' },
];

const serviceLinks = [
  { label: 'Education Services', path: '/services#education' },
  { label: 'Travel Services', path: '/services#travel' },
  { label: 'Career Services', path: '/services#career' },
  { label: 'Academic Support', path: '/services#academic' },
  { label: 'Logistics', path: '/services#logistics' },
];

const socialLinks = [
  { icon: Youtube, href: 'https://youtube.com/@globalservicesconsult?si=fuiW4EJyzyrhIm4X', label: 'YouTube' },
  { icon: Music2, href: 'https://www.tiktok.com/@globalservicesconsult?is_from_webapp=1&sender_device=pc', label: 'TikTok' },
  { icon: Facebook, href: 'https://www.facebook.com/share/1CaU744Mmr/?mibextid=wwXIfr', label: 'Facebook' },
  { icon: Instagram, href: 'https://www.instagram.com/global_services_consult_?igsh=MWI5Ymk4OWxpNXBkMQ%3D%3D&utm_source=qr', label: 'Instagram' },
  { icon: MessageCircle, href: 'https://whatsapp.com/channel/0029Vb6F4LC3AzNUg7g6KP0j', label: 'WhatsApp' },
  { icon: Send, href: 'https://t.me/+kozmbtmyNJI5YWI0', label: 'Telegram' },
  { icon: Linkedin, href: 'https://www.linkedin.com/company/worldwidestudies-info/', label: 'LinkedIn' },
];

export default function Footer() {
  return (
    <footer className="w-full bg-gsc-blue pt-20 pb-8 px-6">
      <div className="max-w-[1140px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Column */}
          <div>
            <Link to="/" className="flex items-center mb-4">
              <img src="/header_logo.png" alt="Global Services Consult" width={448} height={305} className="h-10 md:h-12 w-auto" loading="lazy" decoding="async" />
            </Link>
            <p className="text-white/80 font-inter text-sm leading-relaxed mb-6">
              Making Education & Travel Easy for You
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:opacity-70 transition-opacity duration-300"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-montserrat font-bold uppercase text-sm mb-5">Quick Links</h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="text-white/80 font-inter text-sm hover:text-white hover:underline transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-montserrat font-bold uppercase text-sm mb-5">Our Services</h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="text-white/80 font-inter text-sm hover:text-white hover:underline transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-montserrat font-bold uppercase text-sm mb-5">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-white/70 mt-0.5 shrink-0" />
                <span className="text-white/80 font-inter text-sm">info@globalservicesconsult.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-white/70 mt-0.5 shrink-0" />
                <span className="text-white/80 font-inter text-sm">+233 248 144 340 / +60 197 434 721</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-white/70 mt-0.5 shrink-0" />
                <span className="text-white/80 font-inter text-sm">Central Region, Winneba</span>
              </li>
            </ul>
            <a
              href="https://wa.me/233248144340"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 bg-[#25D366] text-white font-montserrat font-semibold text-xs uppercase rounded-full hover:bg-[#128C7E] transition-all duration-300"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp Us
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/20 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/60 font-inter text-xs">
            &copy; 2025 Global Services Consult. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link to="#" className="text-white/60 font-inter text-xs hover:text-white hover:underline transition-colors">
              Privacy Policy
            </Link>
            <span className="text-white/30">|</span>
            <Link to="#" className="text-white/60 font-inter text-xs hover:text-white hover:underline transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
