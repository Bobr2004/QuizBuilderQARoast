"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Flex,
  Heading,
  Text,
  Card,
  Badge,
  Spinner,
  Button,
  Separator,
} from "@radix-ui/themes";
import { ArrowLeft, Check, X } from "lucide-react";
import { fetchQuiz, type Quiz } from "@/services/api";

export default function QuizDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchQuiz(id);
        if (!cancelled) setQuiz(data);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Failed to load quiz");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <Flex justify="center" p="9" className="pt-20">
        <Spinner size="3" />
      </Flex>
    );
  }

  if (error || !quiz) {
    return (
      <Flex direction="column" gap="3" align="center" p="9" className="pt-20">
        <Text color="red">{error ?? "Quiz not found"}</Text>
        <Button variant="soft" onClick={() => router.push("/quizzes")}>
          Back to Quizzes
        </Button>
      </Flex>
    );
  }

  return (
    <Flex
      direction="column"
      gap="6"
      p="6"
      className="mx-auto w-full max-w-[800px] pb-32 pt-10"
    >
      <Flex direction="column" gap="1">
        <Button
          variant="ghost"
          size="1"
          onClick={() => router.push("/quizzes")}
          className="self-start"
        >
          <ArrowLeft size={16} />
          Back to Quizzes
        </Button>
        <Heading size="8" className="mt-2">
          {quiz.title}
        </Heading>
        <Text size="2" color="gray">
          {quiz.questions.length}{" "}
          {quiz.questions.length === 1 ? "question" : "questions"}
        </Text>
      </Flex>

      <Separator size="4" />

      <Flex direction="column" gap="4">
        {quiz.questions.map((question, idx) => (
          <Card key={question.id} size="2">
            <Flex direction="column" gap="3">
              <Flex align="center" gap="2">
                <Text weight="bold" size="2">
                  Q{idx + 1}
                </Text>
                <Badge color="teal" variant="soft" size="1">
                  {question.type === "BOOLEAN"
                    ? "True / False"
                    : question.type === "INPUT"
                      ? "Text Input"
                      : "Checkbox"}
                </Badge>
              </Flex>

              <Text size="3">{question.prompt}</Text>

              <Separator size="2" />

              {question.type === "BOOLEAN" && (
                <Flex align="center" gap="2">
                  <Text size="2" weight="medium">
                    Correct answer:
                  </Text>
                  <Badge
                    color={question.correctBoolean ? "green" : "red"}
                    variant="solid"
                    size="1"
                  >
                    {question.correctBoolean ? "True" : "False"}
                  </Badge>
                </Flex>
              )}

              {question.type === "INPUT" && (
                <Flex align="center" gap="2">
                  <Text size="2" weight="medium">
                    Correct answer:
                  </Text>
                  <Badge color="teal" variant="solid" size="1">
                    {question.answerText}
                  </Badge>
                </Flex>
              )}

              {question.type === "CHECKBOX" && (
                <Flex direction="column" gap="1">
                  {question.options
                    .sort((a, b) => a.position - b.position)
                    .map((option) => (
                      <Flex key={option.id} align="center" gap="2">
                        {option.isCorrect ? (
                          <Check size={16} className="text-green-400" />
                        ) : (
                          <X size={16} className="text-red-400" />
                        )}
                        <Text
                          size="2"
                          color={option.isCorrect ? undefined : "gray"}
                        >
                          {option.text}
                        </Text>
                      </Flex>
                    ))}
                </Flex>
              )}
            </Flex>
          </Card>
        ))}
      </Flex>
    </Flex>
  );
}
