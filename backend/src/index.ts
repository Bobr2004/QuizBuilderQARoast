import { PrismaClient } from "@prisma/client";
import cors from "cors";
import dotenv from "dotenv";
import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const port = Number(process.env.PORT ?? 4000);

const createQuizSchema = z.object({
  title: z.string().trim().min(1).max(160),
  questions: z
    .array(
      z.discriminatedUnion("type", [
        z.object({
          type: z.literal("BOOLEAN"),
          prompt: z.string().trim().min(1).max(500),
          correctBoolean: z.boolean(),
        }),
        z.object({
          type: z.literal("INPUT"),
          prompt: z.string().trim().min(1).max(500),
          answerText: z.string().trim().min(1).max(500),
        }),
        z.object({
          type: z.literal("CHECKBOX"),
          prompt: z.string().trim().min(1).max(500),
          options: z
            .array(
              z.object({
                text: z.string().trim().min(1).max(250),
                isCorrect: z.boolean(),
              }),
            )
            .min(2),
        }),
      ]),
    )
    .min(1),
});

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
  }),
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/create-quiz", async (req, res, next) => {
  const parsed = createQuizSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      message: "Invalid quiz payload",
      issues: parsed.error.issues,
    });
    return;
  }

  try {
    const quiz = await prisma.quiz.create({
      data: {
        title: parsed.data.title,
        questions: {
          create: parsed.data.questions.map((question, questionIndex) => ({
            type: question.type,
            prompt: question.prompt,
            position: questionIndex,
            answerText: question.type === "INPUT" ? question.answerText : null,
            correctBoolean:
              question.type === "BOOLEAN" ? question.correctBoolean : null,
            options:
              question.type === "CHECKBOX"
                ? {
                    create: question.options.map((option, optionIndex) => ({
                      text: option.text,
                      isCorrect: option.isCorrect,
                      position: optionIndex,
                    })),
                  }
                : undefined,
          })),
        },
      },
      include: {
        questions: {
          orderBy: { position: "asc" },
          include: {
            options: {
              orderBy: { position: "asc" },
            },
          },
        },
      },
    });

    res.status(201).json({ quiz });
  } catch (error) {
    next(error);
  }
});

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  void _next;
  console.error(error);
  res.status(500).json({ message: "Internal server error" });
};

app.use(errorHandler);

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});

const shutdown = async () => {
  await prisma.$disconnect();
  process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
