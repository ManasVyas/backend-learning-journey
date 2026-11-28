import express from "express";
import type { Router } from "express";
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from "../controllers/taskController.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  taskBodySchema,
  taskIdSchema,
  taskQuerySchema,
} from "../schemas/task.schema.js";

const router: Router = express.Router();

router.get("/", validate(taskQuerySchema, "query"), getTasks);

router.get("/:id", validate(taskIdSchema, "params"), getTaskById);

router.post("/", validate(taskBodySchema, "body"), createTask);

router.put(
  "/:id",
  validate(taskIdSchema, "params"),
  validate(taskBodySchema, "body"),
  updateTask,
);

router.delete("/:id", validate(taskIdSchema, "params"), deleteTask);

export default router;
