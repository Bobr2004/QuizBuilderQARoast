"use client";

import { useForm, useFieldArray, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  Flex,
  Heading,
  Text,
  TextField,
  TextArea,
  Button,
  Card,
  RadioGroup,
  Checkbox,
  IconButton,
  Separator,
  SegmentedControl,
} from "@radix-ui/themes";
import { Plus, Trash2, GripVertical, HelpCircle, Type, CheckSquare } from "lucide-react";
import { createQuiz, type CreateQuizInput } from "@/services/api";
import { z } from "zod";

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(160),
  questions: z
    .array(
      z.object({
        type: z.enum(["BOOLEAN", "INPUT", "CHECKBOX"]),
        prompt: z.string().min(1, "Prompt is required").max(500),
        correctBoolean: z.boolean().optional(),
        answerText: z.string().optional(),
        options: z
          .array(
            z.object({
              text: z.string().min(1, "Option text is required"),
              isCorrect: z.boolean(),
            }),
          )
          .optional(),
      }),
    )
    .min(1, "At least one question is required")
    .superRefine((questions, ctx) => {
      questions.forEach((q, idx) => {
        if (q.type === "INPUT" && (!q.answerText || q.answerText.trim() === "")) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Answer text is required for input questions",
            path: [idx, "answerText"],
          });
        }
        if (q.type === "CHECKBOX") {
          if (!q.options || q.options.length < 2) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "At least 2 options are required",
              path: [idx, "options"],
            });
          } else if (!q.options.some((o) => o.isCorrect)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "At least one option must be correct",
              path: [idx, "options"],
            });
          }
        }
      });
    }),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreatePage() {
  const router = useRouter();
  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      questions: [],
    },
  });

  const {
    fields: questionFields,
    append: appendQuestion,
    remove: removeQuestion,
  } = useFieldArray({ control, name: "questions" });

  const questionTypes = watch("questions");

  const onSubmit = async (data: FormValues) => {
    const payload: CreateQuizInput = {
      title: data.title,
      questions: data.questions.map((q) => {
        if (q.type === "BOOLEAN") {
          return { type: "BOOLEAN" as const, prompt: q.prompt, correctBoolean: q.correctBoolean ?? true };
        }
        if (q.type === "INPUT") {
          return { type: "INPUT" as const, prompt: q.prompt, answerText: q.answerText ?? "" };
        }
        return {
          type: "CHECKBOX" as const,
          prompt: q.prompt,
          options: (q.options ?? []).map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
        };
      }),
    };

    await createQuiz(payload);
    router.push("/quizzes");
  };

  return (
    <Flex direction="column" gap="6" p="6" className="mx-auto w-full max-w-[800px] pb-32 pt-10">
      <Flex direction="column" gap="1">
        <Text size="2" weight="medium" className="uppercase tracking-wide text-cyan-300/80">
          Builder
        </Text>
        <Heading size="8">Create</Heading>
      </Flex>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Flex direction="column" gap="6">
          <Flex direction="column" gap="2">
            <Text size="2" weight="medium">
              Title
            </Text>
            <TextField.Root placeholder="Quiz title" {...register("title")} />
            {errors.title && (
              <Text size="1" color="red">
                {errors.title.message}
              </Text>
            )}
          </Flex>

          <Separator size="4" />

          <Flex direction="column" gap="4">
            <Flex justify="between" align="center">
              <Heading size="4">Questions</Heading>
              <Button
                type="button"
                variant="soft"
                onClick={() =>
                  appendQuestion({
                    type: "BOOLEAN",
                    prompt: "",
                    correctBoolean: true,
                  })
                }
              >
                <Plus size={18} />
                Add Question
              </Button>
            </Flex>

            {errors.questions && !Array.isArray(errors.questions) && (
              <Text size="1" color="red">
                {errors.questions.message}
              </Text>
            )}

            {questionFields.map((field, qIdx) => {
              const type = questionTypes[qIdx]?.type ?? "BOOLEAN";
              return (
                <Card key={field.id} size="2">
                  <Flex direction="column" gap="4">
                    <Flex justify="between" align="center">
                      <Flex align="center" gap="2">
                        <GripVertical size={16} className="text-gray-500" />
                        <Text weight="bold" size="2">
                          Question {qIdx + 1}
                        </Text>
                      </Flex>
                      <IconButton
                        size="1"
                        variant="ghost"
                        color="red"
                        type="button"
                        onClick={() => removeQuestion(qIdx)}
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </Flex>

                    <Flex direction="column" gap="2">
                      <Text size="2" weight="medium">
                        Type
                      </Text>
                      <Controller
                        control={control}
                        name={`questions.${qIdx}.type`}
                        render={({ field: typeField }) => (
                          <SegmentedControl.Root
                            value={typeField.value}
                            onValueChange={typeField.onChange}
                            variant="surface"
                          >
                            <SegmentedControl.Item value="BOOLEAN">
                              <Flex gap="1" align="center" px="1">
                                <HelpCircle size={14} />
                                <Text size="2">True / False</Text>
                              </Flex>
                            </SegmentedControl.Item>
                            <SegmentedControl.Item value="INPUT">
                              <Flex gap="1" align="center" px="1">
                                <Type size={14} />
                                <Text size="2">Text Input</Text>
                              </Flex>
                            </SegmentedControl.Item>
                            <SegmentedControl.Item value="CHECKBOX">
                              <Flex gap="1" align="center" px="1">
                                <CheckSquare size={14} />
                                <Text size="2">Checkbox</Text>
                              </Flex>
                            </SegmentedControl.Item>
                          </SegmentedControl.Root>
                        )}
                      />
                    </Flex>

                    <Flex direction="column" gap="2">
                        <Text size="2" weight="medium">
                          Question body
                        </Text>
                      <TextArea placeholder="Enter your question" {...register(`questions.${qIdx}.prompt`)} />
                      {errors.questions?.[qIdx]?.prompt && (
                        <Text size="1" color="red">
                          {errors.questions[qIdx]?.prompt?.message}
                        </Text>
                      )}
                    </Flex>

                    {type === "BOOLEAN" && (
                      <Flex direction="column" gap="2">
                        <Text size="2" weight="medium">
                          Correct Answer
                        </Text>
                        <Controller
                          control={control}
                          name={`questions.${qIdx}.correctBoolean`}
                          render={({ field: boolField }) => (
                            <RadioGroup.Root
                              value={String(boolField.value ?? true)}
                              onValueChange={(v) => boolField.onChange(v === "true")}
                            >
                              <Flex gap="4">
                                <Text as="label" size="2">
                                  <Flex gap="2" align="center">
                                    <RadioGroup.Item value="true" /> True
                                  </Flex>
                                </Text>
                                <Text as="label" size="2">
                                  <Flex gap="2" align="center">
                                    <RadioGroup.Item value="false" /> False
                                  </Flex>
                                </Text>
                              </Flex>
                            </RadioGroup.Root>
                          )}
                        />
                      </Flex>
                    )}

                    {type === "INPUT" && (
                      <Flex direction="column" gap="2">
                        <Text size="2" weight="medium">
                          Correct Answer
                        </Text>
                        <TextField.Root
                          placeholder="Expected answer"
                          {...register(`questions.${qIdx}.answerText`)}
                        />
                        {errors.questions?.[qIdx]?.answerText && (
                          <Text size="1" color="red">
                            {errors.questions[qIdx]?.answerText?.message}
                          </Text>
                        )}
                      </Flex>
                    )}

                    {type === "CHECKBOX" && (
                      <CheckboxOptions
                        control={control}
                        register={register}
                        qIdx={qIdx}
                        errors={errors}
                      />
                    )}
                  </Flex>
                </Card>
              );
            })}
          </Flex>

          {questionFields.length > 0 && (
            <Button type="submit" size="3" loading={isSubmitting}>
              Create Quiz
            </Button>
          )}
        </Flex>
      </form>
    </Flex>
  );
}

function CheckboxOptions({
  control,
  register,
  qIdx,
  errors,
}: {
  control: ReturnType<typeof useForm<FormValues>>["control"];
  register: ReturnType<typeof useForm<FormValues>>["register"];
  qIdx: number;
  errors: FieldErrors<FormValues>;
}) {
  const {
    fields: optionFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({ control, name: `questions.${qIdx}.options` });

  const questionErrors = errors.questions?.[qIdx];

  return (
    <Flex direction="column" gap="3">
      <Flex justify="between" align="center">
        <Text size="2" weight="medium">
          Options
        </Text>
        <Button
          type="button"
          variant="soft"
          size="1"
          onClick={() =>
            appendOption({ text: "", isCorrect: false })
          }
        >
          <Plus size={14} />
          Add Option
        </Button>
      </Flex>

      {questionErrors?.options && !Array.isArray(questionErrors.options) && (
        <Text size="1" color="red">
          {questionErrors.options.message ?? "Checkbox options are invalid"}
        </Text>
      )}

      <Flex direction="column" gap="2">
        {optionFields.map((optField, oIdx) => (
          <Flex key={optField.id} align="center" gap="2">
            <Controller
              control={control}
              name={`questions.${qIdx}.options.${oIdx}.isCorrect`}
              render={({ field: checkField }) => (
                <Checkbox
                  checked={checkField.value}
                  onCheckedChange={(v) => checkField.onChange(v === true)}
                />
              )}
            />
            <TextField.Root
              className="flex-1"
              placeholder="Option text"
              {...register(`questions.${qIdx}.options.${oIdx}.text`)}
            />
            <IconButton
              size="1"
              variant="ghost"
              color="red"
              type="button"
              onClick={() => removeOption(oIdx)}
            >
              <Trash2 size={14} />
            </IconButton>
          </Flex>
        ))}
        {optionFields.length > 0 && optionFields.length < 2 && (
          <Text size="1" color="red">
            At least 2 options are required
          </Text>
        )}
      </Flex>
    </Flex>
  );
}
