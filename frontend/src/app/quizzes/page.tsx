"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Card,
  Flex,
  Text,
  Heading,
  Button,
  Spinner,
  AlertDialog,
} from "@radix-ui/themes";
import { Trash2, Plus } from "lucide-react";
import Link from "next/link";
import { fetchQuizzes, deleteQuiz, type QuizListItem } from "@/services/api";

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchQuizzes();
      setQuizzes(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchQuizzes();
        if (!cancelled) setQuizzes(data);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Failed to load quizzes");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteQuiz(deleteTarget);
      setQuizzes((prev) => prev.filter((q) => q.id !== deleteTarget));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete quiz");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <Flex
      direction="column"
      gap="6"
      p="6"
      className="mx-auto w-full max-w-[800px] pb-32 pt-10"
    >
      <Flex justify="between" align="center">
        <Flex direction="column" gap="1">
          <Text
            size="2"
            weight="medium"
            className="uppercase tracking-wide text-teal-300/80"
          >
            Dashboard
          </Text>
          <Heading size="8">Quizzes</Heading>
        </Flex>
        <Link href="/create">
          <Button>
            <Plus size={18} />
            Create Quiz
          </Button>
        </Link>
      </Flex>

      {error && (
        <Flex direction="column" gap="2" align="center" p="4">
          <Text color="red">{error}</Text>
          <Button variant="soft" onClick={load}>
            Retry
          </Button>
        </Flex>
      )}

      {loading && (
        <Flex justify="center" p="9">
          <Spinner size="3" />
        </Flex>
      )}

      {!loading && !error && quizzes.length === 0 && (
        <Flex direction="column" gap="3" align="center" p="9">
          <Heading size="4" weight="regular" color="gray">
            No quizzes yet
          </Heading>
          <Text color="gray">Create your first quiz to get started.</Text>
          <Link href="/create">
            <Button>
              <Plus size={18} />
              Create Quiz
            </Button>
          </Link>
        </Flex>
      )}

      {!loading && quizzes.length > 0 && (
        <Flex direction="column" gap="4">
          {quizzes.map((quiz) => (
            <Card key={quiz.id} size="2">
              <Flex direction="column" gap="3">
                <Flex justify="between" align="center">
                  <Heading size="5" as="h3">
                    {quiz.title}
                  </Heading>
                  <Text size="2" color="gray">
                    {quiz.questionCount}{" "}
                    {quiz.questionCount === 1 ? "question" : "questions"}
                  </Text>
                </Flex>
                <Flex justify="between">
                  <Link href={`/quizzes/${quiz.id}`}>
                    <Button variant="solid" size="2">
                      Open
                    </Button>
                  </Link>
                  <AlertDialog.Root
                    open={deleteTarget === quiz.id}
                    onOpenChange={(open) => {
                      if (!open) setDeleteTarget(null);
                    }}
                  >
                    <AlertDialog.Trigger>
                      <Button
                        variant="soft"
                        color="red"
                        size="2"
                        onClick={() => setDeleteTarget(quiz.id)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </Button>
                    </AlertDialog.Trigger>
                    <AlertDialog.Content maxWidth="400px">
                      <AlertDialog.Title>Delete Quiz</AlertDialog.Title>
                      <AlertDialog.Description size="2">
                        Are you sure you want to delete &ldquo;{quiz.title}
                        &rdquo;? This action cannot be undone.
                      </AlertDialog.Description>
                      <Flex gap="3" mt="4" justify="end">
                        <AlertDialog.Cancel>
                          <Button variant="soft" color="gray">
                            Cancel
                          </Button>
                        </AlertDialog.Cancel>
                        <AlertDialog.Action>
                          <Button
                            variant="solid"
                            color="red"
                            loading={deleting}
                            onClick={handleDelete}
                          >
                            Delete
                          </Button>
                        </AlertDialog.Action>
                      </Flex>
                    </AlertDialog.Content>
                  </AlertDialog.Root>
                </Flex>
              </Flex>
            </Card>
          ))}
        </Flex>
      )}
    </Flex>
  );
}
