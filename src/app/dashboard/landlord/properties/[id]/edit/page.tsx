"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { landlordApi, propertiesApi, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { PropertyType } from "@/types";
import { useEffect } from "react";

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

export default function EditPropertyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: property, isLoading } = useQuery({
    queryKey: ["property", id],
    queryFn: () => propertiesApi.get(id),
    enabled: !!id,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (property) {
      reset({
        title: property.title,
        description: property.description,
        type: property.type,
        price: property.price,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        areaSqft: property.areaSqft ?? undefined,
        address: property.address,
        city: property.city,
        region: property.region ?? undefined,
        amenities: property.amenities?.join(", ") ?? "",
        images: property.images?.join(", ") ?? "",
      });
    }
  }, [property, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      await landlordApi.updateProperty(id, {
        ...data,
        amenities: data.amenities
          ? data.amenities.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        images: data.images
          ? data.images.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
      });
      toast.success("Property updated!");
      router.push("/dashboard/landlord");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Update failed");
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <h1 className="text-xl font-bold">Edit Property</h1>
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
                {...register("price")}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Input id="bedrooms" label="Bedrooms" type="number" {...register("bedrooms")} />
              <Input id="bathrooms" label="Bathrooms" type="number" {...register("bathrooms")} />
              <Input id="areaSqft" label="Area (sqft)" type="number" {...register("areaSqft")} />
            </div>
            <Input id="address" label="Address" {...register("address")} />
            <div className="grid grid-cols-2 gap-4">
              <Input id="city" label="City" {...register("city")} />
              <Input id="region" label="Region" {...register("region")} />
            </div>
            <Input
              id="amenities"
              label="Amenities (comma-separated)"
              {...register("amenities")}
            />
            <Input
              id="images"
              label="Image URLs (comma-separated)"
              {...register("images")}
            />
            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={isSubmitting}>
                Save Changes
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
