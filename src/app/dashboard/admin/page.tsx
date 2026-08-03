"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Users, Building2, ClipboardList, Ban, CheckCircle } from "lucide-react";
import { useState } from "react";

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminApi.users(),
  });

  const { data: properties = [] } = useQuery({
    queryKey: ["admin-properties"],
    queryFn: () => adminApi.properties(),
  });

  const { data: rentals = [] } = useQuery({
    queryKey: ["admin-rentals"],
    queryFn: () => adminApi.rentals(),
  });

  const banMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "ACTIVE" | "BANNED";
    }) => adminApi.updateUser(id, status),
    onSuccess: (_, vars) => {
      toast.success(
        vars.status === "BANNED" ? "User banned" : "User unbanned"
      );
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Failed"),
  });

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const pendingRentals = rentals.filter((r) => r.status === "PENDING").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
      <p className="mt-1 text-slate-500">Platform overview and moderation</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Users", value: users.length, icon: Users },
          { label: "Properties", value: properties.length, icon: Building2 },
          {
            label: "Pending Requests",
            value: pendingRentals,
            icon: ClipboardList,
          },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-4 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">{s.label}</p>
                <p className="text-xl font-bold">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">User Management</h2>
          <input
            className="h-9 rounded-lg border border-slate-300 px-3 text-sm"
            placeholder="Search users…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loadingUsers ? (
          <div className="h-40 animate-pulse rounded-xl bg-slate-200" />
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-500">
                    <th className="px-5 py-3 font-medium">Name</th>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Joined</th>
                    <th className="px-5 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id} className="border-b border-slate-50">
                      <td className="px-5 py-3 font-medium">{u.name}</td>
                      <td className="px-5 py-3 text-slate-500">{u.email}</td>
                      <td className="px-5 py-3">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={u.status} />
                      </td>
                      <td className="px-5 py-3 text-slate-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        {u.role !== "ADMIN" && (
                          <Button
                            size="sm"
                            variant={
                              u.status === "BANNED" ? "outline" : "danger"
                            }
                            className="gap-1"
                            loading={banMutation.isPending}
                            onClick={() =>
                              banMutation.mutate({
                                id: u.id,
                                status:
                                  u.status === "BANNED" ? "ACTIVE" : "BANNED",
                              })
                            }
                          >
                            {u.status === "BANNED" ? (
                              <>
                                <CheckCircle className="h-3.5 w-3.5" /> Unban
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" /> Ban
                              </>
                            )}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
