import { Router } from "express";
import { createCollection, deleteCollection, getCollectionById, getCollections, updateCollection } from "../controllers/collections.Controller.js";


const router = Router();

router.post("/", createCollection);
router.post("/", createCollection);
router.get("/", getCollections);
router.get("/:id", getCollectionById);
router.put("/:id", updateCollection);
router.delete("/:id", deleteCollection);

export default router;