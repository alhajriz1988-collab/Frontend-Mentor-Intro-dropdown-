export type TaskStatus = "Todo" | "InProgress" | "Done";

// نفس شكل TaskResponse الذي يرجعه الـ API
export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  commentCount: number;
}
