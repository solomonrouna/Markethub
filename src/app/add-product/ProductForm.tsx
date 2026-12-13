"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// Everything in the form is text. We turn price and stock into numbers when we send them.
const schema = z.object({
  name: z.string().trim().min(2, { error: "Enter the product name." }).max(80, { error: "Too long. 80 characters at most." }),
  description: z.string().trim().max(500, { error: "500 characters at most." }),
  price: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, { error: "Enter a price like 1500 or 1500.50." })
    .refine((v) => Number(v) >= 1 && Number(v) <= 10_000_000, { error: "Price must be between ₦1 and ₦10,000,000." }),
  stock: z
    .string()
    .trim()
    .regex(/^\d+$/, { error: "Enter a whole number, like 5." })
    .refine((v) => Number(v) <= 100_000, { error: "Too many. The maximum is 100,000." }),
});

type Values = z.infer<typeof schema>;

// The product to edit. Leave it out to add a new product.
export type ProductFormInitial = {
  _id: Id<"products">;
  name: string;
  description: string;
  priceKobo: number;
  stock: number;
  imageUrl: string | null;
};

// Plain words for each answer the backend can give
const serverErrors: Record<string, string> = {
  NOT_SIGNED_IN: "Please sign in again.",
  NO_STORE: "Create your store before adding products.",
  NOT_YOUR_PRODUCT: "That product isn’t in your store.",
  INVALID_DETAILS: "We couldn’t save the product. Check the details.",
  FILE_IN_USE: "That picture can’t be used. Choose a different one.",
  FILE_MISSING: "The picture upload didn’t finish. Please try again.",
  TOO_BIG: "That picture is too big. The maximum is 2 MB.",
  WRONG_TYPE: "Use a JPG, PNG or WebP picture.",
};

// Prices are stored in kobo. The seller types naira.
function koboToNaira(kobo: number) {
  return kobo % 100 === 0 ? String(kobo / 100) : (kobo / 100).toFixed(2);
}

export function ProductForm({ initial }: { initial?: ProductFormInitial }) {
  const router = useRouter();
  const isEditing = initial !== undefined;
  const generateUploadUrl = useMutation(api.stores.generateUploadUrl);
  const createProduct = useMutation(api.product.create);
  const updateProduct = useMutation(api.product.update);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState("");

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<Values>({
      resolver: zodResolver(schema),
      defaultValues: initial
        ? {
            name: initial.name,
            description: initial.description,
            price: koboToNaira(initial.priceKobo),
            stock: String(initial.stock),
          }
        : { name: "", description: "", price: "", stock: "" },
    });

  // Free the preview picture from memory when it changes or the page closes
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // A newly chosen picture wins. Otherwise show the product's current picture (when editing).
  const shownPicture = preview ?? initial?.imageUrl ?? null;

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0];
    e.target.value = "";
    if (!chosen) return;
    if (!ALLOWED.includes(chosen.type)) {
      setFileError(serverErrors.WRONG_TYPE);
      return;
    }
    if (chosen.size > MAX_BYTES) {
      setFileError(serverErrors.TOO_BIG);
      return;
    }
    setFileError("");
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  function removeFile() {
    setFile(null);
    setPreview(null);
    setFileError("");
  }

  async function onSubmit(values: Values) {
    try {
      let imageId: Id<"_storage"> | undefined;

      if (file) {
        const ticket = await generateUploadUrl();
        if (ticket.error !== null || ticket.url === undefined) {
          setError("root.server", { message: serverErrors[ticket.error ?? ""] ?? "We couldn’t start the picture upload." });
          return;
        }
        const res = await fetch(ticket.url, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!res.ok) {
          setError("root.server", { message: "The picture upload failed. Please try again." });
          return;
        }
        const body = (await res.json()) as { storageId: Id<"_storage"> };
        imageId = body.storageId;
      }

      const details = {
        name: values.name,
        description: values.description,
        priceKobo: Math.round(Number(values.price) * 100),
        stock: Number(values.stock),
        imageId,
      };

      const result = isEditing
        ? await updateProduct({ productId: initial._id, ...details })
        : await createProduct(details);

      if (result.error === null) router.replace("/business");
      else setError("root.server", { message: serverErrors[result.error] ?? "We couldn’t save the product." });
    } catch {
      setError("root.server", { message: "Something went wrong. Please try again." });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <Input label="Product name" error={errors.name?.message} {...register("name")} />

      <label className="flex flex-col gap-1 text-sm font-semibold text-navy">
        Description (optional)
        <textarea rows={3} className="rounded-xl border border-field bg-card p-3 font-normal" {...register("description")} />
        <span className="text-danger">{errors.description?.message}</span>
      </label>

      <Input label="Price in naira (₦)" hint="Example: 1500" error={errors.price?.message} {...register("price")} />
      <Input label="How many are in stock?" hint="Example: 5" error={errors.stock?.message} {...register("stock")} />

      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-navy">Picture (optional)</span>
        <div className="flex items-center gap-4">
          <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ivory-deep">
            {shownPicture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shownPicture} alt="Product picture" className="size-full object-cover" />
            ) : (
              <span className="px-2 text-center text-xs text-muted">No picture</span>
            )}
          </div>
          <div className="min-w-0">
            <label className="inline-block cursor-pointer rounded-full border border-navy px-4 py-2 text-sm font-bold text-navy focus-within:outline-2 focus-within:outline-offset-2">
              {shownPicture ? "Change picture" : "Choose picture"}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="sr-only" />
            </label>
            {file && (
              <button type="button" onClick={removeFile} className="ml-3 text-sm font-bold text-navy underline">
                {isEditing ? "Keep old picture" : "Remove"}
              </button>
            )}
            <p className="mt-1 text-xs text-muted">JPG, PNG or WebP. Up to 2 MB.</p>
          </div>
        </div>
        <p role="status" aria-live="polite" className="text-sm text-danger">{fileError}</p>
      </div>

      <p role="alert" className="text-sm text-danger">{errors.root?.server?.message}</p>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Add product"}
      </Button>
    </form>
  );
}