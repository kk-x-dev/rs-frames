import { ObjectId } from "mongodb";

export interface Dimensions {
  height: number;
  width: number;
  unit?: "in" | "cm" | "mm";
}

export interface Collection {
  _id?: ObjectId;
  title: string;
  slug: string;
  imageUrl: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Item {
  _id?: ObjectId;
  title: string;
  imageUrl: string;
  price: number;
  size: Dimensions;
  collectionId?: ObjectId | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}