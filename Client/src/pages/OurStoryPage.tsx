import React, { useState, useEffect } from 'react';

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

export const OurStoryPage: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="our-story"
      className="bg-base-100 px-4 py-16 sm:px-6 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-10 lg:flex-row lg:justify-between lg:gap-14">

        {/* Left Side: Fixed Square Image Carousel */}
        <div className="w-full max-w-md flex-1 lg:max-w-lg">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-base-300 bg-base-200 shadow-xl">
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
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-black/30 px-3 py-1.5 backdrop-blur-xs">
              {HERO_SLIDES.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 rounded-full transition-all ${currentSlide === index
                    ? 'w-6 bg-primary'
                    : 'w-2 bg-white/70 hover:bg-white'
                    }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Title, Description & Tagline/Slug */}
        <div className="flex-1 text-center lg:text-left">
          <h2 className="text-3xl font-tillana font-extrabold tracking-tight text-primary sm:text-4xl lg:text-5xl">
            आमची छोटीशी गोष्ट...
          </h2>

          <h3 className="mt-5 leading-relaxed font-semibold text-accent text-lg lg:max-w-xl">
            <p className="mb-4">
              प्रत्येक घरात काही गोष्टी खास असतात. कोणासाठी देवघरातील गणपती बाप्पा, कोणासाठी महादेव, तर कोणासाठी छत्रपती शिवाजी महाराजांची प्रतिमा म्हणजे अभिमान आणि प्रेरणेचं प्रतीक.
            </p>
            <p className="mb-4">
              आमच्यासाठी फ्रेम म्हणजे केवळ भिंतीवर लावायची एक वस्तू नाही. ती आपल्या श्रद्धेची, आवडीची आणि मनाशी जोडलेल्या भावनांची एक सुंदर आठवण आहे.
            </p>
            <p className="mb-4">
              याच भावनेतून रिद्धी सिद्धी फ्रेम्सच्या माध्यमातून तुमच्या आवडीच्या देवदेवता आणि प्रेरणादायी व्यक्तिमत्त्वांच्या सुंदर फ्रेम्स तुमच्यापर्यंत पोहोचवण्याचा आमचा प्रयत्न आहे.
            </p>
            <p className="mb-4">
              तुम्ही स्वतःसाठी फ्रेम निवडत असाल किंवा आपल्या प्रिय व्यक्तीला भेट देण्यासाठी शोधत असाल, तुमच्या आवडीची फ्रेम शोधण्यात आम्हाला आनंदच होईल.
            </p>          </h3>

          <div className="mt-6">
            <span className="inline-block rounded-lg border border-primary/30 bg-base-200 font-semibold px-4 py-2 tracking-wide text-primary text-lg">
              तुमची श्रद्धा, तुमची आवड... आणि आमची मनापासून केलेली निवड!
            </span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default OurStoryPage;