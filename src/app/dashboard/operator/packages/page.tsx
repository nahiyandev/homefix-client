"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Loader2,
  Package,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, packageApi } from "@/lib/api";
import type { ServicePackage } from "@/types/auth";

export default function OperatorPackagesPage() {
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [includedItems, setIncludedItems] = useState<string[]>([""]);
  const [creating, setCreating] = useState(false);

  // Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editItems, setEditItems] = useState<string[]>([""]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadPackages = async () => {
      setIsLoading(true);
      try {
        const res = await packageApi.mine();
        if (active) {
          setPackages(res.packages || []);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load service packages."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadPackages();

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    const numericPrice = Number(price);
    const cleanedItems = includedItems.map((i) => i.trim()).filter(Boolean);

    if (trimmedName.length < 2) {
      toast.error("Package name must be at least 2 characters.");
      return;
    }
    if (trimmedDesc.length < 3) {
      toast.error("Please provide a short package description.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Please enter a valid positive price in BDT.");
      return;
    }
    if (cleanedItems.length === 0) {
      toast.error("Please add at least one included item.");
      return;
    }

    setCreating(true);
    try {
      const res = await packageApi.create({
        name: trimmedName,
        description: trimmedDesc,
        price: Math.round(numericPrice),
        includedItems: cleanedItems,
      });

      setPackages((prev) => [res.package, ...prev]);
      setName("");
      setDescription("");
      setPrice("");
      setIncludedItems([""]);
      toast.success(`Package '${res.package.name}' created.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to create service package."
      );
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (pkg: ServicePackage) => {
    setEditingId(pkg.id);
    setEditName(pkg.name);
    setEditDescription(pkg.description);
    setEditPrice(String(pkg.price));
    setEditItems(pkg.includedItems.length > 0 ? [...pkg.includedItems] : [""]);
  };

  const handleSaveEdit = async (id: string) => {
    const trimmedName = editName.trim();
    const trimmedDesc = editDescription.trim();
    const numericPrice = Number(editPrice);
    const cleanedItems = editItems.map((i) => i.trim()).filter(Boolean);

    if (trimmedName.length < 2) {
      toast.error("Package name must be at least 2 characters.");
      return;
    }
    if (trimmedDesc.length < 3) {
      toast.error("Please provide a short package description.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Please enter a valid positive price in BDT.");
      return;
    }
    if (cleanedItems.length === 0) {
      toast.error("Please include at least one item.");
      return;
    }

    setSavingId(id);
    try {
      const res = await packageApi.update(id, {
        name: trimmedName,
        description: trimmedDesc,
        price: Math.round(numericPrice),
        includedItems: cleanedItems,
      });
      setPackages((prev) =>
        prev.map((item) => (item.id === id ? res.package : item))
      );
      setEditingId(null);
      toast.success(`Package '${res.package.name}' updated.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update service package."
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (pkg: ServicePackage) => {
    setDeletingId(pkg.id);
    try {
      await packageApi.remove(pkg.id);
      setPackages((prev) => prev.filter((item) => item.id !== pkg.id));
      toast.success(`Package '${pkg.name}' deleted.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to delete service package."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-200 bg-linear-to-r from-sky-50 via-white to-sky-50/60 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-sky-700 uppercase">
            Provider Offerings
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Service Packages
          </h1>
          <p className="text-sm text-slate-600">
            Create fixed-price home service packages with clear included items
            that customers can pick while booking.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 shadow-2xs">
          <Package className="size-3.5 text-sky-600" />
          {packages.length} {packages.length === 1 ? "package" : "packages"}
        </span>
      </div>

      {/* Create Package Form */}
      <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Plus className="size-4 text-sky-600" />
            Create New Service Package
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="pkg-name">Package Name</Label>
                <Input
                  id="pkg-name"
                  type="text"
                  placeholder="e.g. Full Home Deep Cleaning"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={creating}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pkg-price">Price (BDT)</Label>
                <Input
                  id="pkg-price"
                  type="number"
                  min={1}
                  placeholder="e.g. 2500"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  disabled={creating}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pkg-desc">Description</Label>
              <textarea
                id="pkg-desc"
                rows={2}
                placeholder="Describe what this service package covers..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={creating}
                required
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Included Items</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={creating}
                  onClick={() => setIncludedItems((prev) => [...prev, ""])}
                  className="h-7 gap-1 border-sky-200 text-xs text-sky-700 hover:bg-sky-50"
                >
                  <Plus className="size-3.5" />
                  Add Item
                </Button>
              </div>

              <div className="space-y-2">
                {includedItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      type="text"
                      placeholder={`Included item ${idx + 1} (e.g. Kitchen degreasing & sink polish)`}
                      value={item}
                      onChange={(e) =>
                        setIncludedItems((prev) =>
                          prev.map((val, i) => (i === idx ? e.target.value : val))
                        )
                      }
                      disabled={creating}
                    />
                    {includedItems.length > 1 ? (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Remove item"
                        disabled={creating}
                        onClick={() =>
                          setIncludedItems((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="shrink-0 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <Button
                type="submit"
                disabled={creating}
                className="gap-1.5 rounded-xl bg-sky-600 text-white hover:bg-sky-700"
              >
                {creating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="size-4" />
                    Create Package
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Packages List */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <Package className="size-6" />
            </span>
            <h2 className="text-base font-semibold text-slate-900">
              No service packages yet
            </h2>
            <p className="max-w-md text-xs text-slate-500">
              Add your first fixed-price package above so customers can choose
              it directly when booking your slots.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {packages.map((pkg) => {
            const isEditing = editingId === pkg.id;
            const isSaving = savingId === pkg.id;
            const isDeleting = deletingId === pkg.id;

            return (
              <Card
                key={pkg.id}
                className="rounded-2xl border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="space-y-3.5 p-5">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-1 sm:col-span-2">
                          <Label htmlFor={`edit-pkg-name-${pkg.id}`}>Name</Label>
                          <Input
                            id={`edit-pkg-name-${pkg.id}`}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            disabled={isSaving}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`edit-pkg-price-${pkg.id}`}>
                            Price (BDT)
                          </Label>
                          <Input
                            id={`edit-pkg-price-${pkg.id}`}
                            type="number"
                            min={1}
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            disabled={isSaving}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`edit-pkg-desc-${pkg.id}`}>
                          Description
                        </Label>
                        <textarea
                          id={`edit-pkg-desc-${pkg.id}`}
                          rows={2}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          disabled={isSaving}
                          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Included Items</Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isSaving}
                            onClick={() => setEditItems((prev) => [...prev, ""])}
                            className="h-7 gap-1 text-xs"
                          >
                            <Plus className="size-3" />
                            Add
                          </Button>
                        </div>
                        {editItems.map((val, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <Input
                              value={val}
                              onChange={(e) =>
                                setEditItems((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? e.target.value : row
                                  )
                                )
                              }
                              disabled={isSaving}
                            />
                            {editItems.length > 1 ? (
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                disabled={isSaving}
                                onClick={() =>
                                  setEditItems((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="shrink-0 text-rose-600"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            ) : null}
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={isSaving}
                          onClick={() => setEditingId(null)}
                          className="gap-1"
                        >
                          <X className="size-3.5" />
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={isSaving}
                          onClick={() => void handleSaveEdit(pkg.id)}
                          className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                        >
                          {isSaving ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Save className="size-3.5" />
                          )}
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="truncate text-base font-bold text-slate-900">
                            {pkg.name}
                          </h2>
                          <p className="mt-0.5 text-lg font-bold text-sky-700 tabular-nums">
                            ৳{pkg.price.toLocaleString()}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => startEdit(pkg)}
                            className="h-8 gap-1 text-xs"
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => void handleDelete(pkg)}
                            className="h-8 gap-1 border-rose-200 text-xs text-rose-600 hover:bg-rose-50"
                          >
                            {isDeleting ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="size-3.5" />
                            )}
                            Delete
                          </Button>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-slate-600">
                        {pkg.description}
                      </p>

                      <div className="space-y-1.5 border-t border-slate-100 pt-3">
                        <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                          What&apos;s Included
                        </p>
                        <ul className="space-y-1">
                          {pkg.includedItems.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-700"
                            >
                              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
