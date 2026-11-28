import type { NextFunction, Request, RequestHandler, Response } from "express";
import { z } from "zod";

export const validate = (
  schema: z.ZodType,
  target: "body" | "params" | "query" = "body",
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      return res.status(400).json({
        msg: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      });
    }

    if (target === "body") {
      req.body = result.data;
    } else {
      res.locals[target] = result.data;
    }

    next();
  };
};
