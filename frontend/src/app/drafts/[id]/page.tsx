"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button, Flex, Spinner, Text } from "@radix-ui/themes";
import { ArrowLeft } from "lucide-react";
import { QuizEditor } from "@/components/quiz-editor";
import { toCreateQuizInput, type QuizFormValues } from "@/lib/quiz-form";
import { createQuiz } from "@/services/api";
import {
  deleteDraft,
  getDraft,
  saveDraft,
  type QuizDraft,
} from "@/services/drafts";

export default function DraftDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [draft, setDraft] = useState<QuizDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);

      try {
        const nextDraft = await getDraft(id);

        if (!cancelled) {
          setDraft(nextDraft);

          if (!nextDraft) {
            setError("Draft not found");
          }
        }
      } catch (nextError) {
        if (!cancelled) {
          setError(
            nextError instanceof Error
              ? nextError.message
              : "Failed to load draft",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSaveDraft = async (values: QuizFormValues) => {
    const saved = await saveDraft(values, id);
    setDraft(saved);
  };

  const handlePublishQuiz = async (values: QuizFormValues) => {
    await createQuiz(toCreateQuizInput(values));
    await deleteDraft(id);
    router.push("/quizzes");
  };

  if (loading) {
    return (
      <Flex justify="center" p="9" className="pt-20">
        <Spinner size="3" />
      </Flex>
    );
  }

  if (error || !draft) {
    return (
      <Flex direction="column" gap="3" align="center" p="9" className="pt-20">
        <Text color="red">{error ?? "Draft not found"}</Text>
        <Button variant="soft" onClick={() => router.push("/drafts")}>
          Back to Drafts
        </Button>
      </Flex>
    );
  }

  return (
    <>
      <Flex className="mx-auto w-full max-w-[800px] px-6 pt-10">
        <Button variant="ghost" size="1" onClick={() => router.push("/drafts")}>
          <ArrowLeft size={16} />
          Back to Drafts
        </Button>
      </Flex>
      <QuizEditor
        title="Edit Draft"
        eyebrow="Saved work"
        submitLabel="Publish Quiz"
        initialValues={{
          title: draft.title,
          questions: draft.questions,
        }}
        onSubmit={handlePublishQuiz}
        onSaveDraft={handleSaveDraft}
        saveDraftLabel="Save Changes"
      />
    </>
  );
}
