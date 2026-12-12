"use client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { states } from "@/lib/states";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";

const schema = z.object({
  name: z.string().trim().min(2, { error: "Enter your store name." }).max(80, { error: "Too long." }),
  slug: z.string()
    .min(3, { error: "At least 3 characters." })
    .max(40, { error: "40 characters at most." })
    .regex(/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/, { error: "Use letters, numbers and single hyphens." }),
  description: z.string().trim().min(10, { error: "Write at least 10 characters." }).max(500, { error: "500 characters at most." }),
  state: z.string().min(1, { error: "Choose your state." }),
  city: z.string().trim().min(2, { error: "Enter your city." }).max(80, { error: "Too long." }),
});

type Values = z.infer<typeof schema>;

export function CreateStoreForm({ initial }: { initial?: Values }) {
  const router = useRouter();
  const create = useMutation(api.stores.create);
  const update = useMutation(api.stores.update);
  const isEditing = initial !== undefined;
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<Values>({ resolver: zodResolver(schema), defaultValues: initial });

  async function onSubmit(values: Values) {
    try {
      const { name, description, state, city } = values;
      const { error } = isEditing
        ? await update({ name, description, state, city })
        : await create(values);
      if (error === null) router.replace("/business");
      else if (error === "ALREADY_HAS_STORE") setError("root.server", { message: "You already have a store. Each account can have one store for now." });
      else if (error === "SLUG_TAKEN") setError("slug", { message: "That link name is taken." });
      else setError("root.server", { message: "We couldn’t save your store. Check your details." });
    } catch {
      setError("root.server", { message: "Something went wrong. Please try again." });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <Input label="Store name" error={errors.name?.message} {...register("name")} />
      {isEditing ? (
        <p className="rounded-xl bg-ivory-deep p-3 text-sm text-muted">
          Store link: /store/{initial.slug} (it can’t be changed)
        </p>
      ) : (
        <Input label="Store link name" hint="You can’t change this later. Example: tweezy-gadgets" error={errors.slug?.message} {...register("slug")} />
      )}
      <label className="flex flex-col gap-1 text-sm font-semibold text-navy">
        What do you sell?
        <textarea rows={4} className="rounded-xl border border-field bg-card p-3 font-normal" {...register("description")} />
        <span className="text-danger">{errors.description?.message}</span>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold text-navy">
        State
        <select className="rounded-xl border border-field bg-card p-3 font-normal" {...register("state")}>
          <option value="">Choose a state</option>
          {states.map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="text-danger">{errors.state?.message}</span>
      </label>
      <Input label="City or town" error={errors.city?.message} {...register("city")} />
      <p role="alert" className="text-sm text-danger">{errors.root?.server?.message}</p>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create store"}
      </Button>
    </form>
  );
}