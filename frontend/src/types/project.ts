// Viewer يشاهد، و Member يعدّل المهام، و Owner يدير المشروع
export type ProjectRole = "Viewer" | "Member" | "Owner";

// الأدوار التي يستطيع المالك منحها
export type InvitedRole = Exclude<ProjectRole, "Owner">;

// نفس شكل ProjectResponse الذي يرجعه الـ API
export interface Project {
  id: number;
  name: string;
  taskCount: number;
  doneCount: number;
  role: ProjectRole; // دور المستخدم الحالي
}
