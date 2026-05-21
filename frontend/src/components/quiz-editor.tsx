"use client";

import { useState } from "react";
import {
  useForm,
  useFieldArray,
  Controller,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import {
  Plus,
  Trash2,
  GripVertical,
  HelpCircle,
  Type,
  CheckSquare,
  FilePenLine,
} from "lucide-react";
import {
  createEmptyQuestion,
  createEmptyQuizValues,
  quizFormSchema,
  replaceQuestionType,
  type QuizFormValues,
} from "@/lib/quiz-form";

type QuizEditorProps = {
  title: string;
  eyebrow: string;
  submitLabel: string;
  initialValues?: QuizFormValues;
  onSubmit: (values: QuizFormValues) => Promise<void>;
  onSaveDraft?: (values: QuizFormValues) => Promise<void>;
  saveDraftLabel?: string;
};

export function QuizEditor({
  title,
  eyebrow,
  submitLabel,
  initialValues,
  onSubmit,
  onSaveDraft,
  saveDraftLabel = "Save Draft",
}: QuizEditorProps) {
  const [draftError, setDraftError] = useState<string | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QuizFormValues>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: initialValues ?? createEmptyQuizValues(),
  });

  const {
    fields: questionFields,
    append: appendQuestion,
    remove: removeQuestion,
  } = useFieldArray({ control, name: "questions" });

  const questionTypes = useWatch({ control, name: "questions" }) ?? [];

  const handleDraftSave = async () => {
    if (!onSaveDraft) return;

    setDraftError(null);
    setIsSavingDraft(true);

    try {
      await onSaveDraft(getValues());
    } catch (error) {
      setDraftError(
        error instanceof Error ? error.message : "Failed to save draft",
      );
    } finally {
      setIsSavingDraft(false);
    }
  };

  return (
    <Flex
      direction="column"
      gap="6"
      p="6"
      className="mx-auto w-full max-w-[800px] pb-32 pt-10"
    >
      <Flex direction="column" gap="1">
        <Text
          size="2"
          weight="medium"
          className="uppercase tracking-wide text-cyan-300/80"
        >
          {eyebrow}
        </Text>
        <Heading size="8">{title}</Heading>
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
            <Flex justify="between" align="center" gap="3" wrap="wrap">
              <Heading size="4">Questions</Heading>
              <Button
                type="button"
                variant="soft"
                onClick={() => appendQuestion(createEmptyQuestion())}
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

            {questionFields.map((field, questionIndex) => {
              const type = questionTypes[questionIndex]?.type ?? "BOOLEAN";
              const questionError = errors.questions?.[questionIndex];
              const promptError =
                questionError && "prompt" in questionError
                  ? getErrorMessage(questionError.prompt)
                  : undefined;
              const answerTextError =
                questionError && "answerText" in questionError
                  ? getErrorMessage(questionError.answerText)
                  : undefined;

              return (
                <Card key={field.id} size="2">
                  <Flex direction="column" gap="4">
                    <Flex justify="between" align="center">
                      <Flex align="center" gap="2">
                        <GripVertical size={16} className="text-gray-500" />
                        <Text weight="bold" size="2">
                          Question {questionIndex + 1}
                        </Text>
                      </Flex>
                      <IconButton
                        size="1"
                        variant="ghost"
                        color="red"
                        type="button"
                        onClick={() => removeQuestion(questionIndex)}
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
                        name={`questions.${questionIndex}.type`}
                        render={({ field: typeField }) => (
                          <SegmentedControl.Root
                            value={typeField.value}
                            onValueChange={(nextType) => {
                              const prompt = getValues(
                                `questions.${questionIndex}.prompt`,
                              );
                              setValue(
                                `questions.${questionIndex}`,
                                replaceQuestionType(
                                  nextType as "BOOLEAN" | "INPUT" | "CHECKBOX",
                                  prompt,
                                ),
                                { shouldDirty: true, shouldValidate: true },
                              );
                            }}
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
                      <TextArea
                        placeholder="Enter your question"
                        {...register(`questions.${questionIndex}.prompt`)}
                      />
                      {promptError && (
                        <Text size="1" color="red">
                          {promptError}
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
                          name={`questions.${questionIndex}.correctBoolean`}
                          render={({ field: boolField }) => (
                            <RadioGroup.Root
                              value={String(boolField.value ?? true)}
                              onValueChange={(value) =>
                                boolField.onChange(value === "true")
                              }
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
                          {...register(`questions.${questionIndex}.answerText`)}
                        />
                        {answerTextError && (
                          <Text size="1" color="red">
                            {answerTextError}
                          </Text>
                        )}
                      </Flex>
                    )}

                    {type === "CHECKBOX" && (
                      <CheckboxOptions
                        control={control}
                        register={register}
                        questionIndex={questionIndex}
                        errors={errors}
                      />
                    )}
                  </Flex>
                </Card>
              );
            })}
          </Flex>

          {draftError && (
            <Text size="1" color="red">
              {draftError}
            </Text>
          )}

          <Flex gap="3" wrap="wrap">
            {onSaveDraft && (
              <Button
                type="button"
                size="3"
                variant="soft"
                onClick={handleDraftSave}
                loading={isSavingDraft}
              >
                <FilePenLine size={18} />
                {saveDraftLabel}
              </Button>
            )}
            {questionFields.length > 0 && (
              <Button type="submit" size="3" loading={isSubmitting}>
                {submitLabel}
              </Button>
            )}
          </Flex>
        </Flex>
      </form>
    </Flex>
  );
}

function CheckboxOptions({
  control,
  register,
  questionIndex,
  errors,
}: {
  control: Control<QuizFormValues>;
  register: UseFormRegister<QuizFormValues>;
  questionIndex: number;
  errors: FieldErrors<QuizFormValues>;
}) {
  const {
    fields: optionFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({ control, name: `questions.${questionIndex}.options` });

  const questionErrors = errors.questions?.[questionIndex];
  const optionErrors =
    questionErrors && "options" in questionErrors
      ? questionErrors.options
      : undefined;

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
          onClick={() => appendOption({ text: "", isCorrect: false })}
        >
          <Plus size={14} />
          Add Option
        </Button>
      </Flex>

      {getErrorMessage(optionErrors) && (
        <Text size="1" color="red">
          {getErrorMessage(optionErrors)}
        </Text>
      )}

      <Flex direction="column" gap="2">
        {optionFields.map((optionField, optionIndex) => (
          <Flex key={optionField.id} align="center" gap="2">
            <Controller
              control={control}
              name={`questions.${questionIndex}.options.${optionIndex}.isCorrect`}
              render={({ field: checkField }) => (
                <Checkbox
                  checked={checkField.value}
                  onCheckedChange={(value) =>
                    checkField.onChange(value === true)
                  }
                />
              )}
            />
            <TextField.Root
              className="flex-1"
              placeholder="Option text"
              {...register(
                `questions.${questionIndex}.options.${optionIndex}.text`,
              )}
            />
            <IconButton
              size="1"
              variant="ghost"
              color="red"
              type="button"
              onClick={() => removeOption(optionIndex)}
            >
              <Trash2 size={14} />
            </IconButton>
          </Flex>
        ))}

        {optionFields.map((_, optionIndex) => {
          const optionError =
            optionErrors && Array.isArray(optionErrors)
              ? getNestedTextError(optionErrors[optionIndex])
              : undefined;

          if (!optionError) return null;

          return (
            <Text key={`error-${optionIndex}`} size="1" color="red">
              Option {optionIndex + 1}: {optionError}
            </Text>
          );
        })}
      </Flex>
    </Flex>
  );
}

function getErrorMessage(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null || !("message" in value)) {
    return undefined;
  }

  return typeof value.message === "string" ? value.message : undefined;
}

function getNestedTextError(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null || !("text" in value)) {
    return undefined;
  }

  return getErrorMessage(value.text);
}
