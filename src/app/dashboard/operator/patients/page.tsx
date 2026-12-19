"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  HeartPulse,
  Link2,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Printer,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import {
  AppointmentStatusBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { ApiError, operatorApi } from "@/lib/api";
import type { DoctorAppointment, MedicineItem } from "@/types/auth";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
] as const;

const createEmptyMedicine = (): MedicineItem => ({
  name: "",
  dosage: "",
  duration: "",
});

const PAGE_SIZE = 10;

export default function OperatorPatientsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [meetEditorId, setMeetEditorId] = useState<string | null>(null);
  const [meetEditorMode, setMeetEditorMode] = useState<"confirm" | "edit">(
    "edit"
  );
  const [meetLinkDraft, setMeetLinkDraft] = useState("");

  // Prescription composer state
  const [activeRxAppointmentId, setActiveRxAppointmentId] = useState<
    string | null
  >(null);
  const [medicines, setMedicines] = useState<MedicineItem[]>([
    createEmptyMedicine(),
  ]);
  const [advice, setAdvice] = useState("");
  const [savingRx, setSavingRx] = useState(false);

  useEffect(() => {
    let active = true;

    const loadAppointments = async () => {
      setIsLoading(true);
      try {
        const res = await operatorApi.appointments({
          status: statusFilter,
          page,
          pageSize: PAGE_SIZE,
        });
        if (active) {
          setAppointments(res.data);
          setTotalItems(res.pagination.totalItems);
          setTotalPages(res.pagination.totalPages);
          setHasNext(res.pagination.hasNext);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Failed to load patient queue."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadAppointments();

    return () => {
      active = false;
    };
  }, [page, statusFilter]);

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, DoctorAppointment[]>();
    for (const appt of appointments) {
      const key = appt.date.slice(0, 10);
      const list = groups.get(key) ?? [];
      list.push(appt);
      groups.set(key, list);
    }
    return Array.from(groups.entries()).sort((a, b) =>
      b[0].localeCompare(a[0])
    );
  }, [appointments]);

  const handleStatusUpdate = async (
    appointmentId: string,
    nextStatus: "Confirmed" | "Completed",
    meetingLink?: string
  ) => {
    setUpdatingId(appointmentId);
    try {
      const res = await operatorApi.updateAppointmentStatus(
        appointmentId,
        nextStatus,
        meetingLink
      );
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? res.appointment : item
        )
      );
      setMeetEditorId(null);
      setMeetLinkDraft("");
      toast.success(`Appointment marked as ${nextStatus}.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update appointment status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveMeetLink = async (appointmentId: string) => {
    const trimmed = meetLinkDraft.trim();
    if (trimmed && !trimmed.startsWith("https://")) {
      toast.error(
        "Please paste a valid HTTPS Google Meet link (e.g. https://meet.google.com/xxx-xxxx-xxx)."
      );
      return;
    }

    if (meetEditorMode === "confirm") {
      await handleStatusUpdate(
        appointmentId,
        "Confirmed",
        trimmed || undefined
      );
      return;
    }

    setUpdatingId(appointmentId);
    try {
      const res = await operatorApi.updateAppointmentMeetingLink(
        appointmentId,
        trimmed
      );
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? res.appointment : item
        )
      );
      setMeetEditorId(null);
      setMeetLinkDraft("");
      toast.success(
        trimmed ? "Google Meet link shared with patient." : "Meeting link cleared."
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update Google Meet link."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openPrescriptionForm = (appointmentId: string) => {
    setActiveRxAppointmentId(appointmentId);
    setMedicines([createEmptyMedicine()]);
    setAdvice("");
  };

  const updateMedicineField = (
    index: number,
    field: keyof MedicineItem,
    value: string
  ) => {
    setMedicines((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const handleSavePrescription = async (
    event: FormEvent<HTMLFormElement>,
    appointmentId: string
  ) => {
    event.preventDefault();

    const cleaned = medicines.map((m) => ({
      name: m.name.trim(),
      dosage: m.dosage.trim(),
      duration: m.duration.trim(),
    }));

    if (
      cleaned.length === 0 ||
      cleaned.some((m) => !m.name || !m.dosage || !m.duration)
    ) {
      toast.error("Please fill in medicine name, dosage, and duration.");
      return;
    }

    setSavingRx(true);
    try {
      const res = await operatorApi.createPrescription(appointmentId, {
        medicines: cleaned,
        ...(advice.trim() ? { advice: advice.trim() } : {}),
      });

      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId
            ? { ...item, prescription: res.prescription }
            : item
        )
      );
      setActiveRxAppointmentId(null);
      toast.success("Digital prescription saved.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to save prescription."
      );
    } finally {
      setSavingRx(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Consultations
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Patient Queue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Confirm incoming visits, mark consultations completed, and write
            digital prescriptions.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((tab) => (
            <Button
              key={tab.key}
              type="button"
              size="sm"
              variant={statusFilter === tab.key ? "default" : "outline"}
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : groupedByDate.length === 0 ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Users className="size-9 text-teal-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              No appointments found
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              {statusFilter === "all"
                ? "Incoming patient appointments will appear here grouped by consultation date."
                : `There are no ${statusFilter} appointments right now.`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {groupedByDate.map(([dateKey, items]) => (
            <section key={dateKey} className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <CalendarClock className="size-4 text-teal-600" />
                {formatDate(dateKey)}
                <span className="text-xs font-normal text-slate-500">
                  ({items.length}{" "}
                  {items.length === 1 ? "appointment" : "appointments"})
                </span>
              </div>

              <div className="space-y-3">
                {items.map((appt) => {
                  const isBusy = updatingId === appt.id;
                  const isComposingRx = activeRxAppointmentId === appt.id;

                  return (
                    <Card
                      key={appt.id}
                      className="border-slate-200 bg-white shadow-xs"
                    >
                      <CardContent className="space-y-4 p-5">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="flex items-start gap-3.5">
                            <DoctorAvatar
                              name={appt.patient?.name || "Patient"}
                              src={appt.patient?.profileImage}
                              size="md"
                            />
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-semibold text-slate-900">
                                  {appt.patient?.name || "Patient"}
                                </h3>
                                <AppointmentStatusBadge status={appt.status} />
                                <PaymentStatusBadge
                                  status={appt.paymentStatus}
                                />
                                {appt.consultationMode ? (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                                      appt.consultationMode === "Online"
                                        ? "border-sky-200 bg-sky-50 text-sky-700"
                                        : "border-slate-200 bg-slate-50 text-slate-600"
                                    }`}
                                  >
                                    {appt.consultationMode === "Online" ? (
                                      <Video className="size-3" />
                                    ) : null}
                                    {appt.consultationMode}
                                  </span>
                                ) : null}
                              </div>

                              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                                <span className="inline-flex items-center gap-1.5 font-medium">
                                  <Clock className="size-3.5 text-teal-600" />
                                  {appt.slotTime}
                                </span>
                                {appt.contactPhone || appt.patient?.phone ? (
                                  <span className="inline-flex items-center gap-1.5">
                                    <Phone className="size-3.5 text-teal-600" />
                                    {appt.contactPhone || appt.patient?.phone}
                                  </span>
                                ) : null}
                                <span className="font-semibold text-teal-800">
                                  ৳{appt.consultationFee.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {appt.status === "Pending" ? (
                              <Button
                                type="button"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => {
                                  if (appt.consultationMode === "Online") {
                                    setMeetEditorId(appt.id);
                                    setMeetEditorMode("confirm");
                                    setMeetLinkDraft(appt.meetingLink ?? "");
                                  } else {
                                    void handleStatusUpdate(
                                      appt.id,
                                      "Confirmed"
                                    );
                                  }
                                }}
                                className="gap-1.5"
                              >
                                {isBusy ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="size-3.5" />
                                )}
                                Confirm
                              </Button>
                            ) : null}

                            {appt.status === "Confirmed" &&
                            appt.consultationMode === "Online" &&
                            appt.meetingLink ? (
                              <a
                                href={appt.meetingLink}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Button
                                  type="button"
                                  size="sm"
                                  className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                                >
                                  <Video className="size-3.5" />
                                  Join Google Meet
                                  <ExternalLink className="size-3" />
                                </Button>
                              </a>
                            ) : null}

                            {appt.status === "Confirmed" &&
                            appt.consultationMode === "Online" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isBusy}
                                onClick={() => {
                                  if (meetEditorId === appt.id) {
                                    setMeetEditorId(null);
                                  } else {
                                    setMeetEditorId(appt.id);
                                    setMeetEditorMode("edit");
                                    setMeetLinkDraft(appt.meetingLink ?? "");
                                  }
                                }}
                                className="gap-1.5 border-sky-200 text-sky-700 hover:bg-sky-50"
                              >
                                <Video className="size-3.5" />
                                {appt.meetingLink
                                  ? "Edit Meet Link"
                                  : "Add your Meet link"}
                              </Button>
                            ) : null}

                            {appt.status === "Confirmed" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusUpdate(appt.id, "Completed")
                                }
                                className="gap-1.5 border-teal-200 text-teal-800 hover:bg-teal-50"
                              >
                                {isBusy ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="size-3.5" />
                                )}
                                Mark Completed
                              </Button>
                            ) : null}

                            {appt.status === "Completed" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant={isComposingRx ? "secondary" : "default"}
                                onClick={() =>
                                  isComposingRx
                                    ? setActiveRxAppointmentId(null)
                                    : openPrescriptionForm(appt.id)
                                }
                                className="gap-1.5"
                              >
                                <ClipboardList className="size-3.5" />
                                {isComposingRx
                                  ? "Close Form"
                                  : appt.prescription
                                    ? "Write New Prescription"
                                    : "Write Prescription"}
                              </Button>
                            ) : null}
                          </div>
                        </div>

                        {/* Patient Reason, Medical History, In-Person Clinic, & Meet Link Summary */}
                        {appt.reason ||
                        appt.medicalHistory ||
                        (appt.consultationMode === "In-Person" &&
                          (user?.clinic || user?.location)) ||
                        (appt.consultationMode === "Online" &&
                          appt.meetingLink) ? (
                          <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs">
                            {appt.consultationMode === "In-Person" &&
                            (user?.clinic || user?.location) ? (
                              <div className="flex flex-wrap items-center gap-3 text-slate-600">
                                {user?.clinic ? (
                                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                                    <Building2 className="size-3.5 text-sky-600" />
                                    {user.clinic}
                                  </span>
                                ) : null}
                                {user?.location ? (
                                  <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="size-3.5 text-sky-600" />
                                    {user.location}
                                  </span>
                                ) : null}
                              </div>
                            ) : null}
                            {appt.reason ? (
                              <p className="text-slate-700">
                                <strong className="font-semibold text-slate-900">
                                  Reason for Visit:
                                </strong>{" "}
                                {appt.reason}
                              </p>
                            ) : null}
                            {appt.medicalHistory ? (
                              <div className="flex items-start gap-2 rounded-lg border border-amber-200/70 bg-amber-50/60 p-2.5 text-slate-700">
                                <HeartPulse className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
                                <p>
                                  <strong className="font-semibold text-slate-900">
                                    Medical History:
                                  </strong>{" "}
                                  {appt.medicalHistory}
                                </p>
                              </div>
                            ) : null}
                            {appt.consultationMode === "Online" &&
                            appt.meetingLink ? (
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <span className="inline-flex items-center gap-1.5 truncate text-sky-700">
                                  <Link2 className="size-3.5 shrink-0" />
                                  <span className="truncate">
                                    {appt.meetingLink}
                                  </span>
                                </span>
                                <a
                                  href={appt.meetingLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                                >
                                  Open Meet
                                  <ExternalLink className="size-3" />
                                </a>
                              </div>
                            ) : null}
                          </div>
                        ) : null}

                        {/* Inline Google Meet Link Composer (Online consultations only) */}
                        {meetEditorId === appt.id &&
                        appt.consultationMode === "Online" ? (
                          <div className="space-y-2.5 rounded-xl border border-sky-200 bg-sky-50/60 p-4">
                            <Label
                              htmlFor={`meet-link-${appt.id}`}
                              className="flex items-center gap-1.5 text-xs font-semibold text-sky-900"
                            >
                              <Video className="size-3.5 text-sky-600" />
                              {meetEditorMode === "confirm"
                                ? "Paste Google Meet Link & Confirm Online Appointment"
                                : "Google Meet Link for Online Consultation"}
                            </Label>
                            <div className="flex flex-col gap-2 sm:flex-row">
                              <Input
                                id={`meet-link-${appt.id}`}
                                type="url"
                                placeholder="..."
                                value={meetLinkDraft}
                                onChange={(e) =>
                                  setMeetLinkDraft(e.target.value)
                                }
                                disabled={isBusy}
                                className="bg-white"
                              />
                              <div className="flex items-center gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleSaveMeetLink(appt.id)
                                  }
                                  className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
                                >
                                  {isBusy ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="size-3.5" />
                                  )}
                                  {meetEditorMode === "confirm"
                                    ? "Confirm & Save"
                                    : "Save Link"}
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setMeetEditorId(null);
                                    setMeetLinkDraft("");
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              Paste your Google Meet HTTPS URL (e.g.
                              https://meet.google.com/abc-defg-hij). Shared
                              directly with the patient.
                            </p>
                          </div>
                        ) : null}

                        {/* Saved prescription display */}
                        {appt.prescription ? (
                          <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-4">
                            <div className="flex items-center justify-between gap-2 border-b border-teal-100 pb-2">
                              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-800">
                                <FileText className="size-4 text-teal-600" />
                                Digital Prescription &middot;{" "}
                                {formatDate(appt.prescription.createdAt)}
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => window.print()}
                                className="h-7 gap-1 text-xs text-teal-700 hover:bg-teal-100/60"
                              >
                                <Printer className="size-3.5" />
                                Print
                              </Button>
                            </div>

                            <div className="mt-3 space-y-2">
                              {appt.prescription.medicines.map((med, idx) => (
                                <div
                                  key={`${med.name}-${idx}`}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
                                >
                                  <span className="font-semibold text-slate-900">
                                    {idx + 1}. {med.name}
                                  </span>
                                  <span className="text-slate-600">
                                    {med.dosage} &middot; {med.duration}
                                  </span>
                                </div>
                              ))}
                            </div>

                            {appt.prescription.advice ? (
                              <p className="mt-3 text-xs leading-relaxed text-slate-700">
                                <strong className="text-slate-900">
                                  Advice:
                                </strong>{" "}
                                {appt.prescription.advice}
                              </p>
                            ) : null}
                          </div>
                        ) : null}

                        {/* Inline prescription form */}
                        {isComposingRx ? (
                          <form
                            onSubmit={(e) => handleSavePrescription(e, appt.id)}
                            className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-semibold text-slate-900">
                                Write Digital Prescription
                              </h4>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setMedicines((prev) => [
                                    ...prev,
                                    createEmptyMedicine(),
                                  ])
                                }
                                className="gap-1"
                              >
                                <Plus className="size-3.5" />
                                Add Medicine
                              </Button>
                            </div>

                            <div className="space-y-2.5">
                              {medicines.map((med, idx) => (
                                <div
                                  key={idx}
                                  className="grid gap-2 sm:grid-cols-12"
                                >
                                  <div className="sm:col-span-5">
                                    <Input
                                      placeholder="Medicine name (e.g. Napa 500mg)"
                                      value={med.name}
                                      onChange={(e) =>
                                        updateMedicineField(
                                          idx,
                                          "name",
                                          e.target.value
                                        )
                                      }
                                      disabled={savingRx}
                                    />
                                  </div>
                                  <div className="sm:col-span-3">
                                    <Input
                                      placeholder="Dosage (e.g. 1+0+1)"
                                      value={med.dosage}
                                      onChange={(e) =>
                                        updateMedicineField(
                                          idx,
                                          "dosage",
                                          e.target.value
                                        )
                                      }
                                      disabled={savingRx}
                                    />
                                  </div>
                                  <div className="sm:col-span-3">
                                    <Input
                                      placeholder="Duration (e.g. 7 days)"
                                      value={med.duration}
                                      onChange={(e) =>
                                        updateMedicineField(
                                          idx,
                                          "duration",
                                          e.target.value
                                        )
                                      }
                                      disabled={savingRx}
                                    />
                                  </div>
                                  <div className="flex justify-end sm:col-span-1">
                                    {medicines.length > 1 ? (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Remove medicine row"
                                        onClick={() =>
                                          setMedicines((prev) =>
                                            prev.filter((_, i) => i !== idx)
                                          )
                                        }
                                        disabled={savingRx}
                                        className="text-rose-600 hover:bg-rose-50"
                                      >
                                        <Trash2 className="size-4" />
                                      </Button>
                                    ) : null}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-1.5">
                              <Label htmlFor={`advice-${appt.id}`}>
                                Clinical Advice (optional)
                              </Label>
                              <textarea
                                id={`advice-${appt.id}`}
                                rows={3}
                                placeholder="Rest, hydration, follow-up instructions..."
                                value={advice}
                                onChange={(e) => setAdvice(e.target.value)}
                                disabled={savingRx}
                                className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                              />
                            </div>

                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={savingRx}
                                onClick={() => setActiveRxAppointmentId(null)}
                              >
                                Cancel
                              </Button>
                              <Button
                                type="submit"
                                size="sm"
                                disabled={savingRx}
                                className="gap-1.5"
                              >
                                {savingRx ? (
                                  <>
                                    <Loader2 className="size-3.5 animate-spin" />
                                    Saving...
                                  </>
                                ) : (
                                  "Save Prescription"
                                )}
                              </Button>
                            </div>
                          </form>
                        ) : null}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="gap-1"
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="px-2 text-xs text-slate-600">
                Page {page} of {totalPages} ({totalItems} total)
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="gap-1"
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
