"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { api } from "../../../../convex/_generated/api";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";

const signupSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  agree: z
    .boolean()
    .refine((value) => value === true, "Please agree to continue."),
});

type SignupValues = z.infer<typeof signupSchema>;

export function SignupForm() {
  const { signUp } = useSignUpWithEmailPassword(api.auth);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: "", password: "", agree: false },
  });

  async function onSubmit(values: SignupValues) {
    const result = await signUp({
      email: values.email,
      password: values.password,
    });

    if (result.success) {
      setSentTo(values.email);
      return;
    }

    const problem = result.userError;
    switch (problem.error) {
      case "INVALID_EMAIL":
        setError("email", { message: "That email address doesn't look valid." });
        break;
      case "EMAIL_TAKEN":
        setError("email", {
          message: "An account already exists with that email address.",
        });
        break;
      case "PASSWORD_TOO_SHORT":
        setError("password", {
          message: `Password must be at least ${problem.minimumLength} characters.`,
        });
        break;
      case "PASSWORD_TOO_LONG":
        setError("password", {
          message: `Password must be at most ${problem.maximumLength} characters.`,
        });
        break;
      case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
        setError("password", {
          message: "Password can't start or end with a space.",
        });
        break;
      case "PASSWORD_TOO_COMMON":
        setError("password", {
          message: "That password is too common. Please choose a different one.",
        });
        break;
      case "RATE_LIMITED":
        setError("root", {
          message: `Too many attempts. Try again in ${Math.ceil(problem.retryAfterMs / 1000)} seconds.`,
        });
        break;
      default:
        console.error("Sign-up failed:", problem);
        setError("root", {
          message: "Something went wrong. Please try again.",
        });
    }
  }

  if (sentTo !== null) {
    return (
      <div className="mt-8">
        <h2 className="font-display text-2xl text-navy">Check your email</h2>
        <p className="mt-3 text-base text-muted">
          We sent a link to{" "}
          <strong className="text-slate-ink">{sentTo}</strong>. Open it to
          confirm your email and finish creating your account.
        </p>
        <p className="mt-3 text-sm text-muted">
          Open the link in this same browser. It only works where you signed up.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8">
      <div className="flex flex-col gap-4">
        <Input
          label="Email address"
          type="email"
          autoComplete="username"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.password?.message}
          {...register("password")}
        />
      </div>

      <label className="mt-5 flex items-start gap-3 text-[13px] leading-5">
        <input
          type="checkbox"
          className="mt-0.5 h-5 w-5 shrink-0 accent-navy"
          {...register("agree")}
        />
        <span>
          I agree to the{" "}
          <a href="#" className="font-semibold text-gold-text">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="font-semibold text-gold-text">
            Privacy Policy
          </a>
        </span>
      </label>
      {errors.agree && (
        <p role="alert" className="mt-2 text-xs text-danger">
          {errors.agree.message}
        </p>
      )}

      {errors.root && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" className="mt-5" disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Create Account"}
      </Button>
    </form>
  );
}