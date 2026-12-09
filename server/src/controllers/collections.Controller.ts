import { type Request, type Response } from "express";
import { ObjectId } from "mongodb";
import { toSlug, buildUniqueSlug } from "../utils/slug.js";
import { getDb } from "../config/db.js";
import type { Collection, Item } from "../types/catalog.js";
function isValidObjectId(id: string): boolean {
  return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
}

export async function createCollection(req: Request, res: Response): Promise<void> {
  try {
    const { title, imageUrl, isActive } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      res.status(400).json({ error: "title is required and must be a non-empty string" });
      return;
    }

    if (!imageUrl || typeof imageUrl !== "string" || !imageUrl.trim()) {
      res.status(400).json({ error: "imageUrl is required and must be a valid URL string" });
      return;
    }

    const db = getDb();
    const collections = db.collection<Collection>("collections");

    const baseSlug = toSlug(title);
    const existingSlug = await collections.findOne({ slug: baseSlug });
    const slug = buildUniqueSlug(baseSlug, Boolean(existingSlug));

    const now = new Date();
    const newCollection: Collection = {
      title: title.trim(),
      slug,
      imageUrl: imageUrl.trim(),
      isActive: typeof isActive === "boolean" ? isActive : true,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collections.insertOne(newCollection);
    const created = await collections.findOne({ _id: result.insertedId });

    res.status(201).json({ data: created });
  } catch (error) {
    console.error("createCollection error:", error);
    res.status(500).json({ error: "Failed to create collection" });
  }
}

export async function getCollections(req: Request, res: Response): Promise<void> {
  try {
    const db = getDb();
    const collections = db.collection<Collection>("collections");

    const matchStage: Record<string, unknown> = {};

    if (req.query.active === "true") {
      matchStage.isActive = true;
    } else if (req.query.active === "false") {
      matchStage.isActive = false;
    }

    if (typeof req.query.search === "string" && req.query.search.trim()) {
      matchStage.title = { $regex: req.query.search.trim(), $options: "i" };
    }

    const pipeline = [
      ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
      {
        $lookup: {
          from: "items",
          localField: "_id",
          foreignField: "collectionId",
          as: "matchedItems",
        },
      },
      {
        $addFields: {
          itemCount: { $size: "$matchedItems" },
        },
      },
      {
        $project: {
          matchedItems: 0,
        },
      },
      { $sort: { createdAt: -1 } },
    ];

    const data = await collections.aggregate(pipeline).toArray();
    res.status(200).json({ count: data.length, data });
  } catch (error) {
    console.error("getCollections error:", error);
    res.status(500).json({ error: "Failed to fetch collections" });
  }
}

export async function getCollectionById(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid collection ID format" });
      return;
    }

    const db = getDb();
    const collectionId = new ObjectId(id);

    const collection = await db
      .collection<Collection>("collections")
      .findOne({ _id: collectionId });

    if (!collection) {
      res.status(404).json({ error: "Collection not found" });
      return;
    }

    const relatedItems = await db
      .collection<Item>("items")
      .find({ collectionId })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      data: {
        ...collection,
        items: relatedItems,
      },
    });
  } catch (error) {
    console.error("getCollectionById error:", error);
    res.status(500).json({ error: "Failed to fetch collection" });
  }
}

export async function updateCollection(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid collection ID format" });
      return;
    }

    const { title, imageUrl, description, isActive } = req.body;
    const updateFields: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        res.status(400).json({ error: "title must be a non-empty string" });
        return;
      }
      updateFields.title = title.trim();
      updateFields.slug = toSlug(title);
    }

    if (imageUrl !== undefined) {
      if (typeof imageUrl !== "string" || !imageUrl.trim()) {
        res.status(400).json({ error: "imageUrl must be a non-empty string" });
        return;
      }
      updateFields.imageUrl = imageUrl.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        res.status(400).json({ error: "description must be a string" });
        return;
      }
      updateFields.description = description.trim();
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        res.status(400).json({ error: "isActive must be a boolean" });
        return;
      }
      updateFields.isActive = isActive;
    }

    const db = getDb();
    const collections = db.collection<Collection>("collections");
    const collectionId = new ObjectId(id);

    const existing = await collections.findOne({ _id: collectionId });
    if (!existing) {
      res.status(404).json({ error: "Collection not found" });
      return;
    }

    await collections.updateOne({ _id: collectionId }, { $set: updateFields });
    const updated = await collections.findOne({ _id: collectionId });

    res.status(200).json({ data: updated });
  } catch (error) {
    console.error("updateCollection error:", error);
    res.status(500).json({ error: "Failed to update collection" });
  }
}

export async function deleteCollection(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid collection ID format" });
      return;
    }

    const db = getDb();
    const collectionId = new ObjectId(id);

    const deleteResult = await db
      .collection<Collection>("collections")
      .deleteOne({ _id: collectionId });

    if (deleteResult.deletedCount === 0) {
      res.status(404).json({ error: "Collection not found" });
      return;
    }

    const unlinkResult = await db
      .collection<Item>("items")
      .updateMany({ collectionId }, { $set: { collectionId: null, updatedAt: new Date() } });

    res.status(200).json({
      message: "Collection deleted successfully",
      unlinkedItemsCount: unlinkResult.modifiedCount,
    });
  } catch (error) {
    console.error("deleteCollection error:", error);
    res.status(500).json({ error: "Failed to delete collection" });
  }
}