import { Router } from "express";

import { HttpError } from "../../lib/http-error.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import {
  createQuiz,
  deleteQuiz,
  getQuizById,
  listQuizzes,
} from "./quizzes.service.js";
import { createQuizSchema, quizIdParamSchema } from "./quizzes.validation.js";

export const quizzesRouter = Router();

quizzesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = createQuizSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        message: "Invalid quiz payload",
        issues: parsed.error.issues,
      });
      return;
    }

    const quiz = await createQuiz(parsed.data);

    res.status(201).json({ quiz });
  }),
);

quizzesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const quizzes = await listQuizzes();

    res.json({ quizzes });
  }),
);

quizzesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const parsed = quizIdParamSchema.safeParse(req.params);

    if (!parsed.success) {
      throw new HttpError(400, "Invalid quiz id");
    }

    const quiz = await getQuizById(parsed.data.id);

    res.json({ quiz });
  }),
);

quizzesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const parsed = quizIdParamSchema.safeParse(req.params);

    if (!parsed.success) {
      throw new HttpError(400, "Invalid quiz id");
    }

    await deleteQuiz(parsed.data.id);

    res.status(204).send();
  }),
);
