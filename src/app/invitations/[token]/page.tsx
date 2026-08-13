import Link from "next/link";
import { redirect } from "next/navigation";
import { acceptInvitationAction } from "@/server/actions/invitation-actions";
import { requireUser } from "@/server/auth/session";

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  await requireUser();
  const { token } = await params;
  async function accept() {
    "use server";
    const result = await acceptInvitationAction(token);
    if (result.success) redirect("/team");
  }
  return (
    <main style={{ maxWidth: 520, margin: "80px auto", padding: 24 }}>
      <h1>Project invitation</h1>
      <p>
        Accept this invitation to join the project with the role selected by its owner or
        administrator.
      </p>
      <form action={accept}>
        <button type="submit">Accept invitation</button>
      </form>
      <Link href="/projects">Back to projects</Link>
    </main>
  );
}
