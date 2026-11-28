import { NextFunction, Request, Response } from "express";

interface AppError extends Error {
  status?: number;
}

const notFound = (req: Request, res: Response, next: NextFunction) => {
  const error: AppError = new Error("Not Found");
  error.status = 404;
  next(error);
};

export default notFound;
