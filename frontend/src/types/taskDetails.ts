import type { TaskStatus } from "./task";

// نفس أشكال TaskDetailsResponse وما بداخله في الـ API
export interface TaskDetails {
  id: number;
  title: string;
  status: TaskStatus;
  dueDate: string | null;
  projectId: number;
  projectName: string;
  canEdit: boolean;
  comments: Comment[];
  activity: Activity[];
}

export interface Comment {
  id: number;
  author: string;
  body: string;
  createdAt: string;
  canDelete: boolean;
}

interface ActivityBase {
  id: number;
  actor: string;
  createdAt: string;
}

// كل نوع له قيمه. حين نفحص type يعرف TypeScript نوع oldValue و newValue.
export type Activity = ActivityBase &
  (
    | { type: "Created" }
    | { type: "Renamed"; oldValue: string; newValue: string }
    | { type: "Moved"; oldValue: TaskStatus; newValue: TaskStatus }
    | {
        type: "DueDateChanged";
        oldValue: string | null;
        newValue: string | null;
      }
  );
