import { z } from "zod";

const questionPromptSchema = z.string().trim().min(1).max(500);

export const createQuizSchema = z.object({
  title: z.string().trim().min(1).max(160),
  questions: z
    .array(
      z.discriminatedUnion("type", [
        z.object({
          type: z.literal("BOOLEAN"),
          prompt: questionPromptSchema,
          correctBoolean: z.boolean(),
        }),
        z.object({
          type: z.literal("INPUT"),
          prompt: questionPromptSchema,
          answerText: z.string().trim().min(1).max(500),
        }),
        z.object({
          type: z.literal("CHECKBOX"),
          prompt: questionPromptSchema,
          options: z
            .array(
              z.object({
                text: z.string().trim().min(1).max(250),
                isCorrect: z.boolean(),
              }),
            )
            .min(2)
            .refine((options) => options.some((option) => option.isCorrect), {
              message: "At least one checkbox option must be correct",
            }),
        }),
      ]),
    )
    .min(1),
});

export const quizIdParamSchema = z.object({
  id: z.string().trim().min(1),
});

export type CreateQuizInput = z.infer<typeof createQuizSchema>;
