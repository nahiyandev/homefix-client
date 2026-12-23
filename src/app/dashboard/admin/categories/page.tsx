"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi, ApiError } from "@/lib/api";
import type { CategorySummary } from "@/types/auth";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      setIsLoading(true);
      try {
        const res = await adminApi.categories();
        if (active) {
          setCategories(res.categories);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load service categories."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadCategories();

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      toast.error("Service category name must be at least 2 characters.");
      return;
    }

    setCreating(true);
    try {
      const res = await adminApi.createCategory({
        name: trimmedName,
        ...(description.trim() ? { description: description.trim() } : {}),
      });

      setCategories((prev) =>
        [...prev, res.category].sort((a, b) => a.name.localeCompare(b.name))
      );
      setName("");
      setDescription("");
      toast.success(`Service category '${res.category.name}' created.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to create service category."
      );
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (cat: CategorySummary) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditDescription(cat.description || "");
  };

  const handleSaveEdit = async (id: string) => {
    const trimmedName = editName.trim();
    if (trimmedName.length < 2) {
      toast.error("Service category name must be at least 2 characters.");
      return;
    }

    setSavingId(id);
    try {
      const res = await adminApi.updateCategory(id, {
        name: trimmedName,
        description: editDescription.trim(),
      });

      setCategories((prev) =>
        prev
          .map((item) => (item.id === id ? res.category : item))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      setEditingId(null);
      toast.success(`Service category '${res.category.name}' updated.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update service category."
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (cat: CategorySummary) => {
    setDeletingId(cat.id);
    try {
      await adminApi.deleteCategory(cat.id);
      setCategories((prev) => prev.filter((item) => item.id !== cat.id));
      toast.success(`Service category '${cat.name}' deleted.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to delete service category."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Platform Services
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Categories Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, or remove service categories displayed on the home
            page and provider search filters.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          <Building2 className="size-3.5 text-teal-600" />
          {categories.length}{" "}
          {categories.length === 1 ? "category" : "categories"}
        </span>
      </div>

      {/* Create Category Form */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Plus className="size-4 text-teal-600" />
            Add New Service Category
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => void handleCreate(e)}
            className="grid gap-4 sm:grid-cols-12 sm:items-end"
          >
            <div className="space-y-1.5 sm:col-span-4">
              <Label htmlFor="cat-name">Service Category Name</Label>
              <Input
                id="cat-name"
                type="text"
                placeholder="e.g. Appliance Repair"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={creating}
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-6">
              <Label htmlFor="cat-description">
                Description{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </Label>
              <Input
                id="cat-description"
                type="text"
                placeholder="Short summary of home services in this category..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={creating}
              />
            </div>

            <div className="sm:col-span-2">
              <Button
                type="submit"
                disabled={creating}
                className="w-full gap-1.5"
              >
                {creating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="size-4" />
                    Create
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Managed Categories List */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Building2 className="size-9 text-teal-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              No service categories yet
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Create your first service category above so providers and
              customers can browse by service type.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {categories.map((cat) => {
            const isEditing = editingId === cat.id;
            const isSaving = savingId === cat.id;
            const isDeleting = deletingId === cat.id;

            return (
              <Card
                key={cat.id}
                className="border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="space-y-3 p-5">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor={`edit-name-${cat.id}`}>Name</Label>
                        <Input
                          id={`edit-name-${cat.id}`}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          disabled={isSaving}
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`edit-desc-${cat.id}`}>
                          Description
                        </Label>
                        <Input
                          id={`edit-desc-${cat.id}`}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          disabled={isSaving}
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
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
                          onClick={() => void handleSaveEdit(cat.id)}
                          className="gap-1.5"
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
                        <div className="min-w-0 space-y-1">
                          <h2 className="truncate text-base font-semibold text-slate-900">
                            {cat.name}
                          </h2>
                          <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                            <Users className="size-3 text-teal-600" />
                            {cat.ProviderCount}{" "}
                            {cat.ProviderCount === 1 ? "Provider" : "Providers"}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => startEdit(cat)}
                            className="gap-1"
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => void handleDelete(cat)}
                            className="gap-1 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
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
                        {cat.description || "No description provided yet."}
                      </p>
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
