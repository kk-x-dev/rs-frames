import { useState } from 'react';
import { NavLink, useParams } from 'react-router';
import { FaPlus, FaEdit, FaTrashAlt, FaArrowLeft } from 'react-icons/fa';

interface FrameItem {
  id: string;
  title: string;
  image: string;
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

export const ManageCollection = () => {
  const { id } = useParams<{ id: string }>();
  const [frames, setFrames] = useState<FrameItem[]>(INITIAL_FRAMES);

  const collectionName = (id && COLLECTION_NAMES[id]) || `Collection #${id ?? 'Unknown'}`;

  const handleDelete = (frameId: string, title: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${title}"?`);
    if (!confirmed) return;

    setFrames((prev) => prev.filter((item) => item.id !== frameId));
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

      {/* Empty State */}
      {frames.length === 0 ? (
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
                  src={frame.image}
                  alt={frame.title}
                  loading="lazy"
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
                    className="btn btn-outline btn-error btn-sm gap-1.5"
                    aria-label={`Delete ${frame.title}`}
                  >
                    <FaTrashAlt className="h-4 w-4" />
                    <span>Delete</span>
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

export default ManageCollection;
