import { type Request, type Response } from "express";
import { ObjectId } from "mongodb";
import { toSlug, buildUniqueSlug } from "../utils/slug.js";
import { getDb } from "../config/db.js";
import type { Collection, Item } from "../types/catalog.js";
import { escapeRegex } from "../utils/escapeRegex.js";
function isValidObjectId(id: string): boolean {
  return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
}

export async function createCollection(req: Request, res: Response): Promise<void> {
  try {
    const { title, imageUrl, isActive } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "title is required and must be a non-empty string",
      });
      return;
    }

    if (!imageUrl || typeof imageUrl !== "string" || !imageUrl.trim()) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "imageUrl is required and must be a valid URL string",
      });
      return;
    }

    const db = getDb();
    const collections = db.collection<Collection>("collections");

    const cleanTitle = title.trim();
    const slug = toSlug(cleanTitle);

    if (!slug) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "title must contain valid letters or numbers",
      });
      return;
    }

    const existing = await collections.findOne({
      $or: [
        { slug },
        { title: { $regex: `^${escapeRegex(cleanTitle)}$`, $options: "i" } },
      ],
    });

    if (existing) {
      res.status(409).json({
        ok: false,
        data: null,
        error: `A collection with the name "${cleanTitle}" already exists`,
      });
      return;
    }

    const now = new Date();
    const newCollection: Collection = {
      title: cleanTitle,
      slug,
      imageUrl: imageUrl.trim(),
      isActive: typeof isActive === "boolean" ? isActive : true,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collections.insertOne(newCollection);
    const created = await collections.findOne({ _id: result.insertedId });

    res.status(201).json({
      ok: true,
      data: created,
      error: null,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      console.error("createCollection error:", error);
      res.status(409).json({
        ok: false,
        data: null,
        error: "A collection with this name already exists",
      });
      return;
    }

    console.error("createCollection error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to create collection",
    });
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

    res.status(200).json({
      ok: true,
      data,
      error: null,
    });
  } catch (error) {
    console.error("getCollections error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to fetch collections",
    });
  }
}


export async function getCollectionById(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "Invalid collection ID format",
      });
      return;
    }

    const db = getDb();
    const collectionId = new ObjectId(id);

    const collection = await db
      .collection<Collection>("collections")
      .findOne({ _id: collectionId });

    if (!collection) {
      res.status(404).json({
        ok: false,
        data: null,
        error: "Collection not found",
      });
      return;
    }

    const relatedItems = await db
      .collection<Item>("items")
      .find({ collectionId })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      ok: true,
      data: {
        ...collection,
        items: relatedItems,
      },
      error: null,
    });
  } catch (error) {
    console.error("getCollectionById error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to fetch collection",
    });
  }
}

export async function updateCollection(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "Invalid collection ID format",
      });
      return;
    }

    const { title, imageUrl, isActive } = req.body;

    // Require every field explicitly
    if (typeof title !== "string" || !title.trim()) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "title is required and must be a non-empty string",
      });
      return;
    }

    if (typeof imageUrl !== "string" || !imageUrl.trim()) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "imageUrl is required and must be a non-empty string",
      });
      return;
    }

    if (typeof isActive !== "boolean") {
      res.status(400).json({
        ok: false,
        data: null,
        error: "isActive is required and must be a boolean",
      });
      return;
    }

    const cleanTitle = title.trim();
    const slug = toSlug(cleanTitle);

    if (!slug) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "title must contain valid letters or numbers",
      });
      return;
    }

    const db = getDb();
    const collections = db.collection<Collection>("collections");
    const collectionId = new ObjectId(id);

    const existing = await collections.findOne({ _id: collectionId });
    if (!existing) {
      res.status(404).json({
        ok: false,
        data: null,
        error: "Collection not found",
      });
      return;
    }

    // Check if another collection already uses this title or slug
    const duplicate = await collections.findOne({
      _id: { $ne: collectionId },
      $or: [
        { slug },
        { title: { $regex: `^${escapeRegex(cleanTitle)}$`, $options: "i" } },
      ],
    });

    if (duplicate) {
      res.status(409).json({
        ok: false,
        data: null,
        error: `Another collection with the name "${cleanTitle}" already exists`,
      });
      return;
    }

    const updateFields = {
      title: cleanTitle,
      slug,
      imageUrl: imageUrl.trim(),
      isActive,
      updatedAt: new Date(),
    };

    await collections.updateOne({ _id: collectionId }, { $set: updateFields });
    const updated = await collections.findOne({ _id: collectionId });

    res.status(200).json({
      ok: true,
      data: updated,
      error: null,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      res.status(409).json({
        ok: false,
        data: null,
        error: "Another collection with this name already exists",
      });
      return;
    }

    console.error("updateCollection error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to update collection",
    });
  }
}

export async function deleteCollection(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "Invalid collection ID format",
      });
      return;
    }

    const db = getDb();
    const collectionId = new ObjectId(id);

    const deleteResult = await db
      .collection<Collection>("collections")
      .deleteOne({ _id: collectionId });

    if (deleteResult.deletedCount === 0) {
      res.status(404).json({
        ok: false,
        data: null,
        error: "Collection not found",
      });
      return;
    }

    const unlinkResult = await db
      .collection<Item>("items")
      .updateMany({ collectionId }, { $set: { collectionId: null, updatedAt: new Date() } });

    res.status(200).json({
      ok: true,
      data: {
        message: "Collection deleted successfully",
        unlinkedItemsCount: unlinkResult.modifiedCount,
      },
      error: null,
    });
  } catch (error) {
    console.error("deleteCollection error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to delete collection",
    });
  }
}