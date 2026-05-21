"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertDialog,
  Button,
  Card,
  Flex,
  Heading,
  Spinner,
  Text,
} from "@radix-ui/themes";
import { FilePenLine, Plus, Trash2 } from "lucide-react";
import {
  deleteDraft,
  listDrafts,
  type QuizDraftSummary,
} from "@/services/drafts";

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<QuizDraftSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await listDrafts();
      setDrafts(data);
    } catch (nextError) {
      setError(
        nextError instanceof Error
          ? nextError.message
          : "Failed to load drafts",
      );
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
        const data = await listDrafts();
        if (!cancelled) setDrafts(data);
      } catch (nextError) {
        if (!cancelled) {
          setError(
            nextError instanceof Error
              ? nextError.message
              : "Failed to load drafts",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      await deleteDraft(deleteTarget);
      setDrafts((previous) =>
        previous.filter((draft) => draft.id !== deleteTarget),
      );
    } catch (nextError) {
      setError(
        nextError instanceof Error
          ? nextError.message
          : "Failed to delete draft",
      );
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
      <Flex justify="between" align="center" gap="3" wrap="wrap">
        <Flex direction="column" gap="1">
          <Text
            size="2"
            weight="medium"
            className="uppercase tracking-wide text-amber-300/80"
          >
            Saved work
          </Text>
          <Heading size="8">Drafts</Heading>
        </Flex>
        <Link href="/create">
          <Button>
            <Plus size={18} />
            New Quiz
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

      {!loading && !error && drafts.length === 0 && (
        <Flex direction="column" gap="3" align="center" p="9">
          <Heading size="4" weight="regular" color="gray">
            No drafts yet
          </Heading>
          <Text color="gray">
            Save a quiz draft locally to keep working on it later.
          </Text>
          <Link href="/create">
            <Button>
              <Plus size={18} />
              Start Building
            </Button>
          </Link>
        </Flex>
      )}

      {!loading && drafts.length > 0 && (
        <Flex direction="column" gap="4">
          {drafts.map((draft) => (
            <Card key={draft.id} size="2">
              <Flex direction="column" gap="3">
                <Flex justify="between" align="center" gap="3">
                  <Heading size="5" as="h3">
                    {draft.title}
                  </Heading>
                  <Text size="2" color="gray">
                    {draft.questionCount}{" "}
                    {draft.questionCount === 1 ? "question" : "questions"}
                  </Text>
                </Flex>

                <Text size="2" color="gray">
                  Updated {new Date(draft.updatedAt).toLocaleString()}
                </Text>

                <Flex justify="between" gap="3" wrap="wrap">
                  <Link href={`/drafts/${draft.id}`}>
                    <Button variant="solid" size="2">
                      <FilePenLine size={16} />
                      Edit Draft
                    </Button>
                  </Link>

                  <AlertDialog.Root
                    open={deleteTarget === draft.id}
                    onOpenChange={(open) => {
                      if (!open) setDeleteTarget(null);
                    }}
                  >
                    <AlertDialog.Trigger>
                      <Button
                        variant="soft"
                        color="red"
                        size="2"
                        onClick={() => setDeleteTarget(draft.id)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </Button>
                    </AlertDialog.Trigger>
                    <AlertDialog.Content maxWidth="400px">
                      <AlertDialog.Title>Delete Draft</AlertDialog.Title>
                      <AlertDialog.Description size="2">
                        Are you sure you want to delete &ldquo;{draft.title}
                        &rdquo;? This draft only lives on this device.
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
