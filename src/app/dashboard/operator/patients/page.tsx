"use client";

import { Fragment, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  FileText,
  HeartPulse,
  Link2,
  Loader2,
  MapPin,
  Phone,
  Play,
  Plus,
  Printer,
  Search,
  Trash2,
  UserCheck,
  UserX,
  Users,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  AppointmentStatusBadge,
  AttendanceBadge,
  formatDate,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge";
import { DoctorAvatar } from "@/components/doctors/DoctorAvatar";
import { JitsiVideoModal } from "@/components/video/JitsiVideoModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { ApiError, appointmentApi, operatorApi, recordApi } from "@/lib/api";
import type {
  DoctorAppointment,
  MedicalRecord,
  MedicineItem,
} from "@/types/auth";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "in-progress", label: "In-Progress" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
] as const;

const createEmptyMedicine = (): MedicineItem => ({
  name: "",
  dosage: "",
  duration: "",
});

export default function OperatorPatientsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20>(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [markingAttendanceId, setMarkingAttendanceId] = useState<string | null>(
    null
  );
  const [downloadingNotesId, setDownloadingNotesId] = useState<string | null>(
    null
  );

  // Expanded row detail state
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeVideoAppt, setActiveVideoAppt] =
    useState<DoctorAppointment | null>(null);
  const [patientRecordsMap, setPatientRecordsMap] = useState<
    Record<string, MedicalRecord[]>
  >({});
  const [loadingRecordsFor, setLoadingRecordsFor] = useState<string | null>(
    null
  );

  // Google Meet link editor state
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
          pageSize,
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
              : "Failed to load appointments."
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
  }, [page, pageSize, statusFilter]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return appointments;
    return appointments.filter((appt) => {
      const haystack = [
        appt.patient?.name ?? "",
        appt.contactPhone ?? appt.patient?.phone ?? "",
        appt.status,
        appt.paymentStatus,
        appt.consultationMode ?? "",
        appt.reason ?? "",
        appt.slotTime,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [appointments, searchQuery]);

  const handleStatusUpdate = async (
    appointmentId: string,
    nextStatus: "Confirmed" | "In-Progress" | "Completed" | "Cancelled",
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

  const handleMarkAttendance = async (
    appointmentId: string,
    attendance: "Present" | "Absent"
  ) => {
    setMarkingAttendanceId(appointmentId);
    try {
      const res = await operatorApi.updateAppointmentAttendance(
        appointmentId,
        attendance
      );
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? res.appointment : item
        )
      );
      toast.success(`Attendance marked as ${attendance}.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Failed to update attendance."
      );
    } finally {
      setMarkingAttendanceId(null);
    }
  };

  const handleDownloadNotes = async (appointmentId: string) => {
    setDownloadingNotesId(appointmentId);
    try {
      await appointmentApi.downloadNotesPdf(appointmentId);
      toast.success("Consultation notes PDF downloaded.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to download consultation notes PDF."
      );
    } finally {
      setDownloadingNotesId(null);
    }
  };

  const toggleExpandRow = (appt: DoctorAppointment) => {
    const nextId = expandedId === appt.id ? null : appt.id;
    setExpandedId(nextId);
    const patientId = appt.patient?.id;
    if (nextId && patientId && !(patientId in patientRecordsMap)) {
      setLoadingRecordsFor(patientId);
      void recordApi
        .forPatient(patientId)
        .then((res) => {
          setPatientRecordsMap((prev) => ({
            ...prev,
            [patientId]: res.records || [],
          }));
        })
        .catch(() => {
          setPatientRecordsMap((prev) => ({ ...prev, [patientId]: [] }));
        })
        .finally(() => {
          setLoadingRecordsFor((curr) => (curr === patientId ? null : curr));
        });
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
        trimmed
          ? "Google Meet link shared with patient."
          : "Meeting link cleared."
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
    setMeetEditorId(null);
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
      setExpandedId(appointmentId);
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

  const renderMeetEditor = (appt: DoctorAppointment) => {
    const isBusy = updatingId === appt.id;
    return (
      <div className="space-y-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-4">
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
            onChange={(e) => setMeetLinkDraft(e.target.value)}
            disabled={isBusy}
            className="bg-white"
          />
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={() => void handleSaveMeetLink(appt.id)}
              className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
            >
              {isBusy ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              {meetEditorMode === "confirm" ? "Confirm & Save" : "Save Link"}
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
          Paste your HTTPS Google Meet URL (e.g.
          https://meet.google.com/abc-defg-hij). Shared directly with the
          patient.
        </p>
      </div>
    );
  };

  const renderPrescriptionComposer = (appt: DoctorAppointment) => {
    return (
      <form
        onSubmit={(e) => void handleSavePrescription(e, appt.id)}
        className="space-y-4 rounded-xl border border-sky-200 bg-sky-50/60 p-4"
      >
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-900">
            Write Digital Prescription — {appt.patient?.name || "Patient"}
          </h4>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setMedicines((prev) => [...prev, createEmptyMedicine()])
            }
            className="gap-1 border-sky-200 bg-white text-sky-700 hover:bg-sky-50"
          >
            <Plus className="size-3.5" />
            Add Medicine
          </Button>
        </div>

        <div className="space-y-2.5">
          {medicines.map((med, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <Input
                  placeholder="..."
                  aria-label={`Medicine ${idx + 1} name`}
                  value={med.name}
                  onChange={(e) =>
                    updateMedicineField(idx, "name", e.target.value)
                  }
                  disabled={savingRx}
                  className="bg-white"
                />
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Medicine name
                </p>
              </div>
              <div className="sm:col-span-3">
                <Input
                  placeholder="..."
                  aria-label={`Medicine ${idx + 1} dosage`}
                  value={med.dosage}
                  onChange={(e) =>
                    updateMedicineField(idx, "dosage", e.target.value)
                  }
                  disabled={savingRx}
                  className="bg-white"
                />
                <p className="mt-0.5 text-[10px] text-slate-500">Dosage</p>
              </div>
              <div className="sm:col-span-3">
                <Input
                  placeholder="..."
                  aria-label={`Medicine ${idx + 1} duration`}
                  value={med.duration}
                  onChange={(e) =>
                    updateMedicineField(idx, "duration", e.target.value)
                  }
                  disabled={savingRx}
                  className="bg-white"
                />
                <p className="mt-0.5 text-[10px] text-slate-500">Duration</p>
              </div>
              <div className="flex justify-end sm:col-span-1">
                {medicines.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove medicine row"
                    onClick={() =>
                      setMedicines((prev) => prev.filter((_, i) => i !== idx))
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
            placeholder="..."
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
            className="gap-1.5 bg-sky-600 text-white hover:bg-sky-700"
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
    );
  };

  const renderExpandedDetails = (appt: DoctorAppointment) => {
    const patientId = appt.patient?.id;
    const records = patientId ? patientRecordsMap[patientId] || [] : [];
    const isLoadingRecs = Boolean(patientId && loadingRecordsFor === patientId);
    const isOffline =
      appt.consultationMode !== undefined && appt.consultationMode !== "Online";
    const hasDetails = Boolean(
      appt.reason ||
        appt.medicalHistory ||
        appt.prescription ||
        records.length > 0 ||
        isLoadingRecs ||
        (appt.consultationMode === "Online" && appt.meetingLink) ||
        isOffline
    );

    if (!hasDetails) {
      return (
        <p className="text-xs text-slate-500">
          No additional visit notes, medical history, or prescription recorded
          for this appointment yet.
        </p>
      );
    }

    return (
      <div className="space-y-3 text-xs">
        {isOffline ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <Building2 className="size-3.5 text-emerald-600" />
              Clinic:{" "}
              {[user?.clinic, user?.location].filter(Boolean).join(", ") ||
                "..."}
            </span>
          </div>
        ) : null}

        {appt.reason ? (
          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
            <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Reason for Visit
            </p>
            <p className="mt-1 leading-relaxed text-slate-800">{appt.reason}</p>
          </div>
        ) : null}

        {appt.medicalHistory ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-slate-800">
            <HeartPulse className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-amber-900 uppercase">
                Relevant Medical History
              </p>
              <p className="mt-1 leading-relaxed">{appt.medicalHistory}</p>
            </div>
          </div>
        ) : null}

        {appt.consultationMode === "Online" && appt.meetingLink ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-white px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 truncate text-sky-700">
              <Link2 className="size-3.5 shrink-0" />
              <span className="truncate">{appt.meetingLink}</span>
            </span>
            <a
              href={appt.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-sky-700 hover:underline"
            >
              Open Google Meet
              <ExternalLink className="size-3" />
            </a>
          </div>
        ) : null}

        {appt.prescription ? (
          <div className="rounded-xl border border-sky-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-sky-800 uppercase">
                <FileText className="size-4 text-sky-600" />
                Digital Prescription &middot;{" "}
                {formatDate(appt.prescription.createdAt)}
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={downloadingNotesId === appt.id}
                  onClick={() => void handleDownloadNotes(appt.id)}
                  className="h-7 gap-1 text-xs text-sky-700 hover:bg-sky-50"
                >
                  {downloadingNotesId === appt.id ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Download className="size-3.5" />
                  )}
                  Download Notes (PDF)
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => window.print()}
                  className="h-7 gap-1 text-xs text-sky-700 hover:bg-sky-50"
                >
                  <Printer className="size-3.5" />
                  Print
                </Button>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {appt.prescription.medicines.map((med, idx) => (
                <div
                  key={`${med.name}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50/80 px-3 py-2 text-xs"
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
                <strong className="text-slate-900">Advice:</strong>{" "}
                {appt.prescription.advice}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Patient Uploaded Medical Records */}
        {isLoadingRecs ? (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-500">
            <Loader2 className="size-3.5 animate-spin text-sky-600" />
            Loading patient medical records...
          </div>
        ) : records.length > 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Patient Medical Records ({records.length})
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {records.map((rec) => (
                <a
                  key={rec.id}
                  href={rec.fileUrl}
                  download={
                    rec.fileUrl.startsWith("data:") ? rec.fileName : undefined
                  }
                  target={rec.fileUrl.startsWith("data:") ? undefined : "_blank"}
                  rel={
                    rec.fileUrl.startsWith("data:")
                      ? undefined
                      : "noopener noreferrer"
                  }
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 transition-colors hover:border-sky-300 hover:bg-sky-50/50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {rec.title}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {rec.category} &middot; {formatDate(rec.createdAt)}
                    </p>
                  </div>
                  <ExternalLink className="size-3.5 shrink-0 text-sky-600" />
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const renderAttendanceControls = (appt: DoctorAppointment) => {
    const isMarking = markingAttendanceId === appt.id;
    const current = appt.attendance || "Not Marked";

    return (
      <div
        className="flex flex-wrap items-center gap-1 pt-1"
        onClick={(e) => e.stopPropagation()}
      >
        <AttendanceBadge attendance={current} />
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={isMarking}
            onClick={() => void handleMarkAttendance(appt.id, "Present")}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
              current === "Present"
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            <UserCheck className="size-3" />
            Present
          </button>
          <button
            type="button"
            disabled={isMarking}
            onClick={() => void handleMarkAttendance(appt.id, "Absent")}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
              current === "Absent"
                ? "border-rose-600 bg-rose-600 text-white"
                : "border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
            }`}
          >
            <UserX className="size-3" />
            Absent
          </button>
        </div>
      </div>
    );
  };

  const renderActions = (appt: DoctorAppointment) => {
    const isBusy = updatingId === appt.id;
    const isDownloadingNotes = downloadingNotesId === appt.id;
    const isComposingRx = activeRxAppointmentId === appt.id;
    const isOnlineActive =
      (appt.status === "Confirmed" || appt.status === "In-Progress") &&
      appt.consultationMode === "Online";

    return (
      <div
        className="flex flex-wrap items-center gap-1.5 lg:justify-end"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Prominent Video Consultation / Google Meet controls on Online */}
        {appt.status === "In-Progress" && appt.consultationMode === "Online" ? (
          <Button
            type="button"
            size="sm"
            onClick={() => setActiveVideoAppt(appt)}
            className="h-8 gap-1 rounded-lg bg-indigo-600 px-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-indigo-700"
          >
            <Video className="size-3.5" />
            Join Video Consultation
          </Button>
        ) : isOnlineActive && appt.meetingLink ? (
          <a
            href={appt.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              type="button"
              size="sm"
              className="h-8 gap-1 rounded-lg bg-sky-600 px-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-sky-700"
            >
              <Video className="size-3.5" />
              Join Google Meet
              <ExternalLink className="size-3" />
            </Button>
          </a>
        ) : null}

        {isOnlineActive ? (
          <Button
            type="button"
            size="sm"
            variant={appt.meetingLink ? "outline" : "default"}
            disabled={isBusy}
            onClick={() => {
              setActiveRxAppointmentId(null);
              if (meetEditorId === appt.id) {
                setMeetEditorId(null);
              } else {
                setMeetEditorId(appt.id);
                setMeetEditorMode("edit");
                setMeetLinkDraft(appt.meetingLink ?? "");
              }
            }}
            className={
              appt.meetingLink
                ? "h-8 gap-1 rounded-lg border-sky-200 px-2.5 text-xs text-sky-700 hover:bg-sky-50"
                : "h-8 gap-1 rounded-lg bg-sky-600 px-2.5 text-xs font-semibold text-white hover:bg-sky-700"
            }
          >
            <Video className="size-3.5" />
            {appt.meetingLink ? "Edit Meet" : "Add Meet Link"}
          </Button>
        ) : null}

        {appt.status === "Pending" ? (
          <>
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={() => {
                setActiveRxAppointmentId(null);
                if (appt.consultationMode === "Online") {
                  setMeetEditorId(appt.id);
                  setMeetEditorMode("confirm");
                  setMeetLinkDraft(appt.meetingLink ?? "");
                } else {
                  void handleStatusUpdate(appt.id, "Confirmed");
                }
              }}
              className="h-8 gap-1 rounded-lg bg-sky-600 px-2.5 text-xs text-white hover:bg-sky-700"
            >
              {isBusy ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              Confirm
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={() => void handleStatusUpdate(appt.id, "Cancelled")}
              className="h-8 gap-1 rounded-lg border-rose-200 px-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <XCircle className="size-3.5" />
              Cancel
            </Button>
          </>
        ) : null}

        {appt.status === "Confirmed" ? (
          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={() => void handleStatusUpdate(appt.id, "In-Progress")}
            className="h-8 gap-1 rounded-lg bg-indigo-600 px-2.5 text-xs text-white hover:bg-indigo-700"
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5" />
            )}
            Start Consultation
          </Button>
        ) : null}

        {appt.status === "In-Progress" ? (
          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={() => void handleStatusUpdate(appt.id, "Completed")}
            className="h-8 gap-1 rounded-lg bg-sky-600 px-2.5 text-xs text-white hover:bg-sky-700"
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
            className={`h-8 gap-1 rounded-lg px-2.5 text-xs ${
              isComposingRx
                ? ""
                : "bg-sky-600 text-white hover:bg-sky-700"
            }`}
          >
            <ClipboardList className="size-3.5" />
            {isComposingRx
              ? "Close Form"
              : appt.prescription
                ? "New Rx"
                : "Write Prescription"}
          </Button>
        ) : null}

        {appt.prescription ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isDownloadingNotes}
              onClick={() => void handleDownloadNotes(appt.id)}
              className="h-8 gap-1 rounded-lg border-sky-200 px-2.5 text-xs text-sky-700 hover:bg-sky-50"
            >
              {isDownloadingNotes ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Download className="size-3.5" />
              )}
              Download Notes (PDF)
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setExpandedId(appt.id);
                window.print();
              }}
              className="h-8 gap-1 rounded-lg border-slate-200 px-2.5 text-xs text-slate-700 hover:bg-slate-50"
            >
              <Printer className="size-3.5 text-sky-600" />
              Print
            </Button>
          </>
        ) : null}
      </div>
    );
  };

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  return (
    <div className="space-y-6">
      {/* Header Banner (Doctor Sky Theme) */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-200 bg-linear-to-r from-sky-50 via-white to-sky-50/60 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-sky-700 uppercase">
            Doctor Schedule
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Appointments
          </h1>
          <p className="text-sm text-slate-600">
            Confirm incoming visits, mark consultations completed, and write
            digital prescriptions.
          </p>
        </div>

        <Link href="/dashboard/operator/slots" className="shrink-0">
          <Button
            type="button"
            className="gap-2 rounded-xl bg-sky-600 text-white hover:bg-sky-700"
          >
            <Plus className="size-4" />
            Manage Slots
          </Button>
        </Link>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder="..."
            aria-label="Search appointments by patient name or status"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-9 pr-8"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-sky-600 text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-sky-200 hover:bg-sky-50/70 hover:text-sky-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Table / Cards */}
      {isLoading ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
            <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="divide-y divide-slate-100 p-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-4 py-3.5">
                <div className="size-10 shrink-0 animate-pulse rounded-full bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      ) : appointments.length === 0 ? (
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <Users className="size-7" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">
              No appointments found
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              {statusFilter === "all"
                ? "Incoming patient appointments will appear here once patients book your slots."
                : `There are no ${statusFilter} appointments right now.`}
            </p>
          </CardContent>
        </Card>
      ) : filteredAppointments.length === 0 ? (
        <Card className="rounded-2xl border-slate-200 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <Search className="size-8 text-slate-400" />
            <h2 className="text-base font-semibold text-slate-900">
              No matching appointments on this page
            </h2>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSearchQuery("")}
            >
              Clear Search
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Part B — Desktop Table Layout */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <th className="px-5 py-3.5">Patient</th>
                    <th className="px-4 py-3.5">Schedule &amp; Mode</th>
                    <th className="px-4 py-3.5">Fee</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((appt) => {
                    const isExpanded = expandedId === appt.id;
                    const isEditingMeet =
                      meetEditorId === appt.id &&
                      appt.consultationMode === "Online";
                    const isComposingRx = activeRxAppointmentId === appt.id;
                    const phoneDisplay =
                      appt.contactPhone || appt.patient?.phone;

                    return (
                      <Fragment key={appt.id}>
                        <tr
                          onClick={() => toggleExpandRow(appt)}
                          className={`cursor-pointer transition-colors hover:bg-sky-50/60 ${
                            isExpanded ? "bg-sky-50/60" : ""
                          }`}
                        >
                          {/* Patient */}
                          <td className="px-5 py-4 align-top">
                            <div className="flex items-start gap-3">
                              <DoctorAvatar
                                name={appt.patient?.name || "Patient"}
                                src={appt.patient?.profileImage}
                                size="sm"
                              />
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <p className="truncate font-semibold text-slate-900">
                                    {appt.patient?.name || "Patient"}
                                  </p>
                                  {isExpanded ? (
                                    <ChevronUp className="size-3.5 shrink-0 text-sky-600" />
                                  ) : (
                                    <ChevronDown className="size-3.5 shrink-0 text-slate-400" />
                                  )}
                                </div>
                                {phoneDisplay ? (
                                  <p className="flex items-center gap-1 text-xs text-slate-500">
                                    <Phone className="size-3 text-sky-600" />
                                    {phoneDisplay}
                                  </p>
                                ) : null}
                                {appt.reason ? (
                                  <p className="line-clamp-1 max-w-52 text-[11px] text-slate-500">
                                    {appt.reason}
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          </td>

                          {/* Schedule & Mode */}
                          <td className="px-4 py-4 align-top">
                            <div className="space-y-1.5">
                              <p className="flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-900">
                                <CalendarClock className="size-3.5 text-sky-600" />
                                {formatDate(appt.date)}
                                <span className="text-slate-400">&bull;</span>
                                {appt.slotTime}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {appt.consultationMode ? (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                                      appt.consultationMode === "Online"
                                        ? "border-sky-200 bg-sky-50 text-sky-700"
                                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    }`}
                                  >
                                    {appt.consultationMode === "Online" ? (
                                      <Video className="size-3" />
                                    ) : (
                                      <MapPin className="size-3" />
                                    )}
                                    {appt.consultationMode === "Online"
                                      ? "Online"
                                      : "Offline"}
                                  </span>
                                ) : null}
                              </div>
                              {appt.status === "Pending" &&
                              appt.consultationMode === "Online" ? (
                                <p className="text-[11px] text-sky-700">
                                  Meet link can be added when confirming
                                </p>
                              ) : null}
                            </div>
                          </td>

                          {/* Fee */}
                          <td className="whitespace-nowrap px-4 py-4 align-top">
                            <span className="font-bold text-slate-900 tabular-nums">
                              ৳{appt.consultationFee.toLocaleString()}
                            </span>
                          </td>

                          {/* Payment */}
                          <td className="whitespace-nowrap px-4 py-4 align-top">
                            <PaymentStatusBadge status={appt.paymentStatus} />
                          </td>

                          {/* Status & Attendance */}
                          <td className="px-4 py-4 align-top">
                            <div className="flex flex-col items-start gap-1.5">
                              <AppointmentStatusBadge status={appt.status} />
                              {renderAttendanceControls(appt)}
                              {appt.prescription ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                                  <FileText className="size-3" />
                                  Rx Saved
                                </span>
                              ) : null}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4 align-top text-right">
                            {renderActions(appt)}
                          </td>
                        </tr>

                        {/* Expandable Detail Row + Inline Editors */}
                        {isExpanded || isEditingMeet || isComposingRx ? (
                          <tr className="bg-slate-50/70">
                            <td colSpan={6} className="space-y-3 px-5 py-4">
                              {isEditingMeet ? renderMeetEditor(appt) : null}
                              {isComposingRx
                                ? renderPrescriptionComposer(appt)
                                : null}
                              {isExpanded ? renderExpandedDetails(appt) : null}
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Part E — Mobile / Tablet Responsive Cards */}
          <div className="space-y-3 lg:hidden">
            {filteredAppointments.map((appt) => {
              const isExpanded = expandedId === appt.id;
              const isEditingMeet =
                meetEditorId === appt.id &&
                appt.consultationMode === "Online";
              const isComposingRx = activeRxAppointmentId === appt.id;
              const phoneDisplay = appt.contactPhone || appt.patient?.phone;

              return (
                <Card
                  key={appt.id}
                  className="rounded-2xl border-slate-200 bg-white shadow-xs"
                >
                  <CardContent className="space-y-3.5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <DoctorAvatar
                          name={appt.patient?.name || "Patient"}
                          src={appt.patient?.profileImage}
                          size="md"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {appt.patient?.name || "Patient"}
                          </p>
                          {phoneDisplay ? (
                            <p className="flex items-center gap-1 text-xs text-slate-500">
                              <Phone className="size-3 text-sky-600" />
                              {phoneDisplay}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-sky-700 tabular-nums">
                        ৳{appt.consultationFee.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-y border-slate-100 py-2.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                        <CalendarClock className="size-3.5 text-sky-600" />
                        {formatDate(appt.date)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                        <Clock className="size-3.5 text-sky-600" />
                        {appt.slotTime}
                      </span>
                      {appt.consultationMode ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            appt.consultationMode === "Online"
                              ? "border-sky-200 bg-sky-50 text-sky-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {appt.consultationMode === "Online" ? (
                            <Video className="size-3" />
                          ) : (
                            <MapPin className="size-3" />
                          )}
                          {appt.consultationMode === "Online"
                            ? "Online"
                            : "Offline"}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AppointmentStatusBadge status={appt.status} />
                        <PaymentStatusBadge status={appt.paymentStatus} />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleExpandRow(appt)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800"
                      >
                        {isExpanded ? "Hide Details" : "View Details"}
                        {isExpanded ? (
                          <ChevronUp className="size-3.5" />
                        ) : (
                          <ChevronDown className="size-3.5" />
                        )}
                      </button>
                    </div>

                    {renderAttendanceControls(appt)}

                    {appt.status === "Pending" &&
                    appt.consultationMode === "Online" ? (
                      <p className="text-[11px] text-sky-700">
                        Meet link can be added when confirming
                      </p>
                    ) : null}

                    <div>{renderActions(appt)}</div>

                    {isEditingMeet ? renderMeetEditor(appt) : null}
                    {isComposingRx ? renderPrescriptionComposer(appt) : null}
                    {isExpanded ? renderExpandedDetails(appt) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Part D — Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-xs text-slate-600 shadow-xs sm:flex-row">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Showing <strong className="text-slate-900">{startItem}</strong>
                &ndash;
                <strong className="text-slate-900">{endItem}</strong> of{" "}
                <strong className="text-slate-900">{totalItems}</strong>{" "}
                appointments
              </span>

              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="doctor-appt-page-size"
                  className="text-slate-500"
                >
                  Per page:
                </label>
                <select
                  id="doctor-appt-page-size"
                  value={pageSize}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value) === 20 ? 20 : 10;
                    setPageSize(nextSize);
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 outline-none focus:border-sky-500"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 gap-1 rounded-lg px-2.5 text-xs"
              >
                <ChevronLeft className="size-3.5" />
                Previous
              </Button>
              <span className="px-1.5 font-medium text-slate-700">
                Page {page} of {Math.max(1, totalPages)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="h-8 gap-1 rounded-lg px-2.5 text-xs"
              >
                Next
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </>
      )}

      <JitsiVideoModal
        open={Boolean(activeVideoAppt)}
        meetingLink={
          activeVideoAppt?.meetingLink ||
          (activeVideoAppt
            ? `https://meet.jit.si/SafeCare-${activeVideoAppt.id}`
            : "")
        }
        participantName={user?.name}
        title={`Video Consultation — ${activeVideoAppt?.patient?.name || "Patient"}`}
        onClose={() => setActiveVideoAppt(null)}
      />
    </div>
  );
}
