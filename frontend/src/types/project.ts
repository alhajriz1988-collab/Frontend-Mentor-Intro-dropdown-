// نفس شكل ProjectResponse الذي يرجعه الـ API
export interface Project {
  id: number;
  name: string;
  taskCount: number;
  doneCount: number;
}
