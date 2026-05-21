import { z } from "zod";
import type { CreateQuizInput, Quiz, QuestionType } from "@/services/api";

const optionSchema = z.object({
  text: z.string().min(1, "Option text is required").max(200),
  isCorrect: z.boolean(),
});

const booleanQuestionSchema = z.object({
  type: z.literal("BOOLEAN"),
  prompt: z.string().min(1, "Prompt is required").max(500),
  correctBoolean: z.boolean(),
});

const inputQuestionSchema = z.object({
  type: z.literal("INPUT"),
  prompt: z.string().min(1, "Prompt is required").max(500),
  answerText: z.string().min(1, "Answer text is required").max(500),
});

const checkboxQuestionSchema = z.object({
  type: z.literal("CHECKBOX"),
  prompt: z.string().min(1, "Prompt is required").max(500),
  options: z
    .array(optionSchema)
    .min(2, "At least 2 options are required")
    .refine((options) => options.some((option) => option.isCorrect), {
      message: "At least one option must be correct",
    }),
});

export const quizFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(160),
  questions: z
    .array(
      z.discriminatedUnion("type", [
        booleanQuestionSchema,
        inputQuestionSchema,
        checkboxQuestionSchema,
      ]),
    )
    .min(1, "At least one question is required"),
});

export type QuizFormValues = z.infer<typeof quizFormSchema>;
export type QuizFormQuestion = QuizFormValues["questions"][number];

export function createEmptyQuestion(
  type: QuestionType = "BOOLEAN",
): QuizFormQuestion {
  if (type === "INPUT") {
    return {
      type,
      prompt: "",
      answerText: "",
    };
  }

  if (type === "CHECKBOX") {
    return {
      type,
      prompt: "",
      options: [
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
    };
  }

  return {
    type: "BOOLEAN",
    prompt: "",
    correctBoolean: true,
  };
}

export function replaceQuestionType(
  type: QuestionType,
  prompt: string,
): QuizFormQuestion {
  const question = createEmptyQuestion(type);
  return {
    ...question,
    prompt,
  };
}

export function createEmptyQuizValues(): QuizFormValues {
  return {
    title: "",
    questions: [],
  };
}

export function toCreateQuizInput(values: QuizFormValues): CreateQuizInput {
  return {
    title: values.title,
    questions: values.questions.map((question) => {
      if (question.type === "BOOLEAN") {
        return {
          type: "BOOLEAN" as const,
          prompt: question.prompt,
          correctBoolean: question.correctBoolean,
        };
      }

      if (question.type === "INPUT") {
        return {
          type: "INPUT" as const,
          prompt: question.prompt,
          answerText: question.answerText,
        };
      }

      return {
        type: "CHECKBOX" as const,
        prompt: question.prompt,
        options: question.options.map((option) => ({
          text: option.text,
          isCorrect: option.isCorrect,
        })),
      };
    }),
  };
}

export function fromQuizToFormValues(quiz: Quiz): QuizFormValues {
  return {
    title: quiz.title,
    questions: quiz.questions
      .sort((a, b) => a.position - b.position)
      .map((question) => {
        if (question.type === "BOOLEAN") {
          return {
            type: "BOOLEAN" as const,
            prompt: question.prompt,
            correctBoolean: question.correctBoolean ?? true,
          };
        }

        if (question.type === "INPUT") {
          return {
            type: "INPUT" as const,
            prompt: question.prompt,
            answerText: question.answerText ?? "",
          };
        }

        return {
          type: "CHECKBOX" as const,
          prompt: question.prompt,
          options: question.options
            .slice()
            .sort((a, b) => a.position - b.position)
            .map((option) => ({
              text: option.text,
              isCorrect: option.isCorrect,
            })),
        };
      }),
  };
}
