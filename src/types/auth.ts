export type UserRole = "Customer" | "operator" | "admin";
export type RegistrationRole = "Customer" | "operator";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: string;
  phone?: string;
  bio?: string;
  category?: string;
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

export interface Provider {
  id: string;
  name: string;
  profileImage?: string;
  bio?: string;
  category?: string;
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
  verifiedProviders: number;
  categoriesCount: number;
  completedBookings?: number;
  totalReviews: number;
}

export interface PublicAnalytics {
  verifiedProviders: number;
  categoriesCount: number;
  completedBookings: number;
  totalReviews: number;
  averageRating?: number | null;
}

export interface PublicAnalyticsResponse {
  status: "ok";
  analytics: PublicAnalytics;
}

export interface CategorySummary {
  id: string;
  name: string;
  description?: string;
  ProviderCount: number;
  createdAt?: string;
}

export interface CategoriesResponse {
  status: "ok";
  categories: CategorySummary[];
}

export interface SingleCategoryResponse {
  status: "ok";
  category: CategorySummary;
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

export type ProvidersResponse = PaginatedResponse<Provider>;

export interface FeaturedProvidersResponse {
  status: "ok";
  Providers: Provider[];
  stats?: PlatformStats;
  availableProvidersNow?: number;
  liveProvider?: Provider | null;
  liveProviders?: Provider[];
}

export interface SingleProviderResponse {
  status: "ok";
  Provider: Provider;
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
  category?: string;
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
  category?: string;
  clinic?: string;
  consultationFee?: number;
  location?: string;
  licenseNumber?: string;
  experienceYears?: number | "";
}

export interface ProviderQueryParams {
  search?: string;
  category?: string;
  minFee?: string;
  maxFee?: string;
  location?: string;
  sort?: "rating-desc" | "fee-asc" | "fee-desc" | "createdAt-desc";
  page?: number;
  pageSize?: number;
}

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "In-Progress"
  | "Completed"
  | "Cancelled";

export type AttendanceStatus = "Not Marked" | "Present" | "Absent";

export type BookingPaymentStatus =
  | "Paid"
  | "Unpaid"
  | "Failed"
  | "Cancelled";

export interface BookingProviderSummary {
  id: string;
  name: string;
  category?: string;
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

export interface ServicePackage {
  id: string;
  Provider: string;
  name: string;
  description: string;
  price: number;
  includedItems: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface BookingServicePackage {
  packageId?: string;
  name: string;
  price: number;
  includedItems: string[];
}

export interface PackagesResponse {
  status: "ok";
  packages: ServicePackage[];
}

export interface SinglePackageResponse {
  status: "ok";
  package: ServicePackage;
}

export interface Booking {
  id: string;
  Customer: string;
  Provider: BookingProviderSummary | null;
  slot?: string;
  servicePackage?: BookingServicePackage;
  date: string;
  slotTime: string;
  consultationMode?: SlotMode;
  contactPhone?: string;
  reason?: string;
  medicalHistory?: string;
  meetingLink?: string;
  status: BookingStatus;
  attendance?: AttendanceStatus;
  paymentStatus: BookingPaymentStatus;
  transactionId?: string;
  consultationFee: number;
  holdExpiresAt?: string;
  hasReviewed?: boolean;
  latestMfsPayment?: LatestMfsPayment;
  createdAt: string;
}

export interface PublicProviderSlot {
  id: string;
  Provider: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: SlotMode;
  isBooked: boolean;
  booked: boolean;
}

export interface ProviderPublicSlotsResponse {
  status: "ok";
  availableDates: string[];
  slots: PublicProviderSlot[];
}

export interface CreateBookingPayload {
  ProviderId: string;
  date: string;
  slotId: string;
  packageId?: string;
  contactPhone: string;
  reason: string;
  medicalHistory?: string;
}

export interface CreateBookingResponse {
  status: "ok";
  Booking: Booking;
  consultationFee: number;
}

export type PaymentGateway = "sslcommerz" | "stripe" | "bkash" | "nagad" | "rocket";

export interface InitiateMfsPaymentPayload {
  BookingId: string;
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

export type BookingsResponse = PaginatedResponse<Booking>;

export interface SingleBookingResponse {
  status: "ok";
  Booking: Booking;
}

export type TransactionStatus =
  | "Paid"
  | "Unpaid"
  | "Failed"
  | "Pending Verification"
  | "Rejected";

export interface Transaction {
  id: string;
  Booking?: string;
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
  Provider: string;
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

export interface BookingCustomerSummary {
  id: string;
  name: string;
  phone?: string;
  profileImage?: string;
}

export interface ProviderBooking {
  id: string;
  Provider: string;
  Customer: BookingCustomerSummary | null;
  servicePackage?: BookingServicePackage;
  date: string;
  slotTime: string;
  consultationMode?: SlotMode;
  contactPhone?: string;
  reason?: string;
  medicalHistory?: string;
  meetingLink?: string;
  status: BookingStatus;
  attendance?: AttendanceStatus;
  paymentStatus: BookingPaymentStatus;
  transactionId?: string;
  consultationFee: number;
  holdExpiresAt?: string;
  createdAt: string;
}

export type ProviderBookingsResponse = PaginatedResponse<ProviderBooking>;

export interface SingleProviderBookingResponse {
  status: "ok";
  Booking: ProviderBooking;
}

export interface DailyMetricPoint {
  date: string;
  Bookings: number;
  revenue: number;
}

export interface ProviderRecentReview {
  id: string;
  CustomerName: string;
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
  totalBookings: number;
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
  totalCustomers: number;
  dailySeries30d?: DailyMetricPoint[];
  recentReviews?: ProviderRecentReview[];
  dailyBreakdown: OperatorDailyRevenue[];
}

export interface OperatorAnalyticsResponse {
  status: "ok";
  analytics: OperatorAnalytics;
}

export interface SpecialtyMetric {
  category: string;
  count: number;
}

export interface SpecialtyProviderCount {
  category: string;
  ProviderCount: number;
}

export interface AdminAnalytics {
  totalUsers: number;
  usersByRole: Record<UserRole, number>;
  totalProviders?: number;
  totalVerifiedProviders: number;
  pendingVerifications: number;
  unpaidBookings?: number;
  totalBookings: number;
  activeBookings: number;
  totalRevenue: number;
  totalPaidRevenue?: number;
  completedRevenue?: number;
  topSpecialties: SpecialtyMetric[];
  specialtiesByProviderCount?: SpecialtyProviderCount[];
  dailySeries30d?: DailyMetricPoint[];
}

export interface AdminAnalyticsResponse {
  status: "ok";
  analytics: AdminAnalytics;
}

export interface PendingProvider {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  category?: string;
  clinic?: string;
  location?: string;
  licenseNumber?: string;
  licenseDocumentUrl?: string;
  bio?: string;
  consultationFee?: number;
  isVerified: boolean;
  createdAt: string;
}

export type PendingProvidersResponse = PaginatedResponse<PendingProvider>;

export type AdminUsersResponse = PaginatedResponse<AuthUser>;

export interface AdminTransaction {
  id: string;
  Booking?: string;
  CustomerName: string;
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

export interface AdminBooking {
  id: string;
  Customer: {
    id: string;
    name: string;
    email?: string;
  } | null;
  Provider: {
    id: string;
    name: string;
    category?: string;
    clinic?: string;
  } | null;
  date: string;
  slotTime: string;
  consultationFee: number;
  paymentStatus: BookingPaymentStatus;
  status: BookingStatus;
  transactionId?: string;
  createdAt: string;
}

export type AdminBookingsResponse = PaginatedResponse<AdminBooking>;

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
  Providers: Provider[];
}

export interface WishlistResponse {
  status: "ok";
  Providers: Provider[];
}

export interface ProviderReview {
  id: string;
  Booking: string;
  CustomerName: string;
  rating: number;
  feedback: string;
  createdAt: string;
}

export interface ProviderReviewsResponse {
  status: "ok";
  averageRating: number | null;
  reviewCount: number;
  reviews: ProviderReview[];
}

export interface PublicReview {
  id: string;
  CustomerName: string;
  ProviderName: string;
  category: string;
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
  BookingId: string;
  rating: number;
  feedback: string;
}

export interface CreateReviewResponse {
  status: "ok";
  review: {
    id: string;
    Booking: string;
    Provider: string;
    CustomerName: string;
    rating: number;
    feedback: string;
    createdAt: string;
  };
  ProviderRating: {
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
  | "Provider_verified"
  | "Booking_updated";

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

export type RecordCategory = "Report" | "Receipt" | "Warranty" | "Other";

export interface MedicalRecord {
  id: string;
  Customer: string;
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

export interface ProviderAvailabilityResponse {
  status: "ok";
  month: string;
  days: Record<string, AvailabilityDaySummary>;
}

export interface ProviderPerformanceRow {
  id: string;
  name: string;
  email: string;
  category?: string;
  clinic?: string;
  profileImage?: string;
  isVerified: boolean;
  totalBookings: number;
  completedCount: number;
  totalCustomers: number;
  totalRevenue: number;
  averageRating: number | null;
  reviewCount: number;
}

export interface AdminProviderPerformanceResponse {
  status: "ok";
  Providers: ProviderPerformanceRow[];
}

export type ReviewModerationStatus = "pending" | "approved" | "rejected";

export interface AdminReviewItem {
  id: string;
  Booking: string;
  CustomerName: string;
  ProviderName: string;
  category: string;
  rating: number;
  feedback: string;
  status: ReviewModerationStatus;
  moderationStatus: ReviewModerationStatus;
  createdAt: string;
}

export type AdminReviewsResponse = PaginatedResponse<AdminReviewItem>;
