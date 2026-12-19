import type {
  AdminAppointment,
  AdminTransaction,
  Appointment,
  AppointmentDoctorSummary,
  AppointmentPatientSummary,
  AppointmentPaymentStatus,
  AppointmentStatus,
  AttendanceStatus,
  Doctor,
  DoctorAppointment,
  LatestMfsPayment,
  MedicineItem,
  MfsStatus,
  PaginationMeta,
  PaymentGateway,
  Prescription,
  Transaction,
  TransactionStatus,
} from "@/types/auth";

const VALID_APPOINTMENT_STATUSES = new Set<AppointmentStatus>([
  "Pending",
  "Confirmed",
  "In-Progress",
  "Completed",
  "Cancelled",
]);

const VALID_ATTENDANCE_STATUSES = new Set<AttendanceStatus>([
  "Not Marked",
  "Present",
  "Absent",
]);

const VALID_PAYMENT_STATUSES = new Set<AppointmentPaymentStatus>([
  "Paid",
  "Unpaid",
  "Failed",
  "Cancelled",
]);

const VALID_TRANSACTION_STATUSES = new Set<TransactionStatus>([
  "Paid",
  "Unpaid",
  "Failed",
  "Pending Verification",
  "Rejected",
]);

const VALID_GATEWAYS = new Set<PaymentGateway>([
  "stripe",
  "sslcommerz",
  "bkash",
  "nagad",
  "rocket",
]);

const VALID_MFS_STATUSES = new Set<MfsStatus>([
  "pending",
  "verified",
  "rejected",
]);

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const readNonEmptyString = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const readOptionalString = (value: unknown): string | undefined => {
  return readNonEmptyString(value) ?? undefined;
};

const readFiniteNumber = (value: unknown): number | null => {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return value;
};

export const normalizePagination = (
  raw: unknown,
  fallbackCount: number
): PaginationMeta => {
  const rec = isRecord(raw) ? raw : {};
  const page =
    typeof rec.page === "number" && Number.isFinite(rec.page) && rec.page >= 1
      ? Math.floor(rec.page)
      : 1;
  const pageSize =
    typeof rec.pageSize === "number" &&
    Number.isFinite(rec.pageSize) &&
    rec.pageSize >= 1
      ? Math.floor(rec.pageSize)
      : 20;
  const totalItems =
    typeof rec.totalItems === "number" &&
    Number.isFinite(rec.totalItems) &&
    rec.totalItems >= 0
      ? Math.floor(rec.totalItems)
      : fallbackCount;
  const totalPages =
    typeof rec.totalPages === "number" &&
    Number.isFinite(rec.totalPages) &&
    rec.totalPages >= 0
      ? Math.floor(rec.totalPages)
      : Math.ceil(totalItems / pageSize);
  const hasNext =
    typeof rec.hasNext === "boolean" ? rec.hasNext : page < totalPages;

  return {
    page,
    pageSize,
    totalItems,
    totalPages,
    hasNext,
  };
};

export const normalizeDoctor = (raw: unknown): Doctor | null => {
  if (!isRecord(raw)) return null;

  const id = readNonEmptyString(raw.id);
  const name = readNonEmptyString(raw.name);
  if (!id || !name) return null;

  const avgRaw = raw.averageRating;
  const averageRating =
    typeof avgRaw === "number" && Number.isFinite(avgRaw) ? avgRaw : null;
  const reviewCount =
    typeof raw.reviewCount === "number" &&
    Number.isFinite(raw.reviewCount) &&
    raw.reviewCount >= 0
      ? Math.floor(raw.reviewCount)
      : 0;
  const consultationFee = readFiniteNumber(raw.consultationFee);
  const experienceYears = readFiniteNumber(raw.experienceYears);

  return {
    id,
    name,
    profileImage: readOptionalString(raw.profileImage),
    bio: readOptionalString(raw.bio),
    department: readOptionalString(raw.department),
    clinic: readOptionalString(raw.clinic),
    consultationFee: consultationFee !== null ? consultationFee : undefined,
    location: readOptionalString(raw.location),
    licenseNumber: readOptionalString(raw.licenseNumber),
    experienceYears:
      experienceYears !== null && experienceYears >= 0
        ? Math.floor(experienceYears)
        : undefined,
    isVerified: Boolean(raw.isVerified),
    averageRating,
    reviewCount,
    availableToday:
      typeof raw.availableToday === "boolean" ? raw.availableToday : undefined,
    availableSlotsToday:
      typeof raw.availableSlotsToday === "number" &&
      Number.isFinite(raw.availableSlotsToday)
        ? Math.max(0, Math.floor(raw.availableSlotsToday))
        : undefined,
    nextSlotTimeToday: readOptionalString(raw.nextSlotTimeToday),
    createdAt: readOptionalString(raw.createdAt) ?? new Date(0).toISOString(),
  };
};

export const normalizeDoctorsList = (raw: unknown): Doctor[] => {
  if (!Array.isArray(raw)) return [];
  const list: Doctor[] = [];
  for (const item of raw) {
    const normalized = normalizeDoctor(item);
    if (normalized) list.push(normalized);
  }
  return list;
};

const normalizeDoctorSummary = (
  raw: unknown
): AppointmentDoctorSummary | null => {
  if (!isRecord(raw)) return null;
  const id = readNonEmptyString(raw.id);
  const name = readNonEmptyString(raw.name);
  if (!id || !name) return null;

  const fee = readFiniteNumber(raw.consultationFee);
  return {
    id,
    name,
    department: readOptionalString(raw.department),
    clinic: readOptionalString(raw.clinic),
    consultationFee: fee !== null ? fee : undefined,
    location: readOptionalString(raw.location),
    profileImage: readOptionalString(raw.profileImage),
    isVerified: Boolean(raw.isVerified),
  };
};

const normalizePatientSummary = (
  raw: unknown
): AppointmentPatientSummary | null => {
  if (!isRecord(raw)) return null;
  const id = readNonEmptyString(raw.id);
  const name = readNonEmptyString(raw.name);
  if (!id || !name) return null;

  return {
    id,
    name,
    phone: readOptionalString(raw.phone),
    profileImage: readOptionalString(raw.profileImage),
  };
};

const normalizePrescription = (raw: unknown): Prescription | null => {
  if (!isRecord(raw)) return null;
  const id = readNonEmptyString(raw.id);
  const appointment = readNonEmptyString(raw.appointment);
  const doctor = readNonEmptyString(raw.doctor);
  const patient = readNonEmptyString(raw.patient);
  if (!id || !appointment || !doctor || !patient) return null;

  const rawMeds = Array.isArray(raw.medicines) ? raw.medicines : [];
  const medicines: MedicineItem[] = [];
  for (const m of rawMeds) {
    if (!isRecord(m)) continue;
    const name = readNonEmptyString(m.name);
    const dosage = readNonEmptyString(m.dosage);
    const duration = readNonEmptyString(m.duration);
    if (name && dosage && duration) {
      medicines.push({ name, dosage, duration });
    }
  }

  return {
    id,
    appointment,
    doctor,
    patient,
    medicines,
    advice: readOptionalString(raw.advice),
    createdAt: readOptionalString(raw.createdAt) ?? new Date(0).toISOString(),
  };
};

const normalizeLatestMfsPayment = (raw: unknown): LatestMfsPayment | undefined => {
  if (!isRecord(raw)) return undefined;
  const id = readNonEmptyString(raw.id);
  const gateway = raw.gateway;
  if (
    !id ||
    (gateway !== "bkash" && gateway !== "nagad" && gateway !== "rocket")
  )
    return undefined;
  const mfsStatus =
    typeof raw.mfsStatus === "string" &&
    VALID_MFS_STATUSES.has(raw.mfsStatus as MfsStatus)
      ? (raw.mfsStatus as MfsStatus)
      : undefined;
  return {
    id,
    gateway,
    mfsTransactionId: readOptionalString(raw.mfsTransactionId),
    mfsSenderNumber: readOptionalString(raw.mfsSenderNumber),
    mfsStatus,
    mfsRejectReason: readOptionalString(raw.mfsRejectReason),
    createdAt: readOptionalString(raw.createdAt) ?? new Date(0).toISOString(),
  };
};

export const normalizeAppointment = (raw: unknown): Appointment | null => {
  if (!isRecord(raw)) return null;

  const id = readNonEmptyString(raw.id);
  const date = readNonEmptyString(raw.date);
  const slotTime = readNonEmptyString(raw.slotTime);
  const fee = readFiniteNumber(raw.consultationFee);
  const status = raw.status as AppointmentStatus;
  const paymentStatus = raw.paymentStatus as AppointmentPaymentStatus;

  if (
    !id ||
    !date ||
    !slotTime ||
    fee === null ||
    !VALID_APPOINTMENT_STATUSES.has(status) ||
    !VALID_PAYMENT_STATUSES.has(paymentStatus)
  ) {
    return null;
  }

  return {
    id,
    patient: readOptionalString(raw.patient) ?? "",
    doctor: normalizeDoctorSummary(raw.doctor),
    slot: readOptionalString(raw.slot),
    date,
    slotTime,
    consultationMode:
      raw.consultationMode === "Online"
        ? "Online"
        : raw.consultationMode === "Offline" ||
            raw.consultationMode === "In-Person"
          ? "Offline"
          : undefined,
    contactPhone: readOptionalString(raw.contactPhone),
    reason: readOptionalString(raw.reason),
    medicalHistory: readOptionalString(raw.medicalHistory),
    meetingLink: readOptionalString(raw.meetingLink),
    status,
    attendance:
      typeof raw.attendance === "string" &&
      VALID_ATTENDANCE_STATUSES.has(raw.attendance as AttendanceStatus)
        ? (raw.attendance as AttendanceStatus)
        : "Not Marked",
    paymentStatus,
    transactionId: readOptionalString(raw.transactionId),
    consultationFee: fee,
    holdExpiresAt: readOptionalString(raw.holdExpiresAt),
    hasReviewed:
      typeof raw.hasReviewed === "boolean" ? raw.hasReviewed : undefined,
    latestMfsPayment: normalizeLatestMfsPayment(raw.latestMfsPayment),
    createdAt: readOptionalString(raw.createdAt) ?? date,
  };
};

export const normalizeAppointmentsList = (raw: unknown): Appointment[] => {
  if (!Array.isArray(raw)) return [];
  const list: Appointment[] = [];
  for (const item of raw) {
    const normalized = normalizeAppointment(item);
    if (normalized) list.push(normalized);
  }
  return list;
};

export const normalizeDoctorAppointment = (
  raw: unknown
): DoctorAppointment | null => {
  if (!isRecord(raw)) return null;

  const id = readNonEmptyString(raw.id);
  const date = readNonEmptyString(raw.date);
  const slotTime = readNonEmptyString(raw.slotTime);
  const fee = readFiniteNumber(raw.consultationFee);
  const status = raw.status as AppointmentStatus;
  const paymentStatus = raw.paymentStatus as AppointmentPaymentStatus;

  if (
    !id ||
    !date ||
    !slotTime ||
    fee === null ||
    !VALID_APPOINTMENT_STATUSES.has(status) ||
    !VALID_PAYMENT_STATUSES.has(paymentStatus)
  ) {
    return null;
  }

  return {
    id,
    doctor: readOptionalString(raw.doctor) ?? "",
    patient: normalizePatientSummary(raw.patient),
    date,
    slotTime,
    consultationMode:
      raw.consultationMode === "Online"
        ? "Online"
        : raw.consultationMode === "Offline" ||
            raw.consultationMode === "In-Person"
          ? "Offline"
          : undefined,
    contactPhone: readOptionalString(raw.contactPhone),
    reason: readOptionalString(raw.reason),
    medicalHistory: readOptionalString(raw.medicalHistory),
    meetingLink: readOptionalString(raw.meetingLink),
    status,
    attendance:
      typeof raw.attendance === "string" &&
      VALID_ATTENDANCE_STATUSES.has(raw.attendance as AttendanceStatus)
        ? (raw.attendance as AttendanceStatus)
        : "Not Marked",
    paymentStatus,
    transactionId: readOptionalString(raw.transactionId),
    consultationFee: fee,
    holdExpiresAt: readOptionalString(raw.holdExpiresAt),
    prescription: normalizePrescription(raw.prescription),
    createdAt: readOptionalString(raw.createdAt) ?? date,
  };
};

export const normalizeDoctorAppointmentsList = (
  raw: unknown
): DoctorAppointment[] => {
  if (!Array.isArray(raw)) return [];
  const list: DoctorAppointment[] = [];
  for (const item of raw) {
    const normalized = normalizeDoctorAppointment(item);
    if (normalized) list.push(normalized);
  }
  return list;
};

export const normalizeAdminAppointment = (
  raw: unknown
): AdminAppointment | null => {
  if (!isRecord(raw)) return null;

  const id = readNonEmptyString(raw.id);
  const date = readNonEmptyString(raw.date);
  const slotTime = readNonEmptyString(raw.slotTime);
  const fee = readFiniteNumber(raw.consultationFee);
  const status = raw.status as AppointmentStatus;
  const paymentStatus = raw.paymentStatus as AppointmentPaymentStatus;

  if (
    !id ||
    !date ||
    !slotTime ||
    fee === null ||
    !VALID_APPOINTMENT_STATUSES.has(status) ||
    !VALID_PAYMENT_STATUSES.has(paymentStatus)
  ) {
    return null;
  }

  const patientRaw = isRecord(raw.patient) ? raw.patient : null;
  const patient =
    patientRaw &&
    readNonEmptyString(patientRaw.id) &&
    readNonEmptyString(patientRaw.name)
      ? {
          id: readNonEmptyString(patientRaw.id)!,
          name: readNonEmptyString(patientRaw.name)!,
          email: readOptionalString(patientRaw.email),
        }
      : null;

  const doctorRaw = isRecord(raw.doctor) ? raw.doctor : null;
  const doctor =
    doctorRaw &&
    readNonEmptyString(doctorRaw.id) &&
    readNonEmptyString(doctorRaw.name)
      ? {
          id: readNonEmptyString(doctorRaw.id)!,
          name: readNonEmptyString(doctorRaw.name)!,
          department: readOptionalString(doctorRaw.department),
          clinic: readOptionalString(doctorRaw.clinic),
        }
      : null;

  return {
    id,
    patient,
    doctor,
    date,
    slotTime,
    consultationFee: fee,
    paymentStatus,
    status,
    transactionId: readOptionalString(raw.transactionId),
    createdAt: readOptionalString(raw.createdAt) ?? date,
  };
};

export const normalizeAdminAppointmentsList = (
  raw: unknown
): AdminAppointment[] => {
  if (!Array.isArray(raw)) return [];
  const list: AdminAppointment[] = [];
  for (const item of raw) {
    const normalized = normalizeAdminAppointment(item);
    if (normalized) list.push(normalized);
  }
  return list;
};

export const normalizeTransaction = (raw: unknown): Transaction | null => {
  if (!isRecord(raw)) return null;

  const id = readNonEmptyString(raw.id);
  const transactionId = readNonEmptyString(raw.transactionId);
  const amount = readFiniteNumber(raw.amount);
  const status = raw.status as TransactionStatus;
  const date = readNonEmptyString(raw.date) ?? readNonEmptyString(raw.createdAt);

  if (
    !id ||
    !transactionId ||
    amount === null ||
    !date ||
    !VALID_TRANSACTION_STATUSES.has(status)
  ) {
    return null;
  }

  const gateway =
    typeof raw.gateway === "string" &&
    VALID_GATEWAYS.has(raw.gateway as PaymentGateway)
      ? (raw.gateway as PaymentGateway)
      : undefined;
  const mfsStatus =
    typeof raw.mfsStatus === "string" &&
    VALID_MFS_STATUSES.has(raw.mfsStatus as MfsStatus)
      ? (raw.mfsStatus as MfsStatus)
      : undefined;

  return {
    id,
    appointment: readOptionalString(raw.appointment),
    amount,
    method: readOptionalString(raw.method) ?? "Stripe",
    gateway,
    transactionId,
    cardLast4: readOptionalString(raw.cardLast4),
    mfsTransactionId: readOptionalString(raw.mfsTransactionId),
    mfsSenderNumber: readOptionalString(raw.mfsSenderNumber),
    mfsStatus,
    mfsVerifiedAt: readOptionalString(raw.mfsVerifiedAt),
    mfsRejectReason: readOptionalString(raw.mfsRejectReason),
    status,
    date,
    createdAt: readOptionalString(raw.createdAt) ?? date,
  };
};

export const normalizeTransactionsList = (raw: unknown): Transaction[] => {
  if (!Array.isArray(raw)) return [];
  const list: Transaction[] = [];
  for (const item of raw) {
    const normalized = normalizeTransaction(item);
    if (normalized) list.push(normalized);
  }
  return list;
};

export const normalizeAdminTransaction = (
  raw: unknown
): AdminTransaction | null => {
  const base = normalizeTransaction(raw);
  if (!base || !isRecord(raw)) return null;

  return {
    ...base,
    patientName: readOptionalString(raw.patientName) ?? "Unknown Patient",
  };
};

export const normalizeAdminTransactionsList = (
  raw: unknown
): AdminTransaction[] => {
  if (!Array.isArray(raw)) return [];
  const list: AdminTransaction[] = [];
  for (const item of raw) {
    const normalized = normalizeAdminTransaction(item);
    if (normalized) list.push(normalized);
  }
  return list;
};
