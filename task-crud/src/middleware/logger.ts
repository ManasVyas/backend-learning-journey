import colors from "colors";
import { NextFunction, Request, Response } from "express";

const logger = (req: Request, res: Response, next: NextFunction) => {
  const methodColors: Record<string, (text: string) => string> = {
    GET: colors.green,
    POST: colors.blue,
    PUT: colors.yellow,
    DELETE: colors.red,
  };

  const colorize = methodColors[req.method] || colors.white;

  const message = `${req.method} ${req.protocol}://${req.get("host")}${req.originalUrl}`;

  console.log(colorize(message));

  next();
};

export default logger;
