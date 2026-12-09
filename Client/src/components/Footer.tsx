import React from 'react';
import { FaExternalLinkAlt, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { NavLink, useLocation } from 'react-router';
import { NavigationItems } from '../types/NavigationItems';

const footerItems = NavigationItems.filter((item) => item.showInFooter);
console.log(footerItems)
export const Footer: React.FC = () => {
  const location = useLocation();

  // Vite environment variables (.env.local)
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '910000000000';
  const instagramUrl = import.meta.env.VITE_INSTAGRAM_URL || 'https://instagram.com';
  const displayPhone = import.meta.env.VITE_CONTACT_PHONE || '+91 00000 00000';

  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'नमस्कार! मला फ्रेम्सबाबत चौकशी करायची आहे.'
  )}`;

  const storeAddress =
    'Riddhi Siddhi Frames, Shop no 3, Chandrama Sankul, Manaji Nagar, Narhe, Pune, Maharashtra 411041';

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    storeAddress
  )}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  // Ensures smooth scroll even if clicking the exact same hash URL twice
  const handleQuickLinkClick = (path: string) => {
    const [targetPath, hash] = path.split('#');
    const normalizedTarget = targetPath || '/';

    if (location.pathname === normalizedTarget) {
      if (hash) {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="text-base-content border-t border-base-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">

        {/* 1. INFO DIV: 1 column on Phone, 3 columns on Desktop */}
        <div className="flex flex-col sm:flex-row gap-10" >

          {/* Footer Hero / Brand */}
          <div className="space-y-4">
            <NavLink
              to="/#home"
              onClick={() => handleQuickLinkClick('/#home')}
              className="inline-flex items-center gap-3"
            >
              <img
                src="/logo.png"
                alt="Riddhi Siddhi Frames Logo"
                className="h-12 w-auto object-contain"
              />
              <span className="text-xl font-bold tracking-tight text-primary">
                Riddhi Siddhi Frames
              </span>
            </NavLink>
            <p className="text-md leading-relaxed text-accent font-semibold max-w-sm">
              श्रद्धा, प्रेरणा आणि आपुलकीचा सुंदर संगम.
              <br />
              तुमच्या घरासाठी आणि प्रियजनांसाठी मनाजवळच्या फ्रेम्सची निवड.
            </p>
          </div>
          <div className="pt-5 sm:pt-0 flex flex-row items-start justify-between w-full gap-4">
            {/* Quick Links (Left Side) */}
            <div className="w-1/2 text-left">
              <h2 className="footer-title text-primary opacity-100 text-base mb-3">
                Quick Links
              </h2>
              <ul className="flex flex-col p-0 gap-1">
                {footerItems.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={() => handleQuickLinkClick(item.path)}
                      className="px-0 py-1.5 font-medium hover:text-primary transition-colors flex items-center justify-start gap-1"
                    >
                      <span>{item.label}</span>
                      <FaExternalLinkAlt className="text-md" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact & Socials (Right Side, Left-Aligned Content) */}
            <div className="w-1/2 space-y-4 text-left">
              <h2 className="footer-title text-primary opacity-100 text-base mb-3">
                Contact Us
              </h2>
              <div className="space-y-2.5 text-sm text-base-content/85">
                <p className="leading-relaxed">
                  <span className="font-semibold text-base-content block">Address:</span>
                  {storeAddress}
                </p>
                <p>
                  <span className="font-semibold text-base-content">Phone: </span>
                  <a
                    href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                    className="link link-hover"
                  >
                    {displayPhone}
                  </a>
                </p>
              </div>

              {/* Action Buttons: WhatsApp & Instagram from .env.local */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat on WhatsApp"
                  className="btn btn-sm btn-success text-white gap-2"
                >
                  <FaWhatsapp className="text-xl" />
                  WhatsApp
                </a>

                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow on Instagram"
                  className="btn btn-sm bg-black text-white gap-2"
                >
                  <FaInstagram className="text-xl" />
                  Instagram
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* 2. MAP DIV: Full-width responsive embed */}
        <div id="find-us" className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="footer-title text-primary opacity-100 text-base m-0">
              Find Us
            </p>
          </div>

          <div className="w-full h-56 sm:h-64 md:h-72 rounded-box overflow-hidden border border-base-300 shadow-sm">
            <iframe
              title="Riddhi Siddhi Frames Location"
              src={mapEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 border-t border-base-300 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-base-content/70">
          <p>© {new Date().getFullYear()} Riddhi Siddhi Frames. All rights reserved.</p>
          <p>Narhe, Pune</p>
        </div>

      </div>
    </footer>
  );
};
export default Footer