export interface CollectionItem {
  id: string;
  title: string;
  image: string;
  slug?: string;
}

export const COLLECTIONS: CollectionItem[] = [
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