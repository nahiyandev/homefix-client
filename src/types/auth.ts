export type UserRole = "patient" | "operator" | "admin";
export type RegistrationRole = "patient" | "operator";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: string;
  phone?: string;
  bio?: string;
  department?: string;
  clinic?: string;
  consultationFee?: number;
  location?: string;
  licenseNumber?: string;
  isVerified?: boolean;
  rating?: number;
  totalReviews?: number;
  createdAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  profileImage?: string;
  bio?: string;
  department?: string;
  clinic?: string;
  consultationFee?: number;
  location?: string;
  licenseNumber?: string;
  isVerified: boolean;
  rating: number;
  totalReviews: number;
  createdAt: string;
}

export interface PlatformStats {
  verifiedDoctors: number;
  departmentsCount: number;
  totalReviews: number;
}

export interface AuthResponse {
  status: "ok";
  user: AuthUser;
  token: string;
}

export interface MeResponse {
  status: "ok";
  user: AuthUser;
}

export interface DoctorsResponse {
  status: "ok";
  doctors: Doctor[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FeaturedDoctorsResponse {
  status: "ok";
  doctors: Doctor[];
  stats: PlatformStats;
}

export interface SingleDoctorResponse {
  status: "ok";
  doctor: Doctor;
}

export interface AvatarUploadResponse {
  status: "ok";
  url: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: RegistrationRole;
  profileImage?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ProfileUpdatePayload {
  name?: string;
  bio?: string;
  phone?: string;
  profileImage?: string;
  department?: string;
  clinic?: string;
  consultationFee?: number;
  location?: string;
  licenseNumber?: string;
}

export interface DoctorQueryParams {
  search?: string;
  department?: string;
  minFee?: string;
  maxFee?: string;
  location?: string;
  sort?: "rating-desc" | "fee-asc" | "fee-desc";
  page?: number;
  limit?: number;
}

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export type AppointmentPaymentStatus = "Paid" | "Unpaid";

export interface AppointmentDoctorSummary {
  id: string;
  name: string;
  department?: string;
  clinic?: string;
  consultationFee?: number;
  location?: string;
  profileImage?: string;
  isVerified: boolean;
}

export interface Appointment {
  id: string;
  patient: string;
  doctor: AppointmentDoctorSummary | null;
  date: string;
  slotTime: string;
  status: AppointmentStatus;
  paymentStatus: AppointmentPaymentStatus;
  transactionId?: string;
  consultationFee: number;
  createdAt: string;
}

export interface AppointmentsResponse {
  status: "ok";
  appointments: Appointment[];
}

export interface SingleAppointmentResponse {
  status: "ok";
  appointment: Appointment;
}

export type TransactionStatus = "Paid" | "Unpaid" | "Failed";

export interface Transaction {
  id: string;
  appointment?: string;
  amount: number;
  method: string;
  transactionId: string;
  status: TransactionStatus;
  date: string;
  createdAt: string;
}

export interface TransactionsResponse {
  status: "ok";
  transactions: Transaction[];
}
