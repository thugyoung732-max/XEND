import React from 'react';

import { redirect } from "next/navigation";

import { AuthForm } from "@/components/fairmoney/auth-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Create your account — XEND" };

export default async function SignUpPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.isAdmin ? "/admin" : "/app");

  return (
    <div>
      <p className="fm-label">Open an account</p>
      <h1 className="mt-3 font-display text-[28px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
        Claim your @handle
      </h1>
      <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
        Choose a unique handle for your XEND profile. You can use it to identify your account
        across wallet activity and support requests.
      </p>

      <div className="mt-7">
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
