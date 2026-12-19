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
  licenseDocumentUrl?: string;
  experienceYears?: number;
  isVerified?: boolean;
  rejectionReason?: string;
  isSuspended?: boolean;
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
  experienceYears?: number;
  isVerified: boolean;
  averageRating: number | null;
  reviewCount: number;
  availableToday?: boolean;
  availableSlotsToday?: number;
  nextSlotTimeToday?: string;
  createdAt: string;
}

export interface PlatformStats {
  verifiedDoctors: number;
  departmentsCount: number;
  completedAppointments?: number;
  totalReviews: number;
}

export interface PublicAnalytics {
  verifiedDoctors: number;
  departmentsCount: number;
  completedAppointments: number;
  totalReviews: number;
  averageRating?: number | null;
}

export interface PublicAnalyticsResponse {
  status: "ok";
  analytics: PublicAnalytics;
}

export interface DepartmentSummary {
  id: string;
  name: string;
  description?: string;
  doctorCount: number;
  createdAt?: string;
}

export interface DepartmentsResponse {
  status: "ok";
  departments: DepartmentSummary[];
}

export interface SingleDepartmentResponse {
  status: "ok";
  department: DepartmentSummary;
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

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
}

export interface PaginatedResponse<T> {
  status: "ok";
  data: T[];
  pagination: PaginationMeta;
}

export type DoctorsResponse = PaginatedResponse<Doctor>;

export interface FeaturedDoctorsResponse {
  status: "ok";
  doctors: Doctor[];
  stats?: PlatformStats;
  availableDoctorsNow?: number;
  liveDoctor?: Doctor | null;
  liveDoctors?: Doctor[];
}

export interface SingleDoctorResponse {
  status: "ok";
  doctor: Doctor;
}

export interface AvatarUploadResponse {
  status: "ok";
  url: string;
}

export interface LicenseUploadResponse {
  status: "ok";
  url: string;
  mimeType?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: RegistrationRole;
  profileImage?: string;
  department?: string;
  consultationFee?: number;
  clinic?: string;
  location?: string;
  licenseNumber?: string;
  licenseDocumentUrl?: string;
  experienceYears?: number;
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
  experienceYears?: number | "";
}

export interface DoctorQueryParams {
  search?: string;
  department?: string;
  minFee?: string;
  maxFee?: string;
  location?: string;
  sort?: "rating-desc" | "fee-asc" | "fee-desc" | "createdAt-desc";
  page?: number;
  pageSize?: number;
}

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "In-Progress"
  | "Completed"
  | "Cancelled";

export type AttendanceStatus = "Not Marked" | "Present" | "Absent";

export type AppointmentPaymentStatus =
  | "Paid"
  | "Unpaid"
  | "Failed"
  | "Cancelled";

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

export type MfsGateway = "bkash" | "nagad" | "rocket";
export type MfsStatus = "pending" | "verified" | "rejected";

export interface LatestMfsPayment {
  id: string;
  gateway: MfsGateway;
  mfsTransactionId?: string;
  mfsSenderNumber?: string;
  mfsStatus?: MfsStatus;
  mfsRejectReason?: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patient: string;
  doctor: AppointmentDoctorSummary | null;
  slot?: string;
  date: string;
  slotTime: string;
  consultationMode?: SlotMode;
  contactPhone?: string;
  reason?: string;
  medicalHistory?: string;
  meetingLink?: string;
  status: AppointmentStatus;
  attendance?: AttendanceStatus;
  paymentStatus: AppointmentPaymentStatus;
  transactionId?: string;
  consultationFee: number;
  holdExpiresAt?: string;
  hasReviewed?: boolean;
  latestMfsPayment?: LatestMfsPayment;
  createdAt: string;
}

export interface PublicDoctorSlot {
  id: string;
  doctor: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: SlotMode;
  isBooked: boolean;
  booked: boolean;
}

export interface DoctorPublicSlotsResponse {
  status: "ok";
  availableDates: string[];
  slots: PublicDoctorSlot[];
}

export interface CreateAppointmentPayload {
  doctorId: string;
  date: string;
  slotId: string;
  contactPhone: string;
  reason: string;
  medicalHistory?: string;
}

export interface CreateAppointmentResponse {
  status: "ok";
  appointment: Appointment;
  consultationFee: number;
}

export type PaymentGateway = "sslcommerz" | "stripe" | "bkash" | "nagad" | "rocket";

export interface InitiateMfsPaymentPayload {
  appointmentId: string;
  gateway: MfsGateway;
  trxId: string;
  senderNumber: string;
}

export interface VerifyMfsPaymentPayload {
  action: "approve" | "reject";
  reason?: string;
}

export interface InitiatePaymentResponse {
  status: "ok";
  gateway?: PaymentGateway;
  gatewayUrl: string;
  GatewayPageURL: string;
  transactionId: string;
}

export type AppointmentsResponse = PaginatedResponse<Appointment>;

export interface SingleAppointmentResponse {
  status: "ok";
  appointment: Appointment;
}

export type TransactionStatus =
  | "Paid"
  | "Unpaid"
  | "Failed"
  | "Pending Verification"
  | "Rejected";

export interface Transaction {
  id: string;
  appointment?: string;
  amount: number;
  method: string;
  gateway?: PaymentGateway;
  transactionId: string;
  cardLast4?: string;
  mfsTransactionId?: string;
  mfsSenderNumber?: string;
  mfsStatus?: MfsStatus;
  mfsVerifiedAt?: string;
  mfsRejectReason?: string;
  status: TransactionStatus;
  date: string;
  createdAt: string;
}

export interface AdvisorItem {
  name: string;
  title: string;
  imageUrl?: string;
}

export interface SiteSettings {
  officeAddress: string;
  officePhone: string;
  supportPhone?: string;
  officeEmail: string;
  bkashNumber?: string;
  nagadNumber?: string;
  rocketNumber?: string;
  xUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  advisors?: AdvisorItem[];
  partnerCenters?: string[];
  updatedAt?: string;
}

export interface PublicSiteSettings {
  officeAddress?: string;
  officePhone?: string;
  supportPhone?: string;
  officeEmail?: string;
  bkashNumber?: string;
  nagadNumber?: string;
  rocketNumber?: string;
  xUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  advisors?: AdvisorItem[];
  partnerCenters?: string[];
}

export interface PublicSiteSettingsResponse {
  status: "ok";
  settings: PublicSiteSettings;
}

export interface SiteSettingsResponse {
  status: "ok";
  settings: SiteSettings;
}

export interface UpdateSiteSettingsPayload {
  officeAddress?: string;
  officePhone?: string;
  supportPhone?: string;
  officeEmail?: string;
  bkashNumber?: string;
  nagadNumber?: string;
  rocketNumber?: string;
  xUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  advisors?: AdvisorItem[];
  partnerCenters?: string[];
}

export interface TransactionsResponse {
  status: "ok";
  transactions: Transaction[];
}

export type SlotMode = "Online" | "Offline" | "In-Person";

export interface Slot {
  id: string;
  doctor: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: SlotMode;
  isBooked: boolean;
  createdAt: string;
}

export interface SlotsResponse {
  status: "ok";
  slots: Slot[];
}

export interface SingleSlotResponse {
  status: "ok";
  slot: Slot;
}

export interface SlotPayload {
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: SlotMode;
}

export interface MedicineItem {
  name: string;
  dosage: string;
  duration: string;
}

export interface Prescription {
  id: string;
  appointment: string;
  doctor: string;
  patient: string;
  medicines: MedicineItem[];
  advice?: string;
  createdAt: string;
}

export interface PrescriptionResponse {
  status: "ok";
  prescription: Prescription;
}

export interface AppointmentPatientSummary {
  id: string;
  name: string;
  phone?: string;
  profileImage?: string;
}

export interface DoctorAppointment {
  id: string;
  doctor: string;
  patient: AppointmentPatientSummary | null;
  date: string;
  slotTime: string;
  consultationMode?: SlotMode;
  contactPhone?: string;
  reason?: string;
  medicalHistory?: string;
  meetingLink?: string;
  status: AppointmentStatus;
  attendance?: AttendanceStatus;
  paymentStatus: AppointmentPaymentStatus;
  transactionId?: string;
  consultationFee: number;
  holdExpiresAt?: string;
  prescription: Prescription | null;
  createdAt: string;
}

export type DoctorAppointmentsResponse = PaginatedResponse<DoctorAppointment>;

export interface SingleDoctorAppointmentResponse {
  status: "ok";
  appointment: DoctorAppointment;
}

export interface DailyMetricPoint {
  date: string;
  appointments: number;
  revenue: number;
}

export interface DoctorRecentReview {
  id: string;
  patientName: string;
  rating: number;
  feedback: string;
  createdAt: string;
}

export interface OperatorDailyRevenue {
  date: string;
  revenue: number;
  consultations: number;
}

export interface OperatorAnalytics {
  totalAppointments: number;
  pendingCount?: number;
  confirmedCount: number;
  inProgressCount?: number;
  completedCount: number;
  cancelledCount?: number;
  totalRevenue: number;
  completedRevenue?: number;
  monthlyRevenue: number;
  weeklyRevenue?: number;
  monthlyPaidRevenue?: number;
  totalPaidRevenue?: number;
  averageRating: number | null;
  reviewCount: number;
  totalReviews?: number;
  totalPatients: number;
  dailySeries30d?: DailyMetricPoint[];
  recentReviews?: DoctorRecentReview[];
  dailyBreakdown: OperatorDailyRevenue[];
}

export interface OperatorAnalyticsResponse {
  status: "ok";
  analytics: OperatorAnalytics;
}

export interface SpecialtyMetric {
  department: string;
  count: number;
}

export interface SpecialtyDoctorCount {
  department: string;
  doctorCount: number;
}

export interface AdminAnalytics {
  totalUsers: number;
  usersByRole: Record<UserRole, number>;
  totalDoctors?: number;
  totalVerifiedDoctors: number;
  pendingVerifications: number;
  unpaidAppointments?: number;
  totalAppointments: number;
  activeAppointments: number;
  totalRevenue: number;
  totalPaidRevenue?: number;
  completedRevenue?: number;
  topSpecialties: SpecialtyMetric[];
  specialtiesByDoctorCount?: SpecialtyDoctorCount[];
  dailySeries30d?: DailyMetricPoint[];
}

export interface AdminAnalyticsResponse {
  status: "ok";
  analytics: AdminAnalytics;
}

export interface PendingDoctor {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  department?: string;
  clinic?: string;
  location?: string;
  licenseNumber?: string;
  licenseDocumentUrl?: string;
  bio?: string;
  consultationFee?: number;
  isVerified: boolean;
  createdAt: string;
}

export type PendingDoctorsResponse = PaginatedResponse<PendingDoctor>;

export type AdminUsersResponse = PaginatedResponse<AuthUser>;

export interface AdminTransaction {
  id: string;
  appointment?: string;
  patientName: string;
  amount: number;
  method: string;
  gateway?: PaymentGateway;
  transactionId: string;
  mfsTransactionId?: string;
  mfsSenderNumber?: string;
  mfsStatus?: MfsStatus;
  mfsVerifiedAt?: string;
  mfsRejectReason?: string;
  status: TransactionStatus;
  date: string;
  createdAt: string;
}

export type AdminTransactionsResponse = PaginatedResponse<AdminTransaction>;

export interface AdminAppointment {
  id: string;
  patient: {
    id: string;
    name: string;
    email?: string;
  } | null;
  doctor: {
    id: string;
    name: string;
    department?: string;
    clinic?: string;
  } | null;
  date: string;
  slotTime: string;
  consultationFee: number;
  paymentStatus: AppointmentPaymentStatus;
  status: AppointmentStatus;
  transactionId?: string;
  createdAt: string;
}

export type AdminAppointmentsResponse = PaginatedResponse<AdminAppointment>;

export interface AiChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export interface AiStructuredReply {
  isEmergency: boolean;
  urgentWarning?: string;
  summary: string;
  accountDetails?: string[];
  possibleAreas: string[];
  selfCare: string[];
  warningSigns: string[];
  suggestedSpecialties: string[];
  disclaimer: string;
}

export interface AiChatResponse {
  status: "ok";
  reply: AiStructuredReply;
}

export interface AiSpecialistsResponse {
  status: "ok";
  specialty: string;
  doctors: Doctor[];
}

export interface WishlistResponse {
  status: "ok";
  doctors: Doctor[];
}

export interface DoctorReview {
  id: string;
  appointment: string;
  patientName: string;
  rating: number;
  feedback: string;
  createdAt: string;
}

export interface DoctorReviewsResponse {
  status: "ok";
  averageRating: number | null;
  reviewCount: number;
  reviews: DoctorReview[];
}

export interface PublicReview {
  id: string;
  patientName: string;
  doctorName: string;
  department: string;
  rating: number;
  feedback: string;
  createdAt: string;
}

export interface PublicReviewsResponse {
  status: "ok";
  data?: PublicReview[];
  reviews: PublicReview[];
  pagination?: PaginationMeta;
}

export interface CreateReviewPayload {
  appointmentId: string;
  rating: number;
  feedback: string;
}

export interface CreateReviewResponse {
  status: "ok";
  review: {
    id: string;
    appointment: string;
    doctor: string;
    patientName: string;
    rating: number;
    feedback: string;
    createdAt: string;
  };
  doctorRating: {
    averageRating: number | null;
    reviewCount: number;
  };
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface CreateContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface CreateContactResponse {
  status: "ok";
  contact: ContactMessage;
}

export type AdminContactsResponse = PaginatedResponse<ContactMessage>;

export type NotificationType =
  | "booking_created"
  | "payment_received"
  | "doctor_verified"
  | "appointment_updated";

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsResponse {
  status: "ok";
  unreadCount: number;
  notifications: NotificationItem[];
}

export type RecordCategory = "Report" | "Prescription" | "Test Result" | "Other";

export interface MedicalRecord {
  id: string;
  patient: string;
  title: string;
  category: RecordCategory;
  fileUrl: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  notes?: string;
  createdAt: string;
}

export interface MedicalRecordsResponse {
  status: "ok";
  records: MedicalRecord[];
}

export interface SingleMedicalRecordResponse {
  status: "ok";
  record: MedicalRecord;
}

export interface AvailabilityDaySummary {
  free: number;
  booked: number;
  total: number;
}

export interface DoctorAvailabilityResponse {
  status: "ok";
  month: string;
  days: Record<string, AvailabilityDaySummary>;
}

export interface DoctorPerformanceRow {
  id: string;
  name: string;
  email: string;
  department?: string;
  clinic?: string;
  profileImage?: string;
  isVerified: boolean;
  totalAppointments: number;
  completedCount: number;
  totalPatients: number;
  totalRevenue: number;
  averageRating: number | null;
  reviewCount: number;
}

export interface AdminDoctorPerformanceResponse {
  status: "ok";
  doctors: DoctorPerformanceRow[];
}

export type ReviewModerationStatus = "pending" | "approved" | "rejected";

export interface AdminReviewItem {
  id: string;
  appointment: string;
  patientName: string;
  doctorName: string;
  department: string;
  rating: number;
  feedback: string;
  status: ReviewModerationStatus;
  moderationStatus: ReviewModerationStatus;
  createdAt: string;
}

export type AdminReviewsResponse = PaginatedResponse<AdminReviewItem>;
