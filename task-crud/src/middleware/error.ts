import { ErrorRequestHandler, NextFunction, Request, Response } from "express";

interface AppError extends Error {
  status?: number;
}

const errorHandler: ErrorRequestHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err.status) {
    return res.status(err.status).json({ msg: err.message });
  }
  res.status(500).json({ msg: err.message });
};

export default errorHandler;
