import { Router } from "express";
import {
  createFrameItem,
  deleteFrameItem,
  getFrameItemById,
  getFrameItems,
  updateFrameItem,
} from "../controllers/frameItems.Controller.js";

const router = Router({ mergeParams: true });

router.post("/", createFrameItem);
router.get("/", getFrameItems);
router.get("/:id", getFrameItemById);
router.put("/:id", updateFrameItem);
router.delete("/:id", deleteFrameItem);

export default router;
