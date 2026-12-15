export interface Dimensions {
  height: number;
  width: number;
  unit?: "in" | "cm" | "mm";
}

export interface FrameItem {
  _id?: string; // Changed ObjectId to string for frontend serialization
  title: string;
  imageUrl: string;
  price: number;
  size: Dimensions;
  collectionId?: string | null;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}