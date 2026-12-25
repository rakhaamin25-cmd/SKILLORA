import { AdminWorkspace } from "@/components/admin/AdminWorkspace";

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return <AdminWorkspace section={section} />;
}
