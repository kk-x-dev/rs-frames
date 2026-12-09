import React from 'react';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';

export const ContactPage: React.FC = () => {
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '';
  const instagramUrl = import.meta.env.VITE_INSTAGRAM_URL || '#';

  const whatsappMessage = encodeURIComponent(
    'नमस्कार! मला फ्रेम्सबाबत चौकशी करायची आहे.'
  );

  const sanitizedNumber = whatsappNumber.replace(/\D/g, '');
  const whatsappLink = sanitizedNumber
    ? `https://wa.me/${sanitizedNumber}?text=${whatsappMessage}`
    : '#';

  return (
    <section
      id="contact"
      className="flex min-h-[60vh] items-center justify-center px-4 py-16 sm:px-6 lg:px-8"
    >
      {/* Centered Content Container */}
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center rounded-2xl border border-base-300 bg-base-100 px-6 py-12 text-center shadow-lg sm:px-10">
        <h2 className="text-3xl font-tillana font-extrabold tracking-tight text-primary sm:text-4xl">
          तुमच्या मनात काही प्रश्न आहेत का?
        </h2>

        <p className="mt-4 max-w-lg leading-relaxed text-accent font-semibold text-lg">
          फ्रेम निवडताना काही मदत हवी आहे? एखाद्या विशिष्ट देवाची फ्रेम शोधत आहात?

          अगदी हक्काने आमच्याशी बोला. तुमच्या प्रश्नांची उत्तरं देण्यासाठी आम्ही इथे आहोत.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex w-full flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-success btn-lg w-full gap-2 text-white sm:w-auto"
          >
            <FaWhatsapp className="text-2xl" />
            WhatsApp वर बोला
          </a>

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn bg-black text-white btn-lg w-full gap-2 sm:w-auto"
          >
           <FaInstagram className="text-2xl" />
            Instagram
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;