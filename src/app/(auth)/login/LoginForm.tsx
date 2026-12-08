"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSignInWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { api } from "../../../../convex/_generated/api";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";



 const LoginSchema = z.object({
    email : z.email ({error : "Enter a valid email address"}),
    password : z.string ().min(1 , {error : "Enter your password"}),
 })

 type LoginValues = z.infer <typeof LoginSchema>;

export function LoginForm() {
 const router = useRouter();
 const {signIn, pending} = useSignInWithEmailPassword(api.auth);

const {
    register,
    handleSubmit,
    setError,
    formState : {errors},
 } = useForm <LoginValues>({
    resolver : zodResolver(LoginSchema),
 });


 async function onSubmit(values: LoginValues) {
    const result = await signIn({
      email: values.email,
      password: values.password,
    });

    if (result.status === "complete") {
      router.push("/");
      return;
    }

    switch (result.userError.error) {
      case "USER_NOT_FOUND":
      case "INVALID_CREDENTIALS":
      case "PASSWORD_TOO_SHORT":
      case "PASSWORD_TOO_LONG":
        setError("root.server", {
          type: "server",
         message:
            "That email and password don’t match. If you just signed up, open the link we emailed you first.",
        });
        return;
      case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
        setError("root.server", {
          type: "server",
          message: "Your password can’t start or end with a space.",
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

 return(

    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col"
    >
      <div className="mt-8 flex flex-col gap-4">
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
      </div>

      <div className="mt-4 flex items-center justify-between text-[13px]">
        <label className="flex min-h-11 items-center gap-2.5">
          <input type="checkbox" className="h-5 w-5 accent-navy" />
          Remember me
        </label>
        <Link
          href="/forgot-password"
          className="flex min-h-11 items-center font-semibold text-gold-text"
        >
          Forgot password?
        </Link>
      </div>

      {errors.root?.server?.message && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {errors.root.server.message}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-2">
        {pending ? "Logging in..." : "Log In"}
      </Button>
    </form>
  );


}
