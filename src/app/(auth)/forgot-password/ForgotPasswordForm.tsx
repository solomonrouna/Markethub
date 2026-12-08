
"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStartPasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { api } from "../../../../convex/_generated/api";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";

const forgotSchema = z.object({
  email: z.email({ error: "Enter a valid email address." }),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordForm() {
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(api.auth);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
  });

  async function onSubmit(values: ForgotValues) {
    const result = await startPasswordRecovery({ email: values.email });

    if (result.success) {
      setSentTo(result.sentTo);
      return;
    }

    switch (result.userError.error) {
      case "EMAIL_NOT_FOUND":
        setSentTo(values.email);
        return;
      case "INVALID_EMAIL":
        setError("email", {
          type: "server",
          message: "That email address doesn’t look valid.",
        });
        return;
      case "RATE_LIMITED":
        setError("root.server", {
          type: "server",
          message: `Too many attempts. Try again in ${Math.ceil(result.userError.retryAfterMs / 1000)} seconds.`,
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

  if (sentTo !== null) {
    return (
      <div className="mt-10">
        <div className="mb-4 h-[3px] w-9 rounded-full bg-gold" />
        <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-navy">
          Check your email
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          If an account exists for <strong>{sentTo}</strong>, we’ve sent a link
          to reset your password. The link works for 10 minutes.
        </p>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Open it in this same browser, because the link only works where you
          asked for it.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <div className="mb-4 h-[3px] w-9 rounded-full bg-gold" />
      <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-navy">
        Forgot your password?
      </h1>
      <p className="mt-2 text-base text-muted">
        Enter your email and we’ll send you a link to choose a new one.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-8 flex flex-col gap-4"
      >
        <Input
          label="Email address"
          type="email"
          autoComplete="username"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        {errors.root?.server?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.root.server.message}
          </p>
        )}

        <Button type="submit" disabled={pending}>
          {pending ? "Sending..." : "Send reset link"}
        </Button>
      </form>
    </div>
  );
}