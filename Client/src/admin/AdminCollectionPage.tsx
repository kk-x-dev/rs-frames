import { useState } from 'react';
import { NavLink } from 'react-router';
import { FaPlus, FaEdit, FaTrashAlt } from 'react-icons/fa';

interface CollectionItem {
  id: string;
  title: string;
  slug: string;
  image: string;
}

// Replace with your API / state data
const INITIAL_COLLECTIONS: CollectionItem[] = [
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

export const AdminCollectionPage = () => {
  const [collections, setCollections] = useState<CollectionItem[]>(INITIAL_COLLECTIONS);

  const handleDelete = (id: string, title: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${title}"?`);
    if (!confirmed) return;

    // TODO: Call your delete API here
    setCollections((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      {/* Top Bar: Heading & Create Button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-base-content">Collections</h1>
          <p className="text-sm text-base-content/70">
            Manage your frame collections ({collections.length} total)
          </p>
        </div>

        <NavLink to="add-collection" className="btn btn-primary gap-2 self-start sm:self-auto">
          <FaPlus className="h-4 w-4" />
          Create New Collection
        </NavLink>
      </div>

      {/* Empty State */}
      {collections.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 py-16 text-center">
          <p className="text-base-content/70">No collections found.</p>
          <NavLink to="../add-collection" className="btn btn-primary btn-sm mt-4 gap-2">
            <FaPlus className="h-4 w-4" />
            Create Your First Collection
          </NavLink>
        </div>
      ) : (
        /* Collections Grid */
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {collections.map((item) => (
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

              {/* Card Body: Title & Actions */}
              <div className="card-body items-center p-4 text-center sm:p-5">
                <h3 className="card-title line-clamp-1 text-base font-bold text-base-content sm:text-lg">
                  {item.title}
                </h3>

                <div className="card-actions mt-3 flex w-full flex-col gap-2">
                  {/* Add Frame Item Action */}
                  <NavLink
                    to={`manage-collection/${item.id}`}
                    className="btn btn-primary btn-sm w-full gap-1.5"
                    aria-label={`Add item to ${item.title}`}
                  >
                    <FaPlus className="h-3.5 w-3.5" />
                    <span>Manage Collection</span>
                  </NavLink>

                  {/* Edit & Delete Row */}
                  <div className="grid w-full grid-cols-2 gap-2">
                    <NavLink
                      to={`edit-collection/${item.id}`}
                      className="btn btn-outline btn-sm gap-1.5"
                      aria-label={`Edit ${item.title}`}
                    >
                      <FaEdit className="h-4 w-4" />
                      <span>Edit</span>
                    </NavLink>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.title)}
                      className="btn btn-outline btn-error btn-sm gap-1.5"
                      aria-label={`Delete ${item.title}`}
                    >
                      <FaTrashAlt className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default AdminCollectionPage