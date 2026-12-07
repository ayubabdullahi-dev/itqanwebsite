import type { Metadata } from "next";

import { AdminPage } from "@/components/admin/AdminPage";
import ProfileSettings from "@/components/admin/ProfileSettings";
import { requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <AdminPage size="lg">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your profile</h1>
      <p className="mt-1.5 text-muted-foreground">
        Signed in as {user.email} · {user.role === "ADMIN" ? "Administrator" : "Editor"}
      </p>
      <div className="mt-8">
        <ProfileSettings user={user} />
      </div>
    </AdminPage>
  );
}