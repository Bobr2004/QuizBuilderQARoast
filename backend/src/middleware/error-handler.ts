import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler } from "express";

import { HttpError } from "../lib/http-error.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  void next;

  if (error instanceof HttpError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      res.status(404).json({ message: "Resource not found" });
      return;
    }
  }

  console.error(error);
  res.status(500).json({ message: "Internal server error" });
};
