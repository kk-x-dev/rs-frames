import { type Request, type Response } from "express";
import { ObjectId } from "mongodb";
import { getDb } from "../config/db.js";
import type { Collection, Item } from "../types/catalog.js";
import { escapeRegex } from "../utils/escapeRegex.js";

function isValidObjectId(id: string): boolean {
  return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
}

export async function createFrameItem(req: Request, res: Response): Promise<void> {
  try {
    const { title, imageUrl, price, size, isActive, collectionId: bodyCollectionId } = req.body || {};
    const collectionId = String(req.params.collectionId || bodyCollectionId || "");
    console.log("collection id : ",collectionId)
    if (!isValidObjectId(collectionId)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "Valid collectionId is required",
      });
      return;
    }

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

    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "price is required and must be a non-negative number",
      });
      return;
    }

    if (
      !size ||
      typeof size.height !== "number" ||
      typeof size.width !== "number" ||
      size.height <= 0 ||
      size.width <= 0
    ) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "size with positive height and width is required",
      });
      return;
    }

    if (size.unit && !["in", "cm", "mm"].includes(size.unit)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "size.unit must be 'in', 'cm', or 'mm'",
      });
      return;
    }

    const db = getDb();
    const collectionObjectId = new ObjectId(collectionId);

    const collection = await db
      .collection<Collection>("collections")
      .findOne({ _id: collectionObjectId });

    if (!collection) {
      res.status(404).json({
        ok: false,
        data: null,
        error: "Collection not found",
      });
      return;
    }

    const cleanTitle = title.trim();
    const items = db.collection<Item>("items");

    const existing = await items.findOne({
      title: { $regex: `^${escapeRegex(cleanTitle)}$`, $options: "i" },
    });

    if (existing) {
      res.status(409).json({
        ok: false,
        data: null,
        error: `A frame item with the name "${cleanTitle}" already exists`,
      });
      return;
    }

    const now = new Date();
    const newItem: Item = {
      title: cleanTitle,
      imageUrl: imageUrl.trim(),
      price,
      size: {
        height: size.height,
        width: size.width,
        ...(size.unit ? { unit: size.unit } : {}),
      },
      collectionId: collectionObjectId,
      isActive: typeof isActive === "boolean" ? isActive : true,
      createdAt: now,
      updatedAt: now,
    };

    const result = await items.insertOne(newItem);
    const created = await items.findOne({ _id: result.insertedId });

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
      console.error("createFrameItem error:", error);
      res.status(409).json({
        ok: false,
        data: null,
        error: "A frame item with this name already exists",
      });
      return;
    }

    console.error("createFrameItem error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to create frame item",
    });
  }
}

export async function getFrameItems(req: Request, res: Response): Promise<void> {
  try {
    const db = getDb();
    const filter: Record<string, unknown> = {};

    const collectionIdParam = req.params.collectionId || req.query.collectionId;
    if (collectionIdParam) {
      const collectionId = String(collectionIdParam);
      if (!isValidObjectId(collectionId)) {
        res.status(400).json({
          ok: false,
          data: null,
          error: "Invalid collection ID format",
        });
        return;
      }
      filter.collectionId = new ObjectId(collectionId);
    }

    if (req.query.active === "true") {
      filter.isActive = true;
    } else if (req.query.active === "false") {
      filter.isActive = false;
    }

    if (typeof req.query.search === "string" && req.query.search.trim()) {
      filter.title = { $regex: escapeRegex(req.query.search.trim()), $options: "i" };
    }

    const data = await db
      .collection<Item>("items")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      ok: true,
      data,
      error: null,
    });
  } catch (error) {
    console.error("getFrameItems error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to fetch frame items",
    });
  }
}

export async function getFrameItemById(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.frameId);
    if (!isValidObjectId(id)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "Invalid frame item ID format",
      });
      return;
    }

    const db = getDb();
    const item = await db
      .collection<Item>("items")
      .findOne({ _id: new ObjectId(id) });

    if (!item) {
      res.status(404).json({
        ok: false,
        data: null,
        error: "Frame item not found",
      });
      return;
    }

    res.status(200).json({
      ok: true,
      data: item,
      error: null,
    });
  } catch (error) {
    console.error("getFrameItemById error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to fetch frame item",
    });
  }
}

export async function updateFrameItem(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.frameId);
    if (!isValidObjectId(id)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "Invalid frame item ID format",
      });
      return;
    }

    const { title, imageUrl, price, size, isActive } = req.body || {};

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

    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "price is required and must be a non-negative number",
      });
      return;
    }

    if (
      !size ||
      typeof size.height !== "number" ||
      typeof size.width !== "number" ||
      size.height <= 0 ||
      size.width <= 0
    ) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "size with positive height and width is required",
      });
      return;
    }

    if (size.unit && !["in", "cm", "mm"].includes(size.unit)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "size.unit must be 'in', 'cm', or 'mm'",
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
    const db = getDb();
    const items = db.collection<Item>("items");
    const itemId = new ObjectId(id);

    const existing = await items.findOne({ _id: itemId });
    if (!existing) {
      res.status(404).json({
        ok: false,
        data: null,
        error: "Frame item not found",
      });
      return;
    }

    const duplicate = await items.findOne({
      _id: { $ne: itemId },
      title: { $regex: `^${escapeRegex(cleanTitle)}$`, $options: "i" },
    });

    if (duplicate) {
      res.status(409).json({
        ok: false,
        data: null,
        error: `Another frame item with the name "${cleanTitle}" already exists`,
      });
      return;
    }

    const updateFields = {
      title: cleanTitle,
      imageUrl: imageUrl.trim(),
      price,
      size: {
        height: size.height,
        width: size.width,
        ...(size.unit ? { unit: size.unit } : {}),
      },
      isActive,
      updatedAt: new Date(),
    };

    await items.updateOne({ _id: itemId }, { $set: updateFields });
    const updated = await items.findOne({ _id: itemId });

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
        error: "Another frame item with this name already exists",
      });
      return;
    }

    console.error("updateFrameItem error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to update frame item",
    });
  }
}

export async function deleteFrameItem(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.frameId);
    if (!isValidObjectId(id)) {
      res.status(400).json({
        ok: false,
        data: null,
        error: "Invalid frame item ID format",
      });
      return;
    }

    const db = getDb();
    const deleteResult = await db
      .collection<Item>("items")
      .deleteOne({ _id: new ObjectId(id) });

    if (deleteResult.deletedCount === 0) {
      res.status(404).json({
        ok: false,
        data: null,
        error: "Frame item not found",
      });
      return;
    }

    res.status(200).json({
      ok: true,
      data: { message: "Frame item deleted successfully" },
      error: null,
    });
  } catch (error) {
    console.error("deleteFrameItem error:", error);
    res.status(500).json({
      ok: false,
      data: null,
      error: "Failed to delete frame item",
    });
  }
}
