"use client";
import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { states } from "@/lib/states";

const choices = [
  { value: "shop", title: "Shop", text: "Find and buy things" },
  { value: "sell", title: "Sell", text: "Open your own store" },
  { value: "both", title: "Both", text: "Buy and sell with one account" },
];

const titles = ["How will you use MarketHub?", "Tell us about you", "Where are you?"];
const editTitles = ["", "Your details", "Your location"];

const schema = z.object({
  intent: z.enum(["shop", "sell", "both"], { error: "Pick one to continue." }),
  fullName: z.string().trim().min(2, { error: "Enter your full name." }),
  username: z.string().regex(/^[A-Za-z0-9_]{3,20}$/, { error: "3 to 20 letters, numbers or _" }),
  phone: z.string().refine((p) => /^(\+234|0)[789][01]\d{8}$/.test(p.replace(/\s/g, "")), {
    error: "Enter a Nigerian mobile number.",
  }),
  state: z.string().min(1, { error: "Choose your state." }),
  city: z.string().trim().min(2, { error: "Enter your city." }),
});

type Values = z.infer<typeof schema>;

export function ProfileForm({ initial }: { initial?: Values }) {
  const router = useRouter();
  const save = useMutation(api.profiles.saveMine);
  const isEditing = initial !== undefined;
  const firstStep = isEditing ? 1 : 0;
  const headings = isEditing ? editTitles : titles;
  const [step, setStep] = useState(firstStep);
  const { register, handleSubmit, trigger, setError, formState: { errors, isSubmitting } } =
    useForm<Values>({ resolver: zodResolver(schema), defaultValues: initial });

  async function onSubmit(values: Values) {
    try {
      const { error } = await save(values);
      if (error === null) router.push("/");
      else if (error === "USERNAME_TAKEN") {
        setStep(1);
        setError("username", { message: "That username is taken." });
      } else setError("root.server", { message: "We couldn’t save that. Check your details." });
    } catch {
      setError("root.server", { message: "Something went wrong. Try again." });
    }
  }

  async function handleForm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 2) return handleSubmit(onSubmit)();
    const fields: (keyof Values)[] = step === 0 ? ["intent"] : ["fullName", "username", "phone"];
    if (await trigger(fields)) setStep(step + 1);
  }

  return (
    <form onSubmit={handleForm} noValidate>
      <div className="flex gap-2" aria-hidden="true">
        {headings.slice(firstStep).map((title, i) => (
          <div key={title} className={`h-1.5 flex-1 rounded-full ${i <= step - firstStep ? "bg-gold" : "bg-ivory-deep"}`} />
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">Step {step - firstStep + 1} of {3 - firstStep}</p>
      <h1 className="mb-6 mt-1 font-display text-3xl text-navy">{headings[step]}</h1>

      <div className={step === 0 ? "flex flex-col gap-3" : "hidden"}>
        {choices.map((c) => (
          <label key={c.value} className="cursor-pointer rounded-2xl border border-field p-4 text-navy has-checked:border-navy has-checked:bg-navy has-checked:text-ivory has-focus-visible:ring-2 has-focus-visible:ring-gold">
            <input type="radio" value={c.value} className="sr-only" {...register("intent")} />
            <span className="block font-display text-xl">{c.title}</span>
            <span className="block text-sm opacity-80">{c.text}</span>
          </label>
        ))}
        <span className="text-sm text-danger">{errors.intent?.message}</span>
      </div>

      <div className={step === 1 ? "flex flex-col gap-4" : "hidden"}>
        <Input label="Full name" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
        <Input label="Username" error={errors.username?.message} {...register("username")} />
        <Input label="Phone / WhatsApp" type="tel" hint="Example: 08012345678" error={errors.phone?.message} {...register("phone")} />
      </div>

      <div className={step === 2 ? "flex flex-col gap-4" : "hidden"}>
        <label className="flex flex-col gap-1 text-sm font-semibold text-navy">
          State
          <select className="rounded-xl border border-field bg-card p-3 font-normal" {...register("state")}>
            <option value="">Choose a state</option>
            {states.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="text-danger">{errors.state?.message}</span>
        </label>
        <Input label="City or town" error={errors.city?.message} {...register("city")} />
      </div>

      <p role="alert" className="mt-3 text-sm text-danger">{errors.root?.server?.message}</p>
      <div className="mt-4 flex gap-3">
        {step > firstStep && (
          <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>Back</Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {step < 2 ? "Continue" : isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Finish"}
        </Button>
      </div>
    </form>
  );
}