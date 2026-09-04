import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#faf3ea]">
      <div className="mx-auto max-w-2xl px-4 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-amber-700 uppercase">
              Profil
            </p>
            <h1 className="font-serif text-3xl text-stone-800">Edit Profile</h1>
          </div>
          <a
            href="/dashboard"
            className="text-sm font-medium text-stone-500 hover:text-stone-800 underline"
          >
            Ke Dashboard
          </a>
        </div>

        <ProfileForm
          name={session.user.name ?? ""}
          email={session.user.email ?? ""}
        />
      </div>
    </div>
  );
}
