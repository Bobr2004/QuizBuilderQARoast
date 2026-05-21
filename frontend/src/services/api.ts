const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type QuestionType = "BOOLEAN" | "INPUT" | "CHECKBOX";

export type QuizListItem = {
  id: string;
  title: string;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
};

export type QuestionOption = {
  id: string;
  text: string;
  isCorrect: boolean;
  position: number;
};

export type Question = {
  id: string;
  quizId: string;
  type: QuestionType;
  prompt: string;
  position: number;
  answerText: string | null;
  correctBoolean: boolean | null;
  options: QuestionOption[];
};

export type Quiz = {
  id: string;
  title: string;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
};

type CreateBooleanQuestion = {
  type: "BOOLEAN";
  prompt: string;
  correctBoolean: boolean;
};

type CreateInputQuestion = {
  type: "INPUT";
  prompt: string;
  answerText: string;
};

type CreateCheckboxOption = {
  text: string;
  isCorrect: boolean;
};

type CreateCheckboxQuestion = {
  type: "CHECKBOX";
  prompt: string;
  options: CreateCheckboxOption[];
};

export type CreateQuizInput = {
  title: string;
  questions: (
    | CreateBooleanQuestion
    | CreateInputQuestion
    | CreateCheckboxQuestion
  )[];
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;

  return res.json();
}

export async function fetchQuizzes(): Promise<QuizListItem[]> {
  const data = await request<{ quizzes: QuizListItem[] }>("/quizzes");
  return data.quizzes;
}

export async function fetchQuiz(id: string): Promise<Quiz> {
  const data = await request<{ quiz: Quiz }>(`/quizzes/${id}`);
  return data.quiz;
}

export async function createQuiz(input: CreateQuizInput): Promise<Quiz> {
  const data = await request<{ quiz: Quiz }>("/quizzes", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.quiz;
}

export async function deleteQuiz(id: string): Promise<void> {
  await request(`/quizzes/${id}`, { method: "DELETE" });
}
