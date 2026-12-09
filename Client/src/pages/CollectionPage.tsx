import React from 'react';
import { NavLink } from 'react-router';

interface CollectionItem {
  id: string;
  title: string;
  image: string;
  slug: string;
}

const COLLECTIONS: CollectionItem[] = [
  {
    id: '1',
    title: 'Classic Wooden Frames',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    slug: 'wooden-frames',
  },
  {
    id: '2',
    title: 'Modern Minimalist',
    image: 'https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=800&q=80',
    slug: 'modern-minimalist',
  },
  {
    id: '3',
    title: 'Gallery Wall Sets',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80',
    slug: 'gallery-wall-sets',
  },
  {
    id: '4',
    title: 'Custom Canvas Frames',
    image: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80',
    slug: 'custom-canvas',
  },
  {
    id: '5',
    title: 'Vintage & Ornate',
    image: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=800&q=80',
    slug: 'vintage-ornate',
  },
  {
    id: '6',
    title: 'Collage Photo Frames',
    image: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
    slug: 'collage-frames',
  },
  {
    id: '7',
    title: 'Tabletop & Desk Frames',
    image: 'https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=800&q=80',
    slug: 'tabletop-frames',
  },
  {
    id: '8',
    title: 'Acrylic & Floating Frames',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    slug: 'acrylic-frames',
  },
];

export const CollectionPage: React.FC = () => {
  return (
    <section
      id="collection"
      className="flex flex-col items-center justify-center gap-2 px-4 py-16 sm:px-6 lg:px-8"
    >
      {/* text part */}
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <h2 className="text-3xl font-tillana font-extrabold tracking-tight text-primary sm:text-4xl">
          तुमच्या मनाजवळची प्रतिमा निवडा...
        </h2>
        <p className="mt-3 font-semibold text-lg text-accent">
          प्रत्येकाची श्रद्धा वेगळी, प्रत्येकाची आवड वेगळी. तुमच्या आवडीच्या देवदेवता आणि प्रेरणादायी व्यक्तिमत्त्वांच्या फ्रेम्स इथे पाहा.
        </p>
      </div>

      {/* actual collection */}
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {COLLECTIONS.map((item) => (
            <div
              key={item.id}
              className="card group overflow-hidden border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Square Image */}
              <figure className="aspect-square w-full overflow-hidden bg-base-200">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </figure>

              {/* Card Body: Title & View All Button */}
              <div className="card-body items-center p-4 text-center sm:p-5">
                <h3 className="card-title line-clamp-1 text-base font-bold text-base-content sm:text-lg">
                  {item.title}
                </h3>

                <div className="card-actions mt-2 w-full">
                  <NavLink
                    to={`/all-frames?category=${item.slug}`}
                    className="btn bg-black text-white btn-sm w-full sm:btn-md"
                  >
                    View All
                  </NavLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CollectionPage;