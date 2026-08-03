"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { propertiesApi, rentalsApi, ApiError } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { formatPrice, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Bath,
  Bed,
  MapPin,
  Maximize,
  User,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

const requestSchema = z.object({
  moveInDate: z.string().min(1, "Required"),
  durationMonths: z.coerce.number().min(1).max(60),
  message: z.string().optional(),
});

type RequestForm = z.infer<typeof requestSchema>;

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: property, isLoading, error } = useQuery({
    queryKey: ["property", id],
    queryFn: () => propertiesApi.get(id),
    enabled: !!id,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestForm>({
    resolver: zodResolver(requestSchema),
    defaultValues: { durationMonths: 12 },
  });

  const mutation = useMutation({
    mutationFn: (data: RequestForm) =>
      rentalsApi.create({
        propertyId: id,
        moveInDate: data.moveInDate,
        durationMonths: data.durationMonths,
        message: data.message,
      }),
    onSuccess: () => {
      toast.success("Rental request submitted!");
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
      router.push("/dashboard/tenant");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Request failed");
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="aspect-video animate-pulse rounded-xl bg-slate-200" />
        <div className="mt-6 h-8 w-1/2 animate-pulse rounded bg-slate-200" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <p className="text-slate-600">Property not found</p>
        <Link href="/properties">
          <Button variant="outline" className="mt-4">
            Back to listings
          </Button>
        </Link>
      </div>
    );
  }

  const images =
    property.images?.length > 0
      ? property.images
      : [
          "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80",
        ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/properties"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" /> Back to listings
      </Link>

      {/* Gallery */}
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-slate-100">
        <Image
          src={images[0]}
          alt={property.title}
          fill
          className="object-cover"
          priority
          unoptimized
        />
        <div className="absolute left-4 top-4">
          <StatusBadge status={property.status} />
        </div>
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.slice(1, 5).map((src, i) => (
            <div
              key={i}
              className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg"
            >
              <Image src={src} alt="" fill className="object-cover" unoptimized />
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h1 className="text-2xl font-bold text-slate-900">
                {property.title}
              </h1>
              <p className="text-2xl font-bold text-emerald-600">
                {formatPrice(property.price)}
                <span className="text-sm font-normal text-slate-400">/mo</span>
              </p>
            </div>
            <p className="mt-1 flex items-center gap-1 text-slate-500">
              <MapPin className="h-4 w-4" />
              {property.address}, {property.city}
              {property.region ? `, ${property.region}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-slate-600">
            <span className="flex items-center gap-1.5">
              <Bed className="h-4 w-4" /> {property.bedrooms} bedrooms
            </span>
            <span className="flex items-center gap-1.5">
              <Bath className="h-4 w-4" /> {property.bathrooms} bathrooms
            </span>
            {property.areaSqft && (
              <span className="flex items-center gap-1.5">
                <Maximize className="h-4 w-4" /> {property.areaSqft} sqft
              </span>
            )}
            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">
              {property.type}
            </span>
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">Description</h2>
            <p className="mt-2 whitespace-pre-wrap text-slate-600 leading-relaxed">
              {property.description}
            </p>
          </div>

          {property.amenities?.length > 0 && (
            <div>
              <h2 className="font-semibold text-slate-900">Amenities</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-700"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {property.landlord && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
                <User className="h-5 w-5 text-slate-500" />
              </div>
              <div>
                <p className="font-medium text-slate-900">
                  {property.landlord.name}
                </p>
                <p className="text-sm text-slate-500">Landlord</p>
              </div>
            </div>
          )}
        </div>

        {/* Request CTA */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <h2 className="font-semibold text-slate-900">Request to Rent</h2>
              <p className="text-sm text-slate-500">
                Submit a request. Landlord will review it.
              </p>
            </CardHeader>
            <CardContent>
              {!user ? (
                <div className="space-y-3 text-center">
                  <p className="text-sm text-slate-500">
                    Sign in as a tenant to request this property.
                  </p>
                  <Link href={`/auth/login?redirect=/properties/${id}`}>
                    <Button className="w-full">Log in</Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button variant="outline" className="w-full">
                      Create account
                    </Button>
                  </Link>
                </div>
              ) : user.role !== "TENANT" ? (
                <p className="text-sm text-slate-500">
                  Only tenants can submit rental requests.
                </p>
              ) : property.status !== "AVAILABLE" ? (
                <p className="text-sm text-slate-500">
                  This property is currently {property.status.toLowerCase()}.
                </p>
              ) : (
                <form
                  onSubmit={handleSubmit((d) => mutation.mutate(d))}
                  className="space-y-4"
                >
                  <Input
                    id="moveInDate"
                    label="Move-in date"
                    type="date"
                    error={errors.moveInDate?.message}
                    {...register("moveInDate")}
                  />
                  <Input
                    id="durationMonths"
                    label="Duration (months)"
                    type="number"
                    min={1}
                    max={60}
                    error={errors.durationMonths?.message}
                    {...register("durationMonths")}
                  />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-700">
                      Message (optional)
                    </label>
                    <textarea
                      className="flex min-h-[80px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      placeholder="Tell the landlord about yourself..."
                      {...register("message")}
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    loading={mutation.isPending}
                  >
                    Submit Request
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
