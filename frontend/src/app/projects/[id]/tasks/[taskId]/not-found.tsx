import NotFoundMessage from "../../../../../components/layout/NotFoundMessage";

// أقرب not-found.tsx هو الذي يظهر، فلصفحة المهمة رسالتها
export default function TaskNotFound() {
  return <NotFoundMessage heading="Task not found" />;
}
