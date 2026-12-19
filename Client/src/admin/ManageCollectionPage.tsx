import { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router';
import { FaPlus, FaEdit, FaTrashAlt, FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getOptimizedImage } from '../utils/GetOptimizedImage';

interface FrameItem {
  id: string;
  title: string;
  image: string;
}

interface ApiFrameItem {
  _id?: string;
  id?: string;
  title: string;
  imageUrl?: string;
  image?: string;
}

const COLLECTION_NAMES: Record<string, string> = {
  '1': 'Classic Wooden Frames',
  '2': 'Modern Minimalist',
  '3': 'Gallery Wall Sets',
  '4': 'Custom Canvas Frames',
  '5': 'Vintage & Ornate',
  '6': 'Collage Photo Frames',
  '7': 'Tabletop & Desk Frames',
  '8': 'Acrylic & Floating Frames',
};

const INITIAL_FRAMES: FrameItem[] = [
  {
    id: 'f1',
    title: 'Oak Classic 8x10',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'f2',
    title: 'Walnut Gallery Frame',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'f3',
    title: 'Minimal Matte Black',
    image: 'https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=800&q=80',
  },
];

export const ManageCollectionPage = () => {
  const { id, collectionId } = useParams<{ id: string, collectionId: string }>();
  const [collectionName, setCollectionName] = useState<string>(
    (id && COLLECTION_NAMES[id]) || `Collection #${id ?? 'Unknown'}`
  );
  const [frames, setFrames] = useState<FrameItem[]>(INITIAL_FRAMES);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchCollectionWithFrames = async () => {
      if (!id) {
        toast.error('Collection ID is missing in URL.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        let apiBaseUrl
        if (import.meta.env.VITE_DEVELOPEMENT !== 'local') {
          apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
        } else {
          apiBaseUrl = 'http://localhost:5000/api'
        }
        const res = await axios.get(`${apiBaseUrl}/collections/${id}`);

        if (!res.data?.ok) {
          toast.error(res.data?.error || 'Failed to load collection.');
          return;
        }

        const data = res.data.data;
        setCollectionName(data?.title || `Collection #${id}`);

        const items: ApiFrameItem[] = Array.isArray(data?.items) ? data.items : [];
        setFrames(
          items.map((item) => ({
            id: String(item._id ?? item.id ?? ''),
            title: item.title,
            image: item.imageUrl ?? item.image ?? '',
          }))
        );
      } catch (error: any) {
        console.error('Fetch Collection Error:', error);
        toast.error(
          error.response?.data?.error || error.message || 'Failed to load collection.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchCollectionWithFrames();
  }, [id]);

  const handleDelete = async (frameId: string, title: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${title}"?`);
    if (!confirmed) return;

    setDeletingId(frameId);
    try {
      let apiBaseUrl
      if (import.meta.env.VITE_DEVELOPEMENT !== 'local') {
        apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
      } else {
        apiBaseUrl = 'http://localhost:5000/api'
      }
      const res = await axios.delete(`${apiBaseUrl}/collections/${collectionId}/frame-items/${frameId}`);

      if (!res.data?.ok) {
        toast.error(res.data?.error || 'Failed to delete frame item.');
        return;
      }

      setFrames((prev) => prev.filter((item) => item.id !== frameId));
      toast.success(res.data?.data?.message || `"${title}" deleted successfully!`);
    } catch (error: any) {
      console.error('Delete Frame Item Error:', error);
      toast.error(
        error.response?.data?.error || error.message || 'Failed to delete frame item.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      {/* Top Bar: Back Link, Collection Name & Add Frames Button below it */}
      <div className="space-y-3">
        <NavLink
          to="/admin/collection"
          className="btn btn-ghost btn-sm gap-1.5 px-2"
        >
          <FaArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Collections</span>
        </NavLink>

        <div>
          <h1 className="text-2xl font-bold text-base-content">{collectionName}</h1>
          <p className="text-sm text-base-content/70">
            Manage frames in this collection ({frames.length} total)
          </p>
        </div>

        <div>
          <NavLink
            to="add-frames"
            className="btn btn-primary w-full gap-2 sm:w-auto"
          >
            <FaPlus className="h-4 w-4" />
            Add Frames
          </NavLink>
        </div>
      </div>

      {/* Loading / Empty / Frames Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm text-base-content/70">Loading frames...</p>
        </div>
      ) : frames.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 py-16 text-center">
          <p className="text-base-content/70">No frames found in this collection.</p>
          <NavLink to="add-frames" className="btn btn-primary btn-sm mt-4 gap-2">
            <FaPlus className="h-4 w-4" />
            Add Your First Frame
          </NavLink>
        </div>
      ) : (
        /* Frames Grid (same card style as AdminCollectionPage) */
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {frames.map((frame) => (
            <div
              key={frame.id}
              className="card group overflow-hidden border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Square Image */}
              <figure className="aspect-square w-full overflow-hidden bg-base-200">
                <img
                  src={getOptimizedImage(frame.image, {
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

              {/* Card Body: Title & Actions */}
              <div className="card-body items-center p-3 text-center sm:p-5">
                <h3 className="card-title line-clamp-1 text-sm font-bold text-base-content sm:text-lg">
                  {frame.title}
                </h3>

                <div className="card-actions mt-2 grid w-full grid-cols-1 gap-2 sm:mt-3 sm:grid-cols-2">
                  <NavLink
                    to={`edit-frame/${frame.id}`}
                    className="btn btn-outline btn-sm gap-1.5"
                    aria-label={`Edit ${frame.title}`}
                  >
                    <FaEdit className="h-4 w-4" />
                    <span>Edit</span>
                  </NavLink>

                  <button
                    type="button"
                    onClick={() => handleDelete(frame.id, frame.title)}
                    disabled={deletingId === frame.id}
                    className="btn btn-outline btn-error btn-sm gap-1.5"
                    aria-label={`Delete ${frame.title}`}
                  >
                    {deletingId === frame.id ? (
                      <span className="loading loading-spinner loading-xs"></span>
                    ) : (
                      <FaTrashAlt className="h-4 w-4" />
                    )}
                    <span>{deletingId === frame.id ? 'Deleting...' : 'Delete'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageCollectionPage;
