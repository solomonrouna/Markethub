"use client";
import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCompletePasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { api } from "../../../../convex/_generated/api";
import { Input } from "@/components/Input";
import { Button, ButtonLink } from "@/components/Button";

const resetSchema = z.object({
  newPassword: z
    .string()
    .min(8, { error: "Use at least 8 characters." }),
});

type ResetValues = z.infer<typeof resetSchema>;

function Message({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-10">
      <div className="mb-4 h-[3px] w-9 rounded-full bg-gold" />
      <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-navy">
        {title}
      </h1>
      <div className="mt-4 text-base leading-relaxed text-muted">
        {children}
      </div>
    </div>
  );
}

function NewLinkButton() {
  return (
    <ButtonLink href="/forgot-password" className="mt-6">
      Request a new link
    </ButtonLink>
  );
}

function ResetPasswordWithCode({ emailCode }: { emailCode: string }) {
  const state = useCompletePasswordRecovery(api.auth, { emailCode });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
  });

  switch (state.status) {
    case "loading":
      return (
        <Message title="Checking your link">
          <p>One moment...</p>
        </Message>
      );
    case "complete":
      return (
        <Message title="Password changed">
          <p>Your password is updated and you’re signed in.</p>
          <ButtonLink href="/" className="mt-6">
            Continue
          </ButtonLink>
        </Message>
      );
    case "error":
      switch (state.userError.error) {
           case "MISSING_SECRET":
          return (
            <Message title="This link can’t be used here">
              <p>
                It may have already been used, or you asked for it in a
                different browser. You can request a new link.
              </p>
              <NewLinkButton />
            </Message>
          );
        case "INVALID_CHALLENGE":
          return (
            <Message title="This link can’t be used">
              <p>
                Reset links stop working after 10 minutes, or once they have
                been used.
              </p>
              <NewLinkButton />
            </Message>
          );
        case "INCORRECT_CODE":
          return (
            <Message title="This isn’t the latest link">
              <p>Open the newest email we sent you, or request a new link.</p>
              <NewLinkButton />
            </Message>
          );
        default:
          return (
            <Message title="Something went wrong">
              <p>Reload the page to try again, or request a new link.</p>
              <NewLinkButton />
            </Message>
          );
      }
    case "ready":
      break;
  }

  const { completePasswordRecovery, pending } = state;

  async function onSubmit(values: ResetValues) {
    const result = await completePasswordRecovery({
      newPassword: values.newPassword,
    });

    if (result.status === "complete") {
      return;
    }

    switch (result.userError.error) {
      case "INVALID_CHALLENGE":
      case "INCORRECT_CODE":
        return;
      case "PASSWORD_TOO_SHORT":
        setError("newPassword", {
          type: "server",
          message: `Use at least ${result.userError.minimumLength} characters.`,
        });
        return;
      case "PASSWORD_TOO_LONG":
        setError("newPassword", {
          type: "server",
          message: `Use at most ${result.userError.maximumLength} characters.`,
        });
        return;
      case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
        setError("newPassword", {
          type: "server",
          message: "Your password can’t start or end with a space.",
        });
        return;
      case "PASSWORD_TOO_COMMON":
        setError("newPassword", {
          type: "server",
          message:
            "That password is too common. Please choose a different one.",
        });
        return;
      default:
        setError("root.server", {
          type: "server",
          message: "Something went wrong. Please try again.",
        });
        return;
    }
  }

  return (
    <div className="mt-10">
      <div className="mb-4 h-[3px] w-9 rounded-full bg-gold" />
      <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-navy">
        Choose a new password
      </h1>
      <p className="mt-2 text-base text-muted">
        Pick something you will remember, and keep it private.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-8 flex flex-col gap-4"
      >
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />

        {errors.root?.server?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.root.server.message}
          </p>
        )}

        <Button type="submit" disabled={pending}>
          {pending ? "Resetting..." : "Reset password and sign in"}
        </Button>
      </form>
    </div>
  );
}

export function ResetPassword() {
  const searchParams = useSearchParams();
  const emailCode = searchParams.get("code");

  if (emailCode === null) {
    return (
      <Message title="This link is incomplete">
        <p>Use the link from your email, or request a new one.</p>
        <NewLinkButton />
      </Message>
    );
  }

  return <ResetPasswordWithCode emailCode={emailCode} />;
}