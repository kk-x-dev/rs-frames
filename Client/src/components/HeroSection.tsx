import { useEffect, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { NavLink } from 'react-router';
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
      className="relative hero bg-[url('/banner.jpg')] bg-cover bg-center bg-no-repeat min-h-[85vh] w-full overflow-x-clip"
    >
      <div className="absolute inset-0 bg-black/20" />
      <div className="hero-content p-0 w-full max-w-full min-w-0 flex-col gap-8 lg:gap-10 lg:flex-row lg:items-center lg:justify-between py-10 sm:py-12 px-4 sm:px-6 lg:px-8">

        {/* Left Side: Text & CTA Buttons */}
        <div className="w-full min-w-0 flex-1 text-center lg:text-left">
          <h1 className="text-2xl sm:text-4xl lg:text-6xl font-tillana font-bold tracking-tight leading-snug text-accent drop-shadow-[1.5px_1.5px_0_#292016] drop-shadow-[-1.5px_-1.5px_0_#292016] drop-shadow-[1.5px_-1.5px_0_#292016] drop-shadow-[-1.5px_-1.5px_0_#713F12]">
            काही प्रतिमा फक्त दिसत नाहीत, त्या मनात वसतात!
          </h1>

          <p className="py-4 sm:py-6 mx-auto lg:mx-0 text-white font-semibold text-sm sm:text-base lg:text-lg max-w-xl">
            आपल्या श्रद्धेच्या, भक्तीच्या आणि प्रेरणेच्या भावना जपणाऱ्या सुंदर फ्रेम्स. आपल्या घराला द्या एक खास आध्यात्मिक स्पर्श.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4 w-full">
            {/* Navigate to /all-frames */}
            <NavLink
              to="/all-frames"
              className="btn bg-black text-white btn-md sm:btn-lg w-full sm:w-auto border-none shadow-none"
            >
              View All Frames
            </NavLink>

            {/* WhatsApp Trigger */}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn bg-green-500 text-white btn-md sm:btn-lg w-full sm:w-auto gap-2 border-none shadow-none"
            >
              <FaWhatsapp className="font-bold text-xl sm:text-2xl shrink-0" />
              <span>Talk to Us</span>
            </a>
          </div>
        </div>

        {/* Right Side: Square Auto Image Carousel with Capped Width */}
        <div className="w-full min-w-0 max-w-[360px] sm:max-w-[420px] lg:max-w-md mx-auto lg:mx-0 shrink-0">
          <div className="relative w-full aspect-square overflow-hidden rounded-2xl border border-base-300 bg-base-200 shadow-xl">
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
export default HeroSection