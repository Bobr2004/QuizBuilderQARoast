import type { QuizFormValues } from "@/lib/quiz-form";

export type QuizDraft = {
  id: string;
  title: string;
  questions: QuizFormValues["questions"];
  createdAt: string;
  updatedAt: string;
};

export type QuizDraftSummary = {
  id: string;
  title: string;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
};

type DraftsStore = Awaited<ReturnType<typeof initDraftsStore>>;

let draftsStorePromise: Promise<DraftsStore> | null = null;

async function initDraftsStore() {
  const { default: localforage } = await import("localforage");
  return localforage.createInstance({
    name: "quiz-builder",
    storeName: "drafts",
  });
}

async function getDraftsStore(): Promise<DraftsStore> {
  if (!draftsStorePromise) {
    draftsStorePromise = initDraftsStore();
  }

  return draftsStorePromise;
}

export async function listDrafts(): Promise<QuizDraftSummary[]> {
  const store = await getDraftsStore();
  const drafts: QuizDraft[] = [];

  await store.iterate<QuizDraft, void>((value) => {
    drafts.push(value);
  });

  return drafts
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .map((draft) => ({
      id: draft.id,
      title: draft.title.trim() || "Untitled draft",
      questionCount: draft.questions.length,
      createdAt: draft.createdAt,
      updatedAt: draft.updatedAt,
    }));
}

export async function getDraft(id: string): Promise<QuizDraft | null> {
  const store = await getDraftsStore();
  return (await store.getItem<QuizDraft>(id)) ?? null;
}

export async function saveDraft(
  values: QuizFormValues,
  id?: string,
): Promise<QuizDraft> {
  const store = await getDraftsStore();
  const existing = id ? await store.getItem<QuizDraft>(id) : null;
  const now = new Date().toISOString();

  const draft: QuizDraft = {
    id: id ?? crypto.randomUUID(),
    title: values.title,
    questions: values.questions,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  await store.setItem(draft.id, draft);
  return draft;
}

export async function deleteDraft(id: string): Promise<void> {
  const store = await getDraftsStore();
  await store.removeItem(id);
}
