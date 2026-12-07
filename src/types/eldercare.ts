/**
 * Shared TypeScript types for Eldercare API v1 (F01–F10).
 * These types mirror the backend contract at /api/v1/**.
 */

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PagedData<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export type Severity = 'HIGH' | 'MEDIUM' | 'LOW';
export type AlertType = 'VITAL_SIGN' | 'MEDICATION' | 'INCIDENT' | 'HEALTH' | 'SYSTEM';
export type AlertStatus = 'UNREAD' | 'READ' | 'RESOLVED';

export interface Role {
  id: number;
  name: string;
  description?: string | null;
}

export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string | null;
  active: boolean;
  roles: Role[];
  createdAt?: string | null;
}

/* ------------------------------------------------------------------ */
/* F05 — Auth / 2FA                                                    */
/* ------------------------------------------------------------------ */

export interface AuthResponse {
  accessToken: string | null;
  refreshToken: string | null;
  tokenType: 'Bearer' | string;
  expiresIn: number;
  requiresTwoFactor: boolean;
  twoFactorChallengeToken?: string | null;
  user: User;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  phone?: string;
  fullName?: string;
}

export type TwoFactorMethod = 'EMAIL' | 'TOTP';

export interface TwoFactorSetup {
  userId: number;
  method: TwoFactorMethod | string;
  enabled: boolean;
  secret?: string | null;
  otpauthUrl?: string | null;
  qrCodeUrl?: string | null;
  otpSentTo?: string | null;
  expiresAt?: string | null;
}

export interface TwoFactorEnableRequest {
  password: string;
  method: TwoFactorMethod;
  userId?: number;
}

export interface TwoFactorVerifyRequest {
  otp: string;
  userId?: number;
  challengeToken?: string;
}

export interface TwoFactorDisableRequest {
  password: string;
  otp: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

/* ------------------------------------------------------------------ */
/* F01 — Alerts                                                        */
/* ------------------------------------------------------------------ */

export interface Alert {
  id: number;
  type: AlertType;
  severity: Severity;
  severityLabel: string;
  status: AlertStatus;
  title: string;
  message: string;
  elderlyId?: number | null;
  elderlyName?: string | null;
  familyUserId?: number | null;
  sourceType?: string | null;
  sourceId?: number | null;
  targetUserId?: number | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  readAt?: string | null;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
}

export interface AlertQuery {
  elderlyId?: number;
  severity?: Severity;
  status?: AlertStatus;
  type?: AlertType;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
  sort?: string;
}

/* ------------------------------------------------------------------ */
/* F02 — Calendar                                                      */
/* ------------------------------------------------------------------ */

export type CalendarEventType = 'CARE_SCHEDULE' | 'CARE_TASK' | 'MEDICATION';

export interface CalendarEvent {
  id: string;
  type: CalendarEventType | string;
  sourceId: number;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  caregiverId?: number | null;
  caregiverName?: string | null;
  elderlyId?: number | null;
  elderlyName?: string | null;
  status: string;
  color?: string | null;
  editable: boolean;
  note?: string | null;
}

export interface CalendarEventCreate {
  type: CalendarEventType | string;
  elderlyId: number;
  caregiverId?: number | null;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  title?: string;
  notes?: string;
  scheduleId?: number | null;
  taskType?: string | null;
}

export interface CalendarEventUpdate {
  caregiverId?: number | null;
  scheduledDate?: string;
  startTime?: string;
  endTime?: string;
  title?: string;
  notes?: string;
  status?: string;
  taskType?: string;
  scheduleId?: number | null;
}

export interface CalendarQuery {
  start: string;
  end: string;
  caregiverId?: number;
  elderlyId?: number;
  types?: string;
}

export interface AvailabilityQuery {
  caregiverId: number;
  start: string;
  end: string;
  excludeId?: number;
}

/* ------------------------------------------------------------------ */
/* F03 — Medication adherence                                          */
/* ------------------------------------------------------------------ */

export type AdherenceStatus = 'PENDING' | 'TAKEN' | 'LATE' | 'MISSED' | 'SKIPPED';

export interface MedicationAdherence {
  scheduleId: number;
  elderlyId: number;
  medicationId?: number | null;
  medicationName: string;
  date: string;
  timeToTake: string;
  dosage?: string | null;
  status: AdherenceStatus;
  confirmedAt?: string | null;
  confirmedBy?: string | null;
  note?: string | null;
  minutesLate?: number | null;
  reminderSentAt?: string | null;
}

export interface MedicationConfirmRequest {
  status?: AdherenceStatus;
  note?: string;
  confirmedAt?: string;
}

export type AdherencePeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface AdherenceReport {
  elderlyId: number;
  elderlyName: string;
  period: AdherencePeriod | string;
  from: string;
  to: string;
  totalScheduled: number;
  taken: number;
  late: number;
  missed: number;
  pending: number;
  adherenceRate: number;
  onTimeRate: number;
  consecutiveMissed: number;
  alertRequired: boolean;
}

export type ReminderChannel = 'IN_APP' | 'EMAIL' | 'SMS' | 'PUSH';

export interface ReminderRequest {
  scheduleId?: number;
  elderlyId?: number;
  channel: ReminderChannel;
  message?: string;
}

/* ------------------------------------------------------------------ */
/* F04 — Payments / invoices / debt                                    */
/* ------------------------------------------------------------------ */

export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'CARD' | 'MOMO' | 'ZALOPAY' | 'VNPAY' | string;
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | string;

export interface PaymentItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface PaymentCreateRequest {
  elderlyId: number;
  servicePackageId?: number | null;
  amount: number;
  method: PaymentMethod;
  description?: string;
  items?: PaymentItemInput[];
}

export interface Payment {
  id: number;
  paymentCode?: string | null;
  elderlyId: number;
  elderlyName: string;
  amount: number;
  currency?: string | null;
  method: PaymentMethod;
  status: PaymentStatus;
  gateway?: string | null;
  gatewayTxnId?: string | null;
  gatewayTxnRef?: string | null;
  paymentUrl?: string | null;
  qrCodeUrl?: string | null;
  expiresAt?: string | null;
  paymentDate?: string | null;
  paidAt?: string | null;
  description?: string | null;
  invoiceId?: number | null;
}

export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'CANCELLED' | 'REFUNDED' | string;

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  servicePackageId?: number | null;
}

export interface Invoice {
  id: number;
  invoiceNo: string;
  paymentId: number;
  elderlyId: number;
  elderlyName: string;
  issuedDate: string;
  dueDate: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  pdfFileUrl?: string | null;
  pdfGeneratedAt?: string | null;
  digitalSignature?: string | null;
  description?: string | null;
}

export interface InvoiceQuery {
  elderlyId?: number;
  status?: InvoiceStatus;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
}

export interface DebtSummary {
  elderlyId: number;
  totalBilled: number;
  totalPaid: number;
  totalOutstanding: number;
  overdueAmount: number;
  invoiceCount: number;
  unpaidInvoiceCount: number;
  lastPaymentDate?: string | null;
}

/* ------------------------------------------------------------------ */
/* F06 — Care plan proposals                                           */
/* ------------------------------------------------------------------ */

export interface CarePlanProposal {
  proposalId: string;
  category: string;
  title: string;
  description: string;
  frequency?: string | null;
  priority: Severity;
  severityLabel: string;
  rationale: string;
  sourceType: string;
  sourceId?: number | null;
}

export interface CarePlanApproveRequest {
  selectedProposalIds: string[];
  notes?: string;
  startDate?: string;
  endDate?: string;
}

export interface CarePlanItem {
  id: number;
  category: string;
  title: string;
  description?: string | null;
  frequency?: string | null;
  priority?: Severity | string | null;
  severityLabel?: string | null;
  status: string;
  sourceProposalId?: string | null;
  createdAt?: string | null;
}

export interface CarePlanDetail {
  id: number;
  elderlyId: number;
  elderlyName: string;
  title: string;
  description?: string | null;
  goals?: string | null;
  instructions?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  reviewDate?: string | null;
  riskLevel?: string | null;
  dependencyLevel?: string | null;
  notes?: string | null;
  status: string;
  createdBy?: string | null;
  items: CarePlanItem[];
}

/* ------------------------------------------------------------------ */
/* F07 — Family & electronic consent                                   */
/* ------------------------------------------------------------------ */

export interface ElderlySummary {
  id: number;
  code: string;
  fullName: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  status?: string | null;
  familyUserId?: number | null;
}

export type FamilyRequestType =
  | 'SERVICE_CHANGE'
  | 'SHIFT_INCREASE'
  | 'SHIFT_DECREASE'
  | 'FEEDBACK'
  | 'OTHER';

export type FamilyRequestStatus = 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface FamilyRequest {
  id: number;
  elderlyId: number;
  elderlyName: string;
  requestedByUserId: number;
  type: FamilyRequestType | string;
  title: string;
  content: string;
  desiredDate?: string | null;
  status: FamilyRequestStatus | string;
  responseNote?: string | null;
  respondedBy?: string | null;
  respondedAt?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface FamilyRequestCreate {
  elderlyId: number;
  type: FamilyRequestType | string;
  title: string;
  content: string;
  desiredDate?: string;
}

export interface FamilyRequestRespond {
  status: 'APPROVED' | 'REJECTED';
  responseNote?: string;
}

export interface FamilyRequestSummary {
  pending: number;
  inReview: number;
  approved: number;
  rejected: number;
  cancelled: number;
  total: number;
}

export type ConsentType =
  | 'CARE_PLAN_CHANGE'
  | 'SERVICE_TERMS'
  | 'DATA_SHARING'
  | 'MEDICAL_TREATMENT'
  | 'OTHER';

export type ConsentStatus = 'PENDING' | 'SIGNED' | 'EXPIRED' | 'REVOKED';

export interface ElectronicConsent {
  id: number;
  elderlyId: number;
  elderlyName: string;
  carePlanId?: number | null;
  consentType: ConsentType | string;
  title: string;
  contentSnapshot: string;
  version: number;
  status: ConsentStatus | string;
  requestedBy: string;
  signedByUserId?: number | null;
  signedName?: string | null;
  signatureMethod?: 'OTP' | 'CLICK' | string | null;
  signatureHash?: string | null;
  expiresAt?: string | null;
  signedAt?: string | null;
  revokedAt?: string | null;
  createdAt: string;
  otpSentTo?: string | null;
}

export interface ElectronicConsentCreate {
  elderlyId: number;
  carePlanId?: number | null;
  consentType: ConsentType | string;
  title: string;
  content: string;
  expiresAt?: string;
  requireOtp?: boolean;
}

export interface ElectronicConsentSign {
  otp: string;
  signedName?: string;
}

/* ------------------------------------------------------------------ */
/* F08 — Reports                                                       */
/* ------------------------------------------------------------------ */

export interface LabelValue {
  label: string;
  value: number;
}

export interface RevenueMonth {
  month: string;
  total: number;
}

export interface CaregiverPerformance {
  caregiverId: number;
  name: string;
  shifts: number;
  completionRate: number;
}

export interface ReportTotals {
  elderly: number;
  caregivers: number;
  careSchedules: number;
  revenue: number;
  outstanding: number;
  incidents: number;
}

export interface ReportOverview {
  from: string;
  to: string;
  totals: ReportTotals;
  elderlyByStatus: LabelValue[];
  revenueByMonth: RevenueMonth[];
  incidentsBySeverity: LabelValue[];
  shiftCompletionRate: number;
  taskCompletionRate: number;
  medicationAdherenceRate: number;
  caregiverPerformance: CaregiverPerformance[];
  generatedAt: string;
}

export type ReportSection =
  | 'KPI'
  | 'ELDERLY_STATUS'
  | 'REVENUE'
  | 'INCIDENT'
  | 'SHIFT_COMPLETION'
  | 'ADHERENCE';

export interface ReportExportRequest {
  fromDate: string;
  toDate: string;
  elderlyId?: number;
  caregiverId?: number;
  title?: string;
  sections?: ReportSection[];
  sendEmailTo?: string[];
}

export interface ReportFile {
  jobId: number;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  status: string;
  createdAt: string;
}

export interface ReportJob {
  id: number;
  type: string;
  status: string;
  paramsJson?: string | null;
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  errorMessage?: string | null;
  requestedBy?: string | null;
  createdAt: string;
  completedAt?: string | null;
}

export type ReportFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface ReportSchedule {
  id: number;
  name: string;
  frequency: ReportFrequency | string;
  dayOfWeek?: number | null;
  dayOfMonth?: number | null;
  timeOfDay?: string | null;
  recipients: string[];
  sections?: string[] | null;
  enabled: boolean;
  lastRunAt?: string | null;
  nextRunAt?: string | null;
  createdBy?: string | null;
  createdAt?: string | null;
}

export interface ReportScheduleCreate {
  name: string;
  frequency: ReportFrequency | string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  timeOfDay?: string;
  recipients: string[];
  sections?: ReportSection[];
  enabled?: boolean;
}

/* ------------------------------------------------------------------ */
/* F09 — Drug interactions                                             */
/* ------------------------------------------------------------------ */

export interface DosageInput {
  medicationId: number;
  singleDose?: number;
  dailyDose?: number;
}

export interface DrugInteractionCheckRequest {
  elderlyId: number;
  medicationIds?: number[];
  dosages?: DosageInput[];
}

export interface DrugInteractionItem {
  medicationAId: number;
  medicationAName: string;
  medicationBId: number;
  medicationBName: string;
  severity: 'MAJOR' | 'MODERATE' | 'MINOR' | string;
  description: string;
  recommendation: string;
}

export interface DuplicateWarning {
  medicationIds: number[];
  reason: string;
}

export interface DosageWarning {
  medicationId: number;
  message: string;
}

export interface DrugInteractionCheck {
  elderlyId: number;
  safe: boolean;
  requiresReview: boolean;
  overallSeverity: 'MAJOR' | 'MODERATE' | 'MINOR' | 'NONE' | string;
  checkedMedicationIds: number[];
  currentMedicationIds: number[];
  interactions: DrugInteractionItem[];
  duplicates: DuplicateWarning[];
  dosageWarnings: DosageWarning[];
  alertsCreated: number;
}

export interface MedicationAlert {
  id: number;
  elderlyId: number;
  medicationId?: number | null;
  medicationName?: string | null;
  relatedMedicationId?: number | null;
  relatedMedicationName?: string | null;
  type: 'INTERACTION' | 'DUPLICATE' | 'DOSAGE' | string;
  severity: string;
  message: string;
  status: string;
  createdAt: string;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
}

export interface DrugInteraction {
  id: number;
  medicationAId?: number | null;
  medicationAName: string;
  medicationBId?: number | null;
  medicationBName: string;
  severity: string;
  description: string;
  recommendation: string;
  evidenceLevel?: string | null;
  source?: string | null;
  active?: boolean;
}

/* ------------------------------------------------------------------ */
/* F10 — Vital signs & thresholds                                      */
/* ------------------------------------------------------------------ */

export interface VitalSignThreshold {
  elderlyId?: number | null;
  isDefault: boolean;
  systolicMin?: number | null;
  systolicMax?: number | null;
  diastolicMin?: number | null;
  diastolicMax?: number | null;
  heartRateMin?: number | null;
  heartRateMax?: number | null;
  temperatureMin?: number | null;
  temperatureMax?: number | null;
  oxygenMin?: number | null;
  bloodSugarMin?: number | null;
  bloodSugarMax?: number | null;
  weightMin?: number | null;
  weightMax?: number | null;
  updatedBy?: string | null;
  updatedAt?: string | null;
}

export type VitalSignThresholdUpdate = Partial<
  Omit<VitalSignThreshold, 'elderlyId' | 'isDefault' | 'updatedBy' | 'updatedAt'>
>;

export interface VitalSign {
  id: number;
  elderlyId: number;
  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;
  heartRate?: number | null;
  temperature?: number | null;
  oxygenSaturation?: number | null;
  bloodSugar?: number | null;
  weight?: number | null;
  recordedAt: string;
  notes?: string | null;
  abnormal?: boolean | null;
  abnormalDetails?: string | null;
}

export interface VitalSignCreate {
  elderlyId: number;
  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;
  heartRate?: number | null;
  temperature?: number | null;
  oxygenSaturation?: number | null;
  bloodSugar?: number | null;
  weight?: number | null;
  recordedAt: string;
  notes?: string;
}
