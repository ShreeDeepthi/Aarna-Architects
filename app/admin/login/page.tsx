import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/server/admin-auth";
import { adminConfigured } from "@/lib/server/admin-token";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign-in", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  const configured = adminConfigured();
  if (configured && (await isAdmin())) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f3f3f3] px-5 py-12">
      <div className="w-full max-w-[420px] border border-line bg-white p-8 shadow-[1px_1px_3px_rgba(0,0,0,0.08)]">
        <p className="text-center font-heading text-[13px] font-semibold tracking-[0.3em] text-ink">AARNA ARCHITECTS</p>
        <h1 className="mt-2 text-center font-heading text-[26px] font-medium text-ink">Admin sign-in</h1>
        <div className="mt-8">
          {configured ? (
            <LoginForm />
          ) : (
            <div className="space-y-3 text-[15px]" role="status">
              <p className="font-medium text-ink">The admin is not set up yet.</p>
              <p>
                Choose a username and password and add them to the file <code className="bg-snow px-1">.env.local</code> (in the project folder):
              </p>
              <pre className="overflow-x-auto bg-snow p-3 text-[13px] leading-6">ADMIN_USERNAME=your-name{"\n"}ADMIN_PASSWORD=a-long-password</pre>
              <p>Then restart the site and reload this page.</p>
            </div>
          )}
        </div>
        <p className="mt-8 text-center">
          <Link href="/" className="body-link text-[14px]">
            Back to the website
          </Link>
        </p>
      </div>
    </div>
  );
}
