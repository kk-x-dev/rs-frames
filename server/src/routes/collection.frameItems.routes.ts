import { Router } from "express";
import {
  createFrameItem,
  deleteFrameItem,
  getFrameItemById,
  getFrameItems,
  updateFrameItem,
} from "../controllers/collections.frameItems.Controller.js";

const router = Router({ mergeParams: true });

router.post("/", createFrameItem);
router.get("/", getFrameItems);
router.get("/:frameId", getFrameItemById);
router.put("/:frameId", updateFrameItem);
router.delete("/:frameId", deleteFrameItem);

export default router;
