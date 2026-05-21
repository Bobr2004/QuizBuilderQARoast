"use client";

import { useRouter } from "next/navigation";
import { QuizEditor } from "@/components/quiz-editor";
import { createQuiz } from "@/services/api";
import { saveDraft } from "@/services/drafts";
import { toCreateQuizInput, type QuizFormValues } from "@/lib/quiz-form";

export default function CreatePage() {
  const router = useRouter();

  const handleCreateQuiz = async (values: QuizFormValues) => {
    await createQuiz(toCreateQuizInput(values));
    router.push("/quizzes");
  };

  const handleSaveDraft = async (values: QuizFormValues) => {
    const draft = await saveDraft(values);
    router.push(`/drafts/${draft.id}`);
  };

  return (
    <QuizEditor
      title="Create"
      eyebrow="Builder"
      submitLabel="Publish Quiz"
      onSubmit={handleCreateQuiz}
      onSaveDraft={handleSaveDraft}
    />
  );
}
