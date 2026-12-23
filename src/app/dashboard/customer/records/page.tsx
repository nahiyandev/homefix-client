"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Download,
  ExternalLink,
  FileHeart,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, recordApi } from "@/lib/api";
import type { MedicalRecord, RecordCategory } from "@/types/auth";

const CATEGORIES: RecordCategory[] = [
  "Report",
  "Receipt",
  "Warranty",
  "Other",
];

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function CustomerRecordsPage() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<RecordCategory>("Report");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    let active = true;
    const loadRecords = async () => {
      setIsLoading(true);
      try {
        const res = await recordApi.mine();
        if (active) {
          setRecords(res.records || []);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load service documents."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void loadRecords();
    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (!allowed.includes(file.type)) {
      toast.error("Please select a JPG, PNG, WebP image or PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) {
      toast.error("Please attach an image or PDF file first.");
      return;
    }

    setUploading(true);
    try {
      const res = await recordApi.upload({
        file: selectedFile,
        title: title.trim() || selectedFile.name,
        category,
        notes: notes.trim() || undefined,
      });
      setRecords((prev) => [res.record, ...prev]);
      setTitle("");
      setCategory("Report");
      setNotes("");
      setSelectedFile(null);
      toast.success("Service document uploaded securely.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to upload service document."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await recordApi.remove(id);
      setRecords((prev) => prev.filter((item) => item.id !== id));
      toast.success("Service document removed.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to delete service document."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-teal-200 bg-linear-to-r from-teal-50 via-white to-teal-50/60 p-5 shadow-xs sm:p-6">
        <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-teal-700 uppercase">
          Document Vault
        </span>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Service Documents
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload service reports, receipts, and warranties (JPG, PNG, WebP,
          or PDF up to 5 MB). Only you and providers you book with can view these
          files.
        </p>
      </div>

      {/* Upload Form */}
      <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-slate-900">
            Upload New Service Document
          </CardTitle>
          <CardDescription>
            Keep your photos, receipts, and warranties organized ahead of upcoming bookings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => void handleUpload(e)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="record-title">Document Title</Label>
                <Input
                  id="record-title"
                  type="text"
                  placeholder="e.g. AC Warranty Card or Leak Photo"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={uploading}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="record-category">Category</Label>
                <select
                  id="record-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as RecordCategory)
                  }
                  disabled={uploading}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="record-notes">Notes (optional)</Label>
              <Input
                id="record-notes"
                type="text"
                placeholder="Optional note for your provider"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={uploading}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-teal-200 bg-teal-50/40 p-4">
              <div className="flex items-center gap-3">
                <label
                  htmlFor="record-file-input"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-teal-200 bg-white px-3 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-50"
                >
                  <Upload className="size-3.5" />
                  {selectedFile ? "Change File" : "Choose Image / PDF"}
                </label>
                <input
                  id="record-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="sr-only"
                />
                <span className="text-xs text-slate-600">
                  {selectedFile
                    ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                    : "JPG, PNG, WebP, or PDF up to 5 MB"}
                </span>
              </div>

              <Button
                type="submit"
                disabled={!selectedFile || uploading}
                className="gap-1.5 bg-teal-600 text-white hover:bg-teal-700"
              >
                {uploading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="size-4" />
                    Upload Record
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Records List */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <FileHeart className="size-6" />
            </span>
            <h2 className="text-base font-semibold text-slate-900">
              No service documents uploaded yet
            </h2>
            <p className="max-w-md text-xs text-slate-500">
              Upload your reports, receipts, or warranties above so your providers can
              review them before or during service bookings.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {records.map((rec) => {
            const isPdf = rec.mimeType === "application/pdf";
            const isData = rec.fileUrl.startsWith("data:");
            return (
              <Card
                key={rec.id}
                className="rounded-2xl border-slate-200 bg-white shadow-xs"
              >
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      {isPdf ? (
                        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                          <FileText className="size-6" />
                        </span>
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={rec.fileUrl}
                          alt={rec.title}
                          className="size-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {rec.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                          <span className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                            {rec.category}
                          </span>
                          <span>{formatFileSize(rec.fileSize)}</span>
                          <span>&middot;</span>
                          <span>{formatDate(rec.createdAt)}</span>
                        </div>
                        {rec.notes ? (
                          <p className="mt-1.5 text-xs text-slate-600">
                            {rec.notes}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Delete record"
                      disabled={deletingId === rec.id}
                      onClick={() => void handleDelete(rec.id)}
                      className="shrink-0 text-rose-600 hover:bg-rose-50"
                    >
                      {deletingId === rec.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>
                  </div>

                  <div className="flex justify-end border-t border-slate-100 pt-2.5">
                    <a
                      href={rec.fileUrl}
                      download={isData ? rec.fileName : undefined}
                      target={isData ? undefined : "_blank"}
                      rel={isData ? undefined : "noopener noreferrer"}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100/70"
                    >
                      {isData ? (
                        <Download className="size-3.5" />
                      ) : (
                        <ExternalLink className="size-3.5" />
                      )}
                      {isPdf ? "Download PDF" : isData ? "Download File" : "View File"}
                    </a>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
