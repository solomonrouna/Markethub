"use client";

import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useCompleteSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { api } from "../../../../convex/_generated/api";
import { ButtonLink } from "@/components/Button";

function Message({
  title,
  children,
  action,
  alert = false,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  alert?: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col justify-center py-10">
      <div className="mb-4 h-[3px] w-9 rounded-full bg-gold" />
      <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-navy">
        {title}
      </h1>
      {children && (
        <p
          role={alert ? "alert" : undefined}
          className="mt-3 text-base leading-relaxed text-muted"
        >
          {children}
        </p>
      )}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

export function ValidateEmail() {
  const code = useSearchParams().get("code");

  if (code === null) {
    return (
      <Message
        title="This link is incomplete"
        alert
        action={<ButtonLink href="/signup">Back to sign up</ButtonLink>}
      >
        Please use the link from your email.
      </Message>
    );
  }

  return <ValidateEmailWithCode emailCode={code} />;
}

function ValidateEmailWithCode({ emailCode }: { emailCode: string }) {
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode });

  if (state.status === "loading") {
    return (
      <Message
        title="Validating your email"
        action={
          <div className="h-1.5 w-40 animate-pulse rounded-full bg-ivory-deep" />
        }
      >
        One moment…
      </Message>
    );
  }

  if (state.status === "complete") {
    return (
      <Message
        title="Email validated"
        action={<ButtonLink href="/">Continue</ButtonLink>}
      >
        Your account is ready and you’re signed in.
      </Message>
    );
  }

  switch (state.userError.error) {
    case "MISSING_SECRET":
      return (
        <Message
          title="Open this link in the browser you signed up from"
          alert
          action={<ButtonLink href="/signup">Sign up again</ButtonLink>}
        >
          For your security, this link only works in the browser where you
          signed up. Open it there, or sign up again in this browser.
        </Message>
      );
    case "INVALID_CHALLENGE":
      return (
        <Message
          title="This link is no longer valid"
          alert
          action={<ButtonLink href="/signup">Sign up again</ButtonLink>}
        >
          It may have expired or already been used. Sign up again to get a new
          link.
        </Message>
      );
    case "INCORRECT_CODE":
      return (
        <Message
          title="This isn’t the latest link"
          alert
          action={<ButtonLink href="/signup">Sign up again</ButtonLink>}
        >
          Open the newest email we sent you.
        </Message>
      );
    case "EMAIL_TAKEN":
      return (
        <Message
          title="Email already in use"
          alert
          action={<ButtonLink href="/login">Log In</ButtonLink>}
        >
          That address already has an account. Log in instead.
        </Message>
      );
    case "OTHER_ERROR":
      console.error("Validation failed:", state.userError.cause);
      return (
        <Message
          title="Something went wrong"
          alert
          action={<ButtonLink href="/signup">Back to sign up</ButtonLink>}
        >
          We couldn’t validate your email. Please try again.
        </Message>
      );
    default:
      state.userError satisfies never;
      console.error("Validation failed:", state.userError);
      return (
        <Message
          title="Something went wrong"
          alert
          action={<ButtonLink href="/signup">Back to sign up</ButtonLink>}
        >
          We couldn’t validate your email. Please try again.
        </Message>
      );
  }
}