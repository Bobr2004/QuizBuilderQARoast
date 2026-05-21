import cors from "cors";
import express from "express";

import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFoundHandler } from "./middleware/not-found-handler.js";
import { quizzesRouter } from "./modules/quizzes/quizzes.routes.js";

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigin,
    }),
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/quizzes", quizzesRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
