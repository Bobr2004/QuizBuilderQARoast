import type { Prisma } from "@prisma/client";

import { HttpError } from "../../lib/http-error.js";
import { prisma } from "../../lib/prisma.js";
import type { CreateQuizInput } from "./quizzes.validation.js";

const quizDetailsInclude = {
  questions: {
    orderBy: { position: "asc" },
    include: {
      options: {
        orderBy: { position: "asc" },
      },
    },
  },
} satisfies Prisma.QuizInclude;

export const createQuiz = async (input: CreateQuizInput) => {
  return prisma.quiz.create({
    data: {
      title: input.title,
      questions: {
        create: input.questions.map((question, questionIndex) => ({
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
    include: quizDetailsInclude,
  });
};

export const listQuizzes = async () => {
  const quizzes = await prisma.quiz.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          questions: true,
        },
      },
    },
  });

  return quizzes.map((quiz) => ({
    id: quiz.id,
    title: quiz.title,
    questionCount: quiz._count.questions,
    createdAt: quiz.createdAt,
    updatedAt: quiz.updatedAt,
  }));
};

export const getQuizById = async (id: string) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: quizDetailsInclude,
  });

  if (!quiz) {
    throw new HttpError(404, "Quiz not found");
  }

  return quiz;
};

export const deleteQuiz = async (id: string) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!quiz) {
    throw new HttpError(404, "Quiz not found");
  }

  await prisma.quiz.delete({
    where: { id },
  });
};
