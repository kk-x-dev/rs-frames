import React, { useEffect, useState } from 'react'
import { NavLink } from 'react-router';
import { CreateSlug } from "../utils/CreateSlug"
import { FaWhatsapp } from 'react-icons/fa';
interface CarouselSlide {
  id: number;
  src: string;
  alt: string;
}

const HERO_SLIDES: CarouselSlide[] = [
  {
    id: 1,
    src: '/testcollection/krishna-h.webp',
    alt: 'Krishna Frame',
  },
  {
    id: 2,
    src: '/testcollection/shivaji-maharaj-v.webp',
    alt: 'Shivaji Raje Frame',
  },
  {
    id: 3,
    src: '/testcollection/shivaji-maharaj-h.webp',
    alt: 'Shivaji Raje Frame Horizontal',
  },
];

export const HeroSection = () => {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  // Replace with your actual WhatsApp number (include country code without '+')
  const whatsappNumber = '919876543210';
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'नमस्कार! मला फ्रेम्सबाबत चौकशी करायची आहे.'
  )}`;

  // Auto-advance carousel every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="home"
      className="relative hero bg-[url('/banner.jpg')] bg-cover bg-center bg-no-repeat min-h-[85vh] w-full  overflow-hidden"
    >
      <div className="absolute inset-0 bg-black/20" />
      <div className="hero-content p-0 w-full flex-col gap-10 lg:flex-row lg:justify-between py-12 px-4 md:px-8">

        {/* Left Side: Text & CTA Buttons */}
        <div className="flex-1 text-center lg:text-left">
          <h1 className="text-4xl font-tillana font-bold tracking-tight text-accent drop-shadow-[1.5px_1.5px_0_#292016] drop-shadow-[-1.5px_-1.5px_0_#292016] drop-shadow-[1.5px_-1.5px_0_#292016] drop-shadow-[-1.5px_1.5px_0_#713F12] sm:text-5xl lg:text-6xl">
            काही प्रतिमा फक्त दिसत नाहीत, त्या मनात वसतात!
          </h1>



          <p className="py-6 text-white font-semibold text-lg lg:max-w-xl">
            आपल्या श्रद्धेच्या, भक्तीच्या आणि प्रेरणेच्या भावना जपणाऱ्या सुंदर फ्रेम्स. आपल्या घराला द्या एक खास आध्यात्मिक स्पर्श.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            {/* Navigate to /all-frames */}
            <NavLink to="/all-frames" className="btn bg-black text-white btn-lg border-none shadow-none">
              View All Frames
            </NavLink>

            {/* WhatsApp Trigger */}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn bg-green-500 text-white btn-lg gap-2 border-none shadow-none"
            >
              <FaWhatsapp className="font-bold text-2xl" />
              Talk to Us
            </a>
          </div>
        </div>

        {/* Right Side: Auto Image Carousel */}
        <div className="aspect-square h-100 sm:h-[450px]">
          <div className="relative overflow-hidden h-100 sm:h-[450px] rounded-2xl border border-base-300 shadow-xl aspect-square bg-base-100">
            {/* Sliding Track */}
            <div
              className="flex h-full w-full transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {HERO_SLIDES.map((slide) => (
                <div key={slide.id} className="h-full w-full shrink-0">
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>

            {/* Indicator Dots */}
            <div className="absolute bottom-3 right-4 flex gap-2">
              {HERO_SLIDES.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2.5 rounded-full transition-all ${currentSlide === index ? 'w-6 bg-primary' : 'w-2.5 bg-white/60 hover:bg-white'
                    }`}
                />
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
