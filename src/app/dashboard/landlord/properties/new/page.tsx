"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { landlordApi, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { PropertyType } from "@/types";

const schema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  type: z.enum(["APARTMENT", "HOUSE", "STUDIO", "ROOM", "VILLA", "OFFICE"]),
  price: z.coerce.number().positive(),
  bedrooms: z.coerce.number().min(0),
  bathrooms: z.coerce.number().min(0),
  areaSqft: z.coerce.number().optional(),
  address: z.string().min(3),
  city: z.string().min(2),
  region: z.string().optional(),
  amenities: z.string().optional(),
  images: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const TYPES: PropertyType[] = [
  "APARTMENT",
  "HOUSE",
  "STUDIO",
  "ROOM",
  "VILLA",
  "OFFICE",
];

export default function NewPropertyPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: "APARTMENT", bedrooms: 1, bathrooms: 1 },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await landlordApi.createProperty({
        ...data,
        amenities: data.amenities
          ? data.amenities.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        images: data.images
          ? data.images.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
      });
      toast.success("Property created!");
      router.push("/dashboard/landlord");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to create");
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <h1 className="text-xl font-bold">Add New Property</h1>
          <p className="text-sm text-slate-500">
            Fill in the details for your listing
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="title"
              label="Title"
              error={errors.title?.message}
              {...register("title")}
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                className="flex min-h-[100px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-red-600">
                  {errors.description.message}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Type
                </label>
                <select
                  className="flex h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  {...register("type")}
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                id="price"
                label="Price / month"
                type="number"
                error={errors.price?.message}
                {...register("price")}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Input
                id="bedrooms"
                label="Bedrooms"
                type="number"
                {...register("bedrooms")}
              />
              <Input
                id="bathrooms"
                label="Bathrooms"
                type="number"
                {...register("bathrooms")}
              />
              <Input
                id="areaSqft"
                label="Area (sqft)"
                type="number"
                {...register("areaSqft")}
              />
            </div>
            <Input
              id="address"
              label="Address"
              error={errors.address?.message}
              {...register("address")}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="city"
                label="City"
                error={errors.city?.message}
                {...register("city")}
              />
              <Input id="region" label="Region" {...register("region")} />
            </div>
            <Input
              id="amenities"
              label="Amenities (comma-separated)"
              placeholder="Wifi, Parking, AC"
              {...register("amenities")}
            />
            <Input
              id="images"
              label="Image URLs (comma-separated)"
              placeholder="https://..."
              {...register("images")}
            />
            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={isSubmitting}>
                Create Property
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
