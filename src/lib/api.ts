import {
  normalizeAdminAppointmentsList,
  normalizeAdminTransactionsList,
  normalizeAppointmentsList,
  normalizeDoctor,
  normalizeDoctorAppointmentsList,
  normalizeDoctorsList,
  normalizePagination,
  normalizeTransactionsList,
} from "@/lib/normalizers";
import type {
  AdminAnalyticsResponse,
  AdminAppointmentsResponse,
  AdminContactsResponse,
  AdminDoctorPerformanceResponse,
  AdminReviewItem,
  AdminReviewsResponse,
  AdminTransactionsResponse,
  AdminUsersResponse,
  AiChatHistoryItem,
  AiChatResponse,
  AiSpecialistsResponse,
  AppointmentPaymentStatus,
  AppointmentStatus,
  AppointmentsResponse,
  AuthResponse,
  AvatarUploadResponse,
  LicenseUploadResponse,
  CreateAppointmentPayload,
  CreateAppointmentResponse,
  CreateContactPayload,
  CreateContactResponse,
  CreateReviewPayload,
  CreateReviewResponse,
  DepartmentsResponse,
  Doctor,
  DoctorAppointmentsResponse,
  DoctorAvailabilityResponse,
  DoctorPublicSlotsResponse,
  DoctorQueryParams,
  DoctorReviewsResponse,
  DoctorsResponse,
  FeaturedDoctorsResponse,
  InitiateMfsPaymentPayload,
  InitiatePaymentResponse,
  LoginPayload,
  MedicalRecordsResponse,
  MedicineItem,
  MeResponse,
  NotificationItem,
  NotificationsResponse,
  OperatorAnalyticsResponse,
  PaymentGateway,
  PendingDoctorsResponse,
  PrescriptionResponse,
  ProfileUpdatePayload,
  PublicAnalyticsResponse,
  PublicReviewsResponse,
  PublicSiteSettingsResponse,
  RegisterPayload,
  SingleAppointmentResponse,
  SingleDepartmentResponse,
  SingleDoctorAppointmentResponse,
  SingleDoctorResponse,
  SingleMedicalRecordResponse,
  SingleSlotResponse,
  SiteSettingsResponse,
  SlotPayload,
  SlotsResponse,
  Transaction,
  TransactionsResponse,
  UpdateSiteSettingsPayload,
  UserRole,
  VerifyMfsPaymentPayload,
  WishlistResponse,
} from "@/types/auth";

export const TOKEN_STORAGE_KEY = "safecare_token";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

export class ApiError extends Error {
  status: number;
  code?: string;
  requestId?: string;

  constructor(
    message: string,
    status: number,
    code?: string,
    requestId?: string
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

interface ServerErrorPayload {
  message?: string;
  error?: {
    code?: string;
    message?: string;
    requestId?: string;
  };
}

const parseServerError = (
  payload: unknown,
  fallbackMessage: string
): { message: string; code?: string; requestId?: string } => {
  if (!payload || typeof payload !== "object") {
    return { message: fallbackMessage };
  }

  const record = payload as ServerErrorPayload;
  if (record.error && typeof record.error === "object") {
    return {
      message: record.error.message || fallbackMessage,
      code: record.error.code,
      requestId: record.error.requestId,
    };
  }

  return {
    message: record.message || fallbackMessage,
  };
};

export const getStoredToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const setStoredToken = (token: string): void => {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
};

export const clearStoredToken = (): void => {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
};

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (!isFormData && !headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  const data = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const parsed = parseServerError(
      data,
      "Something went wrong. Please try again."
    );
    throw new ApiError(
      parsed.message,
      response.status,
      parsed.code,
      parsed.requestId
    );
  }

  return data as T;
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    apiFetch<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: LoginPayload) =>
    apiFetch<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  loginWithGoogle: (credential: string) =>
    apiFetch<AuthResponse>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }),

  logout: () =>
    apiFetch<{ status: "ok"; message: string }>("/api/auth/logout", {
      method: "POST",
    }),

  forgotPassword: (email: string) =>
    apiFetch<{ status: "ok"; message: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, password: string) =>
    apiFetch<{ status: "ok"; message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),

  me: () =>
    apiFetch<MeResponse>("/api/auth/me", {
      method: "GET",
    }),
};

export const getSlotsStreamUrl = (doctorId: string): string =>
  `${API_BASE_URL}/api/slots/stream?doctorId=${encodeURIComponent(doctorId)}`;

export const doctorApi = {
  list: async (params: DoctorQueryParams = {}): Promise<DoctorsResponse> => {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.department && params.department !== "all") {
      query.set("department", params.department);
    }
    if (params.minFee?.trim()) query.set("minFee", params.minFee.trim());
    if (params.maxFee?.trim()) query.set("maxFee", params.maxFee.trim());
    if (params.location?.trim()) query.set("location", params.location.trim());
    if (params.sort) query.set("sort", params.sort);
    if (params.page) query.set("page", String(params.page));
    if (params.pageSize) query.set("pageSize", String(params.pageSize));

    const qs = query.toString();
    const res = await apiFetch<DoctorsResponse>(
      `/api/doctors${qs ? `?${qs}` : ""}`,
      {
        method: "GET",
      }
    );
    const data = normalizeDoctorsList(res?.data);
    return {
      status: "ok",
      data,
      pagination: normalizePagination(res?.pagination, data.length),
    };
  },

  featured: async (): Promise<FeaturedDoctorsResponse> => {
    const res = await apiFetch<FeaturedDoctorsResponse>(
      "/api/doctors/featured",
      {
        method: "GET",
      }
    );
    const liveDoctors = normalizeDoctorsList(res?.liveDoctors);
    const liveDoctor = res?.liveDoctor
      ? normalizeDoctor(res.liveDoctor)
      : (liveDoctors[0] ?? null);
    return {
      ...res,
      status: "ok",
      doctors: normalizeDoctorsList(res?.doctors),
      availableDoctorsNow:
        typeof res?.availableDoctorsNow === "number"
          ? res.availableDoctorsNow
          : liveDoctors.length,
      liveDoctor,
      liveDoctors,
    };
  },

  departments: () =>
    apiFetch<DepartmentsResponse>("/api/departments", {
      method: "GET",
    }),

  getById: (id: string) =>
    apiFetch<SingleDoctorResponse>(`/api/doctors/${encodeURIComponent(id)}`, {
      method: "GET",
    }),

  reviews: (doctorId: string) =>
    apiFetch<DoctorReviewsResponse>(
      `/api/doctors/${encodeURIComponent(doctorId)}/reviews`,
      {
        method: "GET",
      }
    ),

  slots: (doctorId: string, date?: string) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : "";
    return apiFetch<DoctorPublicSlotsResponse>(
      `/api/doctors/${encodeURIComponent(doctorId)}/slots${qs}`,
      {
        method: "GET",
      }
    );
  },

  availability: (doctorId: string, month?: string) => {
    const qs = month ? `?month=${encodeURIComponent(month)}` : "";
    return apiFetch<DoctorAvailabilityResponse>(
      `/api/doctors/${encodeURIComponent(doctorId)}/availability${qs}`,
      {
        method: "GET",
      }
    );
  },
};

export const userApi = {
  updateProfile: (payload: ProfileUpdatePayload) =>
    apiFetch<MeResponse>("/api/users/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

export const uploadApi = {
  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append("avatar", file);
    return apiFetch<AvatarUploadResponse>("/api/upload/avatar", {
      method: "POST",
      body: formData,
    });
  },

  uploadOnboardingPhoto: (file: File) => {
    const formData = new FormData();
    formData.append("avatar", file);
    return apiFetch<AvatarUploadResponse>("/api/upload/onboarding-photo", {
      method: "POST",
      body: formData,
    });
  },

  uploadLicense: (file: File) => {
    const formData = new FormData();
    formData.append("document", file);
    return apiFetch<LicenseUploadResponse>("/api/upload/license", {
      method: "POST",
      body: formData,
    });
  },
};

export const appointmentApi = {
  create: (payload: CreateAppointmentPayload) =>
    apiFetch<CreateAppointmentResponse>("/api/appointments", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  mine: async (params?: {
    status?: "upcoming" | "in-progress" | "completed" | "cancelled";
    page?: number;
    pageSize?: number;
  }): Promise<AppointmentsResponse> => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    const res = await apiFetch<AppointmentsResponse>(
      `/api/appointments/mine${qs ? `?${qs}` : ""}`,
      {
        method: "GET",
      }
    );
    const data = normalizeAppointmentsList(res?.data);
    return {
      status: "ok",
      data,
      pagination: normalizePagination(res?.pagination, data.length),
    };
  },

  getById: (id: string) =>
    apiFetch<SingleAppointmentResponse>(
      `/api/appointments/${encodeURIComponent(id)}`,
      {
        method: "GET",
      }
    ),

  cancel: (id: string) =>
    apiFetch<SingleAppointmentResponse>(
      `/api/appointments/${encodeURIComponent(id)}/cancel`,
      {
        method: "PATCH",
      }
    ),

  downloadNotesPdf: async (appointmentId: string): Promise<void> => {
    const token = getStoredToken();
    const headers = new Headers();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(
      `${API_BASE_URL}/api/appointments/${encodeURIComponent(appointmentId)}/notes-pdf`,
      {
        method: "GET",
        credentials: "include",
        headers,
      }
    );

    if (!response.ok) {
      const errData = (await response.json().catch(() => null)) as unknown;
      const parsed = parseServerError(
        errData,
        "Unable to download consultation notes PDF."
      );
      throw new ApiError(
        parsed.message,
        response.status,
        parsed.code,
        parsed.requestId
      );
    }

    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const match = /filename="([^"]+)"/i.exec(disposition);
    const filename = match?.[1] || `SafeCare-Notes-${appointmentId}.pdf`;

    const blobUrl = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(blobUrl);
  },
};

export const paymentApi = {
  mine: async (): Promise<TransactionsResponse> => {
    const res = await apiFetch<TransactionsResponse>("/api/payments/mine", {
      method: "GET",
    });
    return {
      status: "ok",
      transactions: normalizeTransactionsList(res?.transactions),
    };
  },

  initiate: (appointmentId: string, gateway: PaymentGateway = "stripe") =>
    apiFetch<InitiatePaymentResponse>("/api/payments/initiate", {
      method: "POST",
      body: JSON.stringify({ appointmentId, gateway }),
    }),

  finalize: (appointmentId: string) =>
    apiFetch<{
      status: "ok";
      alreadyPaid: boolean;
      appointment: {
        id: string;
        status: AppointmentStatus;
        paymentStatus: AppointmentPaymentStatus;
        transactionId?: string;
        meetingLink?: string;
      };
    }>(`/api/payments/${encodeURIComponent(appointmentId)}/finalize`, {
      method: "POST",
    }),

  initiateMfs: (payload: InitiateMfsPaymentPayload) =>
    apiFetch<{
      status: "ok";
      transaction: Transaction;
      appointment?: {
        id: string;
        status: AppointmentStatus;
        paymentStatus: AppointmentPaymentStatus;
        transactionId?: string;
      };
    }>("/api/payments/mfs/initiate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  verifyMfs: (transactionId: string, payload: VerifyMfsPaymentPayload) =>
    apiFetch<{
      status: "ok";
      transaction: Transaction;
      appointment: { id: string; status: string; paymentStatus: string };
    }>(`/api/payments/mfs/${encodeURIComponent(transactionId)}/verify`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  downloadInvoice: async (appointmentId: string): Promise<void> => {
    const token = getStoredToken();
    const headers = new Headers();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(
      `${API_BASE_URL}/api/payments/${encodeURIComponent(appointmentId)}/invoice`,
      {
        method: "GET",
        credentials: "include",
        headers,
      }
    );

    if (!response.ok) {
      const errData = (await response.json().catch(() => null)) as unknown;
      const parsed = parseServerError(
        errData,
        "Unable to download PDF invoice."
      );
      throw new ApiError(
        parsed.message,
        response.status,
        parsed.code,
        parsed.requestId
      );
    }

    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const match = /filename="([^"]+)"/i.exec(disposition);
    const filename = match?.[1] || `SafeCare-Invoice-${appointmentId}.pdf`;

    const blobUrl = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(blobUrl);
  },
};

export const slotApi = {
  mine: () =>
    apiFetch<SlotsResponse>("/api/slots/mine", {
      method: "GET",
    }),

  create: (payload: SlotPayload) =>
    apiFetch<SingleSlotResponse>("/api/slots", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Partial<SlotPayload>) =>
    apiFetch<SingleSlotResponse>(`/api/slots/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiFetch<{ status: "ok"; message: string; id: string }>(
      `/api/slots/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    ),
};

export const operatorApi = {
  analytics: () =>
    apiFetch<OperatorAnalyticsResponse>("/api/operator/analytics", {
      method: "GET",
    }),

  appointments: async (params?: {
    status?: string;
    date?: string;
    page?: number;
    pageSize?: number;
  }): Promise<DoctorAppointmentsResponse> => {
    const query = new URLSearchParams();
    if (params?.status && params.status !== "all") {
      query.set("status", params.status);
    }
    if (params?.date) {
      query.set("date", params.date);
    }
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    const res = await apiFetch<DoctorAppointmentsResponse>(
      `/api/appointments/doctor${qs ? `?${qs}` : ""}`,
      {
        method: "GET",
      }
    );
    const data = normalizeDoctorAppointmentsList(res?.data);
    return {
      status: "ok",
      data,
      pagination: normalizePagination(res?.pagination, data.length),
    };
  },

  updateAppointmentStatus: (
    id: string,
    status: "Confirmed" | "In-Progress" | "Completed" | "Cancelled",
    meetingLink?: string
  ) =>
    apiFetch<SingleDoctorAppointmentResponse>(
      `/api/appointments/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({
          status,
          ...(meetingLink !== undefined ? { meetingLink } : {}),
        }),
      }
    ),

  updateAppointmentAttendance: (id: string, attendance: "Present" | "Absent") =>
    apiFetch<SingleDoctorAppointmentResponse>(
      `/api/appointments/${encodeURIComponent(id)}/attendance`,
      {
        method: "PATCH",
        body: JSON.stringify({ attendance }),
      }
    ),

  updateAppointmentMeetingLink: (id: string, meetingLink: string) =>
    apiFetch<SingleDoctorAppointmentResponse>(
      `/api/appointments/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ meetingLink }),
      }
    ),

  createPrescription: (
    appointmentId: string,
    payload: { medicines: MedicineItem[]; advice?: string }
  ) =>
    apiFetch<PrescriptionResponse>(
      `/api/appointments/${encodeURIComponent(appointmentId)}/prescription`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
};

export const adminApi = {
  analytics: () =>
    apiFetch<AdminAnalyticsResponse>("/api/admin/analytics", {
      method: "GET",
    }),

  pendingDoctors: (params?: {
    search?: string;
    page?: number;
    pageSize?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.search?.trim()) query.set("search", params.search.trim());
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    return apiFetch<PendingDoctorsResponse>(
      `/api/admin/doctors/pending${qs ? `?${qs}` : ""}`,
      {
        method: "GET",
      }
    );
  },

  verifyDoctor: (
    id: string,
    payload: { verified: boolean; reason?: string }
  ) =>
    apiFetch<MeResponse>(
      `/api/admin/doctors/${encodeURIComponent(id)}/verify`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    ),

  users: (params?: {
    role?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.role && params.role !== "all") query.set("role", params.role);
    if (params?.search?.trim()) query.set("search", params.search.trim());
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    return apiFetch<AdminUsersResponse>(
      `/api/admin/users${qs ? `?${qs}` : ""}`,
      { method: "GET" }
    );
  },

  updateUserRole: (id: string, role: UserRole) =>
    apiFetch<MeResponse>(`/api/admin/users/${encodeURIComponent(id)}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),

  updateUserSuspension: (id: string, suspended: boolean) =>
    apiFetch<MeResponse>(
      `/api/admin/users/${encodeURIComponent(id)}/suspend`,
      {
        method: "PATCH",
        body: JSON.stringify({ suspended }),
      }
    ),

  transactions: async (params?: {
    status?: string;
    gateway?: string;
    page?: number;
    pageSize?: number;
  }): Promise<AdminTransactionsResponse> => {
    const query = new URLSearchParams();
    if (params?.status && params.status !== "all") {
      query.set("status", params.status);
    }
    if (params?.gateway && params.gateway !== "all") {
      query.set("gateway", params.gateway);
    }
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    const res = await apiFetch<AdminTransactionsResponse>(
      `/api/admin/transactions${qs ? `?${qs}` : ""}`,
      { method: "GET" }
    );
    const data = normalizeAdminTransactionsList(res?.data);
    return {
      status: "ok",
      data,
      pagination: normalizePagination(res?.pagination, data.length),
    };
  },

  contacts: (params?: { page?: number; pageSize?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    return apiFetch<AdminContactsResponse>(
      `/api/admin/contacts${qs ? `?${qs}` : ""}`,
      { method: "GET" }
    );
  },

  departments: () =>
    apiFetch<DepartmentsResponse>("/api/admin/departments", {
      method: "GET",
    }),

  createDepartment: (payload: { name: string; description?: string }) =>
    apiFetch<SingleDepartmentResponse>("/api/admin/departments", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateDepartment: (
    id: string,
    payload: { name?: string; description?: string }
  ) =>
    apiFetch<SingleDepartmentResponse>(
      `/api/admin/departments/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    ),

  deleteDepartment: (id: string) =>
    apiFetch<{ status: "ok"; message: string; id: string }>(
      `/api/admin/departments/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    ),

  appointments: async (params?: {
    status?: string;
    date?: string;
    doctor?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<AdminAppointmentsResponse> => {
    const query = new URLSearchParams();
    if (params?.status && params.status !== "all") {
      query.set("status", params.status);
    }
    if (params?.date) query.set("date", params.date);
    if (params?.doctor && params.doctor !== "all") {
      query.set("doctor", params.doctor);
    }
    if (params?.search?.trim()) query.set("search", params.search.trim());
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    const res = await apiFetch<AdminAppointmentsResponse>(
      `/api/admin/appointments${qs ? `?${qs}` : ""}`,
      { method: "GET" }
    );
    const data = normalizeAdminAppointmentsList(res?.data);
    return {
      status: "ok",
      data,
      pagination: normalizePagination(res?.pagination, data.length),
    };
  },

  getSettings: () =>
    apiFetch<SiteSettingsResponse>("/api/admin/settings", {
      method: "GET",
    }),

  updateSettings: (payload: UpdateSiteSettingsPayload) =>
    apiFetch<SiteSettingsResponse>("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  doctorPerformance: (sort?: "rating" | "revenue" | "completed" | "patients") => {
    const qs = sort ? `?sort=${encodeURIComponent(sort)}` : "";
    return apiFetch<AdminDoctorPerformanceResponse>(
      `/api/admin/doctors/performance${qs}`,
      { method: "GET" }
    );
  },

  reviews: (params?: { status?: string; page?: number; pageSize?: number }) => {
    const query = new URLSearchParams();
    if (params?.status && params.status !== "all") {
      query.set("status", params.status);
    }
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    return apiFetch<AdminReviewsResponse>(
      `/api/admin/reviews${qs ? `?${qs}` : ""}`,
      { method: "GET" }
    );
  },

  moderateReview: (id: string, status: "approved" | "rejected") =>
    apiFetch<{ status: "ok"; review: AdminReviewItem }>(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    ),

  deleteReview: (id: string) =>
    apiFetch<{ status: "ok"; id: string; message: string }>(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    ),

  exportCsv: async (
    type: "transactions" | "appointments" | "users"
  ): Promise<void> => {
    const token = getStoredToken();
    const headers = new Headers();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(
      `${API_BASE_URL}/api/admin/export?type=${encodeURIComponent(type)}`,
      {
        method: "GET",
        credentials: "include",
        headers,
      }
    );

    if (!response.ok) {
      const errData = (await response.json().catch(() => null)) as unknown;
      const parsed = parseServerError(errData, "Unable to export CSV file.");
      throw new ApiError(
        parsed.message,
        response.status,
        parsed.code,
        parsed.requestId
      );
    }

    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const match = /filename="([^"]+)"/i.exec(disposition);
    const filename =
      match?.[1] || `safecare-${type}-${new Date().toISOString().slice(0, 10)}.csv`;

    const blobUrl = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(blobUrl);
  },
};

export const recordApi = {
  upload: (payload: {
    file: File;
    title: string;
    category: string;
    notes?: string;
  }) => {
    const formData = new FormData();
    formData.append("file", payload.file);
    formData.append("title", payload.title);
    formData.append("category", payload.category);
    if (payload.notes?.trim()) {
      formData.append("notes", payload.notes.trim());
    }
    return apiFetch<SingleMedicalRecordResponse>("/api/records", {
      method: "POST",
      body: formData,
    });
  },

  mine: () =>
    apiFetch<MedicalRecordsResponse>("/api/records/mine", {
      method: "GET",
    }),

  forPatient: (patientId: string) =>
    apiFetch<MedicalRecordsResponse>(
      `/api/records/patient/${encodeURIComponent(patientId)}`,
      {
        method: "GET",
      }
    ),

  remove: (id: string) =>
    apiFetch<{ status: "ok"; id: string; message: string }>(
      `/api/records/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    ),
};

export const aiApi = {
  chat: (message: string, history?: AiChatHistoryItem[]) =>
    apiFetch<AiChatResponse>("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify({
        message,
        ...(history && history.length > 0 ? { history } : {}),
      }),
    }),

  specialists: async (specialty: string): Promise<AiSpecialistsResponse> => {
    const res = await apiFetch<AiSpecialistsResponse>(
      `/api/ai/specialists?specialty=${encodeURIComponent(specialty)}`,
      {
        method: "GET",
      }
    );
    return {
      status: "ok",
      specialty: res?.specialty || specialty,
      doctors: normalizeDoctorsList(res?.doctors),
    };
  },
};

export const wishlistApi = {
  list: async (): Promise<WishlistResponse> => {
    const res = await apiFetch<WishlistResponse>("/api/wishlist", {
      method: "GET",
    });
    return {
      status: "ok",
      doctors: normalizeDoctorsList(res?.doctors),
    };
  },

  add: (doctorId: string) =>
    apiFetch<{ status: "ok"; message: string; doctor?: Doctor }>(
      `/api/wishlist/${encodeURIComponent(doctorId)}`,
      {
        method: "POST",
      }
    ),

  remove: (doctorId: string) =>
    apiFetch<{ status: "ok"; message: string; doctorId: string }>(
      `/api/wishlist/${encodeURIComponent(doctorId)}`,
      {
        method: "DELETE",
      }
    ),
};

export const reviewApi = {
  create: (payload: CreateReviewPayload) =>
    apiFetch<CreateReviewResponse>("/api/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  publicList: (params?: { page?: number; pageSize?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    return apiFetch<PublicReviewsResponse>(
      `/api/reviews/public${qs ? `?${qs}` : ""}`,
      {
        method: "GET",
      }
    );
  },
};

export const analyticsApi = {
  public: () =>
    apiFetch<PublicAnalyticsResponse>("/api/analytics/public", {
      method: "GET",
    }),
};

export const settingsApi = {
  public: () =>
    apiFetch<PublicSiteSettingsResponse>("/api/settings/public", {
      method: "GET",
    }),
};

export const contactApi = {
  submit: (payload: CreateContactPayload) =>
    apiFetch<CreateContactResponse>("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const notificationApi = {
  list: async (limit = 20): Promise<NotificationsResponse> => {
    const res = await apiFetch<NotificationsResponse>(
      `/api/notifications?limit=${encodeURIComponent(String(limit))}`,
      { method: "GET" }
    );
    return {
      status: "ok",
      unreadCount: typeof res?.unreadCount === "number" ? res.unreadCount : 0,
      notifications: Array.isArray(res?.notifications) ? res.notifications : [],
    };
  },

  markRead: (id: string) =>
    apiFetch<{ status: "ok"; notification: NotificationItem }>(
      `/api/notifications/${encodeURIComponent(id)}/read`,
      { method: "PATCH" }
    ),

  markAllRead: () =>
    apiFetch<{ status: "ok"; modifiedCount: number }>(
      "/api/notifications/read-all",
      { method: "PATCH" }
    ),
};
