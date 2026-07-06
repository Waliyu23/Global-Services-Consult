import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  {
    label: 'Services',
    path: '/services',
    dropdown: [
      { label: 'Education Services', path: '/services#education' },
      { label: 'Travel Services', path: '/services#travel' },
      { label: 'Career Services', path: '/services#career' },
      { label: 'Academic Support', path: '/services#academic' },
      { label: 'Logistics', path: '/services#logistics' },
    ],
  },
  { label: 'Opportunities', path: '/opportunities' },
  { label: 'Resources', path: '/resources' },
  { label: 'Contact', path: '/contact' },
];

export default function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-[1000] bg-white border-b border-gsc-border-gray transition-shadow duration-300 ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className="max-w-[1140px] mx-auto px-6 h-[70px] flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <img src="/header_logo.png" alt="Global Services Consult" width={444} height={321} className="h-10 md:h-12 w-auto" decoding="async" fetchPriority="high" />
          </Link>

          {/* Desktop Nav */}
          <div ref={dropdownRef} className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <div
                key={link.path}
                className="relative"
                onMouseEnter={() => link.dropdown && setActiveDropdown(link.label)}
                onMouseLeave={() => link.dropdown && setActiveDropdown(null)}
              >
                <Link
                  to={link.path}
                  className={`flex items-center gap-1 px-3 py-2 text-xs font-montserrat font-semibold uppercase tracking-wide transition-colors duration-300 ${
                    isActive(link.path)
                      ? 'text-gsc-orange border-b-2 border-gsc-orange'
                      : 'text-gsc-blue hover:text-gsc-orange'
                  }`}
                >
                  {link.label}
                  {link.dropdown && <ChevronDown className="w-3 h-3" />}
                </Link>

                {/* Dropdown */}
                <AnimatePresence>
                  {link.dropdown && activeDropdown === link.label && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 mt-1 bg-white border border-gsc-border-gray rounded-lg py-2 min-w-[220px] shadow-lg"
                    >
                      {link.dropdown.map((item) => (
                        <Link
                          key={item.label}
                          to={item.path}
                          className="block px-5 py-2.5 text-sm font-inter text-gsc-dark-gray hover:bg-gsc-light-blue hover:text-gsc-blue transition-colors duration-200"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Desktop CTA Buttons */}
          <div className="hidden lg:flex items-center gap-2">
            <a
              href="https://forms.gle/Lt6KMRAVX2oLZH7X8"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-xs font-montserrat font-bold uppercase bg-gsc-orange text-white rounded-full hover:bg-[#E0A520] transition-all duration-300"
            >
              Scholarship Form
            </a>
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSc2SojxqvggcsrroOwzub2JOlBpNTNz6OzNDtClyjvI3VkfMg/viewform?usp=header"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-xs font-montserrat font-bold uppercase bg-gsc-blue text-white rounded-full hover:bg-gsc-orange transition-all duration-300"
            >
              Job Form
            </a>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="lg:hidden text-gsc-blue p-2"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </nav>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed inset-0 z-[1100] bg-white flex flex-col"
          >
            <div className="flex items-center justify-between px-6 h-[70px] border-b border-gsc-border-gray">
              <Link to="/" className="flex items-center" onClick={() => setMobileMenuOpen(false)}>
                <img src="/header_logo.png" alt="Global Services Consult" width={444} height={321} className="h-9 w-auto" decoding="async" />
              </Link>
              <button onClick={() => setMobileMenuOpen(false)} aria-label="Close menu" className="text-gsc-blue p-2">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-xl font-montserrat font-semibold uppercase ${
                    isActive(link.path) ? 'text-gsc-orange' : 'text-gsc-blue'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex flex-col gap-3 mt-4 w-full max-w-xs">
                <a
                  href="https://forms.gle/Lt6KMRAVX2oLZH7X8"
                  onClick={() => setMobileMenuOpen(false)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 text-center text-sm font-montserrat font-bold uppercase bg-gsc-orange text-white rounded-full"
                >
                  Scholarship Form
                </a>
                <a
                  href="https://docs.google.com/forms/d/e/1FAIpQLSc2SojxqvggcsrroOwzub2JOlBpNTNz6OzNDtClyjvI3VkfMg/viewform?usp=header"
                  onClick={() => setMobileMenuOpen(false)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 text-center text-sm font-montserrat font-bold uppercase bg-gsc-blue text-white rounded-full"
                >
                  Job Form
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
