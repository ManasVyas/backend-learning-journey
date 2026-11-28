import fs from "fs/promises";
import path from "path";
import type { NextFunction, Request, Response } from "express";
import { randomUUID } from "crypto";

interface AppError extends Error {
  status?: number;
}

interface TaskQueryParams {
  page?: string;
  limit?: string;
}

type ApiError = {
  msg: string;
  errors?: unknown;
};

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
}

interface PaginatedTasks {
  data: Task[];
  pagination: {
    totalTasks: number;
    totalPages: number;
    currentPage: number;
    limit: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

type RequestBodyTask = Omit<Task, "id">;

const DEFAULT_PAGE_SIZE = "1";
const DEFAULT_PAGE_LIMIT = "2";

const tasksPath = path.join(process.cwd(), "src/data/tasks.json");

const readTasks = async (): Promise<Task[]> => {
  const data = await fs.readFile(tasksPath, "utf-8");
  return JSON.parse(data) as Task[];
};

const writeTasks = async (tasks: Task[]): Promise<void> => {
  await fs.writeFile(tasksPath, JSON.stringify(tasks, null, 2));
};

export const getTasks = async (
  req: Request<{}, {}, {}, TaskQueryParams>,
  res: Response<PaginatedTasks>,
  next: NextFunction,
) => {
  try {
    const tasks = await readTasks();
    const { page, limit } = req.query;

    const reqPage = parseInt(page || DEFAULT_PAGE_SIZE);
    const reqLimit = parseInt(limit || DEFAULT_PAGE_LIMIT);

    const totalTasks = tasks.length;
    const totalPages = Math.ceil(totalTasks / reqLimit);

    const startIndex = (reqPage - 1) * reqLimit;
    const endIndex = startIndex + reqLimit;

    const paginatedTasks = tasks.slice(startIndex, endIndex);

    const hasNextPage = parseInt(page || "") < totalPages;
    const hasPreviousPage = parseInt(page || "") > 1;

    return res.status(200).json({
      data: paginatedTasks,
      pagination: {
        totalTasks,
        totalPages,
        currentPage: reqPage,
        limit: reqLimit,
        hasNextPage,
        hasPreviousPage,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getTaskById = async (
  req: Request<{ id: string }>,
  res: Response<Task | ApiError>,
  next: NextFunction,
) => {
  try {
    const tasks = await readTasks();
    const task = tasks.find((task) => task.id === req.params.id);

    if (!task) {
      const error: AppError = new Error("Task not found!");
      error.status = 404;
      return next(error);
    }

    return res.status(200).json(task);
  } catch (error) {
    return next(error);
  }
};

export const createTask = async (
  req: Request<{}, {}, RequestBodyTask>,
  res: Response<Task[] | ApiError>,
  next: NextFunction,
) => {
  try {
    const tasks = await readTasks();

    const newTask: Task = {
      id: randomUUID(),
      title: req.body.title,
      description: req.body.description || "",
      status: req.body.status,
      createdAt: req.body.createdAt,
    };

    tasks.push(newTask);
    await writeTasks(tasks);
    res.status(201).json(tasks);
  } catch (error) {
    return next(error);
  }
};

export const updateTask = async (
  req: Request<{ id: string }, {}, RequestBodyTask>,
  res: Response<Task[] | ApiError>,
  next: NextFunction,
) => {
  try {
    const tasks = await readTasks();
    const taskIndex = tasks.findIndex((task) => task.id === req.params.id);

    if (taskIndex === -1) {
      const error: AppError = new Error(`Task not found!`);
      error.status = 404;
      return next(error);
    }

    const task = tasks[taskIndex];

    const updatedTask: Task = {
      id: task.id,
      title: req.body.title,
      description: req.body.description || "",
      status: req.body.status,
      createdAt: req.body.createdAt,
    };

    tasks[taskIndex] = updatedTask;

    await writeTasks(tasks);

    res.status(200).json(tasks);
  } catch (error) {
    return next(error);
  }
};

export const deleteTask = async (
  req: Request<{ id: string }>,
  res: Response<Task[] | ApiError>,
  next: NextFunction,
) => {
  try {
    const tasks = await readTasks();
    const task = tasks.find((task) => task.id === req.params.id);

    if (!task) {
      const error: AppError = new Error(`Task not found!`);
      error.status = 404;
      return next(error);
    }

    const updatedTasks = tasks.filter((task) => task.id !== req.params.id);
    await writeTasks(updatedTasks);
    return res.status(200).json(updatedTasks);
  } catch (error) {
    return next(error);
  }
};
