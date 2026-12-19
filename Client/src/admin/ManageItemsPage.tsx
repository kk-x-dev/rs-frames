import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { FaPlus, FaEdit, FaTrashAlt } from 'react-icons/fa';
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

export const ManageItemsPage = () => {
  const [frames, setFrames] = useState<FrameItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

        const items: ApiFrameItem[] = Array.isArray(res.data.data) ? res.data.data : [];
        setFrames(
          items.map((item) => ({
            id: String(item._id ?? item.id ?? ''),
            title: item.title,
            image: item.imageUrl ?? item.image ?? '',
          }))
        );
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
      const res = await axios.delete(`${apiBaseUrl}/items/${frameId}`);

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
      {/* Top Bar: Heading & Add New Frame CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-base-content">Frame Items</h1>
          <p className="text-sm text-base-content/70">
            Manage all frame items ({frames.length} total)
          </p>
        </div>

        <NavLink
          to="add-item"
          className="btn btn-primary w-full gap-2 sm:w-auto"
        >
          <FaPlus className="h-4 w-4" />
          Add New Frame
        </NavLink>
      </div>

      {/* Loading / Empty / Frames Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm text-base-content/70">Loading frame items...</p>
        </div>
      ) : frames.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 py-16 text-center">
          <p className="text-base-content/70">No frame items found.</p>
          <NavLink to="add-item" className="btn btn-primary btn-sm mt-4 gap-2">
            <FaPlus className="h-4 w-4" />
            Add New Frame
          </NavLink>
        </div>
      ) : (
        /* Frames Grid (same card style as ManageCollectionPage) */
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
                    to={`edit-item/${frame.id}`}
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

export default ManageItemsPage;
