import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { NavLink } from 'react-router';
import { getOptimizedImage } from '../utils/GetOptimizedImage';

interface CollectionItem {
  id: string;
  title: string;
  slug: string;
  image: string;
}

interface ApiCollection {
  _id?: string;
  id?: string;
  title: string;
  slug: string;
  imageUrl?: string;
  image?: string;
}
export const CollectionPage: React.FC = () => {
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    const fetchCollections = async () => {
      setIsLoading(true);
      try {
        let apiBaseUrl
        if (import.meta.env.VITE_DEVELOPEMENT !== 'local') {
          apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
        } else {
          apiBaseUrl = 'http://localhost:5000/api'
        }
        const res = await axios.get(`${apiBaseUrl}/collections`);

        if (!res.data?.ok) {
          toast.error(res.data?.error || 'Failed to load collections.');
          return;
        }

        const list: ApiCollection[] = Array.isArray(res.data.data) ? res.data.data : [];
        setCollections(
          list.map((item) => ({
            id: String(item._id ?? item.id ?? ''),
            title: item.title,
            slug: item.slug,
            image: item.imageUrl ?? item.image ?? '',
          }))
        );
      } catch (error: any) {
        console.error('Fetch Collections Error:', error);
        toast.error(
          error.response?.data?.error || error.message || 'Failed to load collections.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchCollections();
  }, []);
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


      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm text-base-content/70">Loading collections...</p>
        </div>
      ) : collections.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 py-16 text-center">
          <p className="text-base-content/70">No collections found.</p>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {collections.map((item) => (
              <div
                key={item.id}
                className="card group overflow-hidden border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Square Image */}
                <figure className="aspect-square w-full overflow-hidden bg-base-200">
                  <img
                    src={getOptimizedImage(item.image, {
                      width: 500,
                    })}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    width="500"
                    height="500"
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
      )}

    </section>
  );
};

export default CollectionPage;