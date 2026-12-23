"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CalendarClock,
  Check,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Trash2,
  X,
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
import { useAuth } from "@/context/AuthContext";
import { ApiError, slotApi } from "@/lib/api";
import type { Slot, SlotMode } from "@/types/auth";

const getLocalTodayIso = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const to24HourInput = (time12h: string): string => {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time12h.trim());
  if (!match) return time12h;
  let hours = Number.parseInt(match[1], 10) % 12;
  const minutes = match[2];
  if (match[3].toUpperCase() === "PM") {
    hours += 12;
  }
  return `${String(hours).padStart(2, "0")}:${minutes}`;
};

const parse24hToMinutes = (val: string): number | null => {
  const match = /^(\d{2}):(\d{2})$/.exec(val.trim());
  if (!match) return null;
  return Number.parseInt(match[1], 10) * 60 + Number.parseInt(match[2], 10);
};

interface SlotFormErrors {
  date?: string;
  startTime?: string;
  endTime?: string;
  fee?: string;
}

export default function OperatorSlotsPage() {
  const { user } = useAuth();
  const todayIso = getLocalTodayIso();

  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create form state
  const [date, setDate] = useState(todayIso);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [fee, setFee] = useState(() =>
    typeof user?.consultationFee === "number"
      ? String(user.consultationFee)
      : "800"
  );
  const [mode, setMode] = useState<SlotMode>("Offline");
  const [errors, setErrors] = useState<SlotFormErrors>({});
  const [creating, setCreating] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [editFee, setEditFee] = useState("");
  const [editMode, setEditMode] = useState<SlotMode>("Offline");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadSlots = async () => {
      setIsLoading(true);
      try {
        const res = await slotApi.mine();
        if (active) {
          setSlots(res.slots);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load your slots."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadSlots();

    return () => {
      active = false;
    };
  }, []);

  const sortSlots = (list: Slot[]): Slot[] => {
    return [...list].sort((a, b) => {
      const dateDiff = a.date.localeCompare(b.date);
      if (dateDiff !== 0) return dateDiff;
      return to24HourInput(a.startTime).localeCompare(
        to24HourInput(b.startTime)
      );
    });
  };

  const validateForm = (
    fDate: string,
    fStart: string,
    fEnd: string,
    fFee: string
  ): SlotFormErrors => {
    const next: SlotFormErrors = {};

    if (!fDate) {
      next.date = "Date is required.";
    } else if (fDate < todayIso) {
      next.date = "Date must be today or in the future.";
    }

    const startMin = parse24hToMinutes(fStart);
    const endMin = parse24hToMinutes(fEnd);

    if (startMin === null) {
      next.startTime = "Start time is required.";
    }
    if (endMin === null) {
      next.endTime = "End time is required.";
    } else if (startMin !== null && endMin <= startMin) {
      next.endTime = "End time must be after start time.";
    }

    const feeNum = Number(fFee);
    if (!Number.isFinite(feeNum) || feeNum <= 0) {
      next.fee = "Fee must be a positive number.";
    }

    return next;
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm(date, startTime, endTime, fee);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setCreating(true);
    try {
      const res = await slotApi.create({
        date,
        startTime,
        endTime,
        fee: Number(fee),
        mode,
      });

      setSlots((prev) => sortSlots([...prev, res.slot]));
      toast.success("Consultation slot created.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not create consultation slot."
      );
    } finally {
      setCreating(false);
    }
  };

  const startEditing = (slot: Slot) => {
    setEditingId(slot.id);
    setEditDate(slot.date.slice(0, 10));
    setEditStart(to24HourInput(slot.startTime));
    setEditEnd(to24HourInput(slot.endTime));
    setEditFee(String(slot.fee));
    setEditMode(slot.mode === "Online" ? "Online" : "Offline");
  };

  const handleSaveEdit = async (slotId: string) => {
    const validationErrors = validateForm(editDate, editStart, editEnd, editFee);
    const firstError = Object.values(validationErrors)[0];
    if (firstError) {
      toast.error(firstError);
      return;
    }

    setSavingEdit(true);
    try {
      const res = await slotApi.update(slotId, {
        date: editDate,
        startTime: editStart,
        endTime: editEnd,
        fee: Number(editFee),
        mode: editMode,
      });

      setSlots((prev) =>
        sortSlots(prev.map((item) => (item.id === slotId ? res.slot : item)))
      );
      setEditingId(null);
      toast.success("Slot updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Failed to update slot."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (slotId: string) => {
    setDeletingId(slotId);
    try {
      await slotApi.remove(slotId);
      setSlots((prev) => prev.filter((item) => item.id !== slotId));
      if (editingId === slotId) {
        setEditingId(null);
      }
      toast.success("Slot deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Failed to delete slot."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Schedule Management
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          My Consultation Slots
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Create, edit, or remove your available time slots. Overlapping slots
          on the same date are prevented automatically.
        </p>
      </div>

      {/* Create slot form */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-slate-900">
            Create New Slot
          </CardTitle>
          <CardDescription>
            Choose a date, non-overlapping time window, consultation fee, and
            mode.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleCreate}
            noValidate
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6"
          >
            <div className="space-y-1.5">
              <Label htmlFor="slot-date">Date</Label>
              <Input
                id="slot-date"
                type="date"
                min={todayIso}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) {
                    setErrors((prev) => ({ ...prev, date: undefined }));
                  }
                }}
                disabled={creating}
              />
              {errors.date ? (
                <p className="text-xs text-destructive">{errors.date}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slot-start">Start Time</Label>
              <Input
                id="slot-start"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  if (errors.startTime) {
                    setErrors((prev) => ({ ...prev, startTime: undefined }));
                  }
                }}
                disabled={creating}
              />
              {errors.startTime ? (
                <p className="text-xs text-destructive">{errors.startTime}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slot-end">End Time</Label>
              <Input
                id="slot-end"
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  if (errors.endTime) {
                    setErrors((prev) => ({ ...prev, endTime: undefined }));
                  }
                }}
                disabled={creating}
              />
              {errors.endTime ? (
                <p className="text-xs text-destructive">{errors.endTime}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slot-fee">Fee (Taka)</Label>
              <Input
                id="slot-fee"
                type="number"
                min={1}
                value={fee}
                onChange={(e) => {
                  setFee(e.target.value);
                  if (errors.fee) {
                    setErrors((prev) => ({ ...prev, fee: undefined }));
                  }
                }}
                disabled={creating}
              />
              {errors.fee ? (
                <p className="text-xs text-destructive">{errors.fee}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slot-mode">Mode</Label>
              <select
                id="slot-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as SlotMode)}
                disabled={creating}
                className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>

            <div className="flex items-end">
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
                    Add Slot
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Slots table */}
      {isLoading ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </CardContent>
        </Card>
      ) : slots.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <CalendarClock className="size-9 text-teal-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              No slots yet — create your first slot
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Add your available dates and times using the form above so
              Customers know when you are available.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 font-semibold">Time Range</th>
                  <th className="px-5 py-3.5 font-semibold">Fee</th>
                  <th className="px-5 py-3.5 font-semibold">Mode</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {slots.map((slot) => {
                  const isEditing = editingId === slot.id;
                  const isDeleting = deletingId === slot.id;

                  if (isEditing) {
                    return (
                      <tr key={slot.id} className="bg-teal-50/40">
                        <td className="px-4 py-3">
                          <Input
                            type="date"
                            min={todayIso}
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            disabled={savingEdit}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <Input
                              type="time"
                              value={editStart}
                              onChange={(e) => setEditStart(e.target.value)}
                              disabled={savingEdit}
                            />
                            <span className="text-xs text-slate-400">–</span>
                            <Input
                              type="time"
                              value={editEnd}
                              onChange={(e) => setEditEnd(e.target.value)}
                              disabled={savingEdit}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Input
                            type="number"
                            min={1}
                            value={editFee}
                            onChange={(e) => setEditFee(e.target.value)}
                            disabled={savingEdit}
                            className="w-24"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={editMode}
                            onChange={(e) =>
                              setEditMode(e.target.value as SlotMode)
                            }
                            disabled={savingEdit}
                            className="flex h-8 rounded-lg border border-input bg-background px-2 text-xs"
                          >
                            <option value="Online">Online</option>
                            <option value="Offline">Offline</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          Editing
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              disabled={savingEdit}
                              onClick={() => handleSaveEdit(slot.id)}
                              className="gap-1"
                            >
                              {savingEdit ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Check className="size-3.5" />
                              )}
                              Save
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={savingEdit}
                              onClick={() => setEditingId(null)}
                            >
                              <X className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={slot.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                        {formatDate(slot.date)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                        {slot.startTime} – {slot.endTime}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-teal-800">
                        ৳{slot.fee.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            slot.mode === "Online"
                              ? "border-sky-200 bg-sky-50 text-sky-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {slot.mode === "Online" ? "Online" : "Offline"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            slot.isBooked
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-emerald-200 bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {slot.isBooked ? "Booked" : "Available"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        {slot.isBooked ? (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Lock className="size-3.5 text-amber-600" />
                            Booked — cannot edit or delete
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => startEditing(slot)}
                              className="gap-1"
                            >
                              <Pencil className="size-3.5" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isDeleting}
                              onClick={() => handleDelete(slot.id)}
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
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
