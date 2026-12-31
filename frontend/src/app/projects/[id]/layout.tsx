import LiveUpdates from "../../../components/live/LiveUpdates";

// يلف صفحتي اللوحة والأعضاء، فيخدمهما اتصال مباشر واحد
export default async function ProjectLayout({
  children,
  params,
}: LayoutProps<"/projects/[id]">) {
  const { id } = await params;

  return (
    <>
      {/^\d+$/.test(id) ? <LiveUpdates projectId={Number(id)} /> : null}
      {children}
    </>
  );
}
