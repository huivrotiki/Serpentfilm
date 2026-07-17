import { getWorks, getSettings } from "@/lib/actions";
import { AdminPanel } from "@/components/AdminPanel";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [works, settings] = await Promise.all([getWorks(), getSettings()]);

  return <AdminPanel initialWorks={works} initialSettings={settings} />;
}
