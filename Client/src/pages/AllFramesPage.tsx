import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FrameDetailModal } from '../components/FrameDetailModal';
import type { FrameItem } from '../types/FrameItem';
import { FaSearch } from 'react-icons/fa';
import { getOptimizedImage } from '../utils/GetOptimizedImage';

export const AllFramesPage = () => {
  const [frames, setFrames] = useState<FrameItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedFrame, setSelectedFrame] = useState<FrameItem | null>(null);

  useEffect(() => {
    let ignore = false;

    const fetchItems = async () => {
      setIsLoading(true);
      try {
        let apiBaseUrl
        if (import.meta.env.VITE_DEVELOPEMENT !== 'local') {
          apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
        } else {
          apiBaseUrl = 'http://localhost:5000/api'
        }
        const res = await axios.get(`${apiBaseUrl}/items`);
        if (ignore) return;

        if (!res.data?.ok) {
          toast.error(res.data?.error || 'Failed to load frame items.');
          return;
        }
        const items: FrameItem[] = Array.isArray(res.data.data) ? res.data.data : [];

        setFrames(items);
      } catch (error: any) {
        if (ignore) return;
        console.error('Fetch Frame Items Error:', error);
        toast.error(
          error.response?.data?.error || error.message || 'Failed to load frame items.'
        );
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchItems();

    return () => {
      ignore = true;
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredFrames = normalizedQuery
    ? frames.filter((frame) => frame.title?.toLowerCase().includes(normalizedQuery))
    : frames;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      {/* Top Bar: Centered Search Input */}
      <div className="flex w-full justify-center m-0 py-4 md:py-8 px-2 sm:px-0">
        <label className="input input-bordered border-2 flex w-full max-w-md items-center gap-3 bg-base-100 text-base-content shadow-sm focus-within:border-primary focus-within:outline-none">
          <FaSearch size={18} className="text-base-content/50" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search frame by title..."
            aria-label="Search frame by title"
            className="grow"
          />
        </label>

      </div>

      {/* Loading / Empty / Frames Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm text-base-content/70">Loading frame items...</p>
        </div>
      ) : filteredFrames.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 text-center">
          <p className="text-base-content/70">
            {normalizedQuery
              ? `No frame items found matching "${searchQuery.trim()}".`
              : 'No frame items found.'}
          </p>
        </div>
      ) : (
        /* Frames Grid (same card style as ManageCollectionPage) */
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {filteredFrames.map((frame, index) => {
            const itemKey = frame._id?.toString() ?? `${frame.title}-${index}`;
            return (
              <div
                key={itemKey}
                className="card group overflow-hidden border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Square Image */}
                <figure className="aspect-square w-full overflow-hidden bg-base-200">
                  <img
                    src={getOptimizedImage(frame.imageUrl, {
                      width: 500,
                    })}
                    alt={frame.title}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    width="500"
                    height="500"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </figure>

                {/* Card Body: Title, Price & View Action */}
                <div className="card-body items-center p-3 text-center sm:p-5">
                  <h3 className="card-title line-clamp-1 text-[14px] font-semibold text-base-content sm:text-md">
                    {frame.title}
                  </h3>

                  <p className="text-sm font-semibold text-primary sm:text-base">
                    ₹{frame.price.toLocaleString()} Only
                  </p>

                  <div className="card-actions mt-2 w-full sm:mt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedFrame(frame)}
                      className="btn btn-primary btn-sm w-full sm:btn-md"
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <FrameDetailModal
        item={selectedFrame}
        isOpen={Boolean(selectedFrame)}
        onClose={() => setSelectedFrame(null)}
        currencySymbol="₹"
      />
    </div>
  );
};

export default AllFramesPage;