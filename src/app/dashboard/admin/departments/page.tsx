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
import type { DepartmentSummary } from "@/types/auth";

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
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

    const loadDepartments = async () => {
      setIsLoading(true);
      try {
        const res = await adminApi.departments();
        if (active) {
          setDepartments(res.departments);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load departments."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadDepartments();

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      toast.error("Department name must be at least 2 characters.");
      return;
    }

    setCreating(true);
    try {
      const res = await adminApi.createDepartment({
        name: trimmedName,
        ...(description.trim() ? { description: description.trim() } : {}),
      });

      setDepartments((prev) =>
        [...prev, res.department].sort((a, b) => a.name.localeCompare(b.name))
      );
      setName("");
      setDescription("");
      toast.success(`Department '${res.department.name}' created.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to create department."
      );
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (dept: DepartmentSummary) => {
    setEditingId(dept.id);
    setEditName(dept.name);
    setEditDescription(dept.description || "");
  };

  const handleSaveEdit = async (id: string) => {
    const trimmedName = editName.trim();
    if (trimmedName.length < 2) {
      toast.error("Department name must be at least 2 characters.");
      return;
    }

    setSavingId(id);
    try {
      const res = await adminApi.updateDepartment(id, {
        name: trimmedName,
        description: editDescription.trim(),
      });

      setDepartments((prev) =>
        prev
          .map((item) => (item.id === id ? res.department : item))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      setEditingId(null);
      toast.success(`Department '${res.department.name}' updated.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update department."
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (dept: DepartmentSummary) => {
    setDeletingId(dept.id);
    try {
      await adminApi.deleteDepartment(dept.id);
      setDepartments((prev) => prev.filter((item) => item.id !== dept.id));
      toast.success(`Department '${dept.name}' deleted.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to delete department."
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
            Platform Specialties
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Departments Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, or remove medical departments displayed on the home
            page and specialist search filters.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          <Building2 className="size-3.5 text-teal-600" />
          {departments.length}{" "}
          {departments.length === 1 ? "department" : "departments"}
        </span>
      </div>

      {/* Create Department Form */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Plus className="size-4 text-teal-600" />
            Add New Department
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => void handleCreate(e)}
            className="grid gap-4 sm:grid-cols-12 sm:items-end"
          >
            <div className="space-y-1.5 sm:col-span-4">
              <Label htmlFor="dept-name">Department Name</Label>
              <Input
                id="dept-name"
                type="text"
                placeholder="e.g. Endocrinology"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={creating}
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-6">
              <Label htmlFor="dept-description">
                Description{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </Label>
              <Input
                id="dept-description"
                type="text"
                placeholder="Short summary of care provided in this department..."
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

      {/* Managed Departments List */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : departments.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Building2 className="size-9 text-teal-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              No departments yet
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Create your first medical department above so specialists and
              Customers can browse by specialty.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {departments.map((dept) => {
            const isEditing = editingId === dept.id;
            const isSaving = savingId === dept.id;
            const isDeleting = deletingId === dept.id;

            return (
              <Card
                key={dept.id}
                className="border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="space-y-3 p-5">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor={`edit-name-${dept.id}`}>Name</Label>
                        <Input
                          id={`edit-name-${dept.id}`}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          disabled={isSaving}
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`edit-desc-${dept.id}`}>
                          Description
                        </Label>
                        <Input
                          id={`edit-desc-${dept.id}`}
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
                          onClick={() => void handleSaveEdit(dept.id)}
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
                            {dept.name}
                          </h2>
                          <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                            <Users className="size-3 text-teal-600" />
                            {dept.ProviderCount}{" "}
                            {dept.ProviderCount === 1 ? "Provider" : "Providers"}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => startEdit(dept)}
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
                            onClick={() => void handleDelete(dept)}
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
                        {dept.description || "No description provided yet."}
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
