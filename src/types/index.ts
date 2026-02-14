// ============================================
// USER TYPES
// ============================================

export enum UserRole {
  ADMIN = 'ADMIN',
  DOCTOR = 'DOCTOR',
  PATIENT = 'PATIENT',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
  PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
}

export interface User {
  id: string;
  email: string;
  emailVerified: Date | null;
  name: string | null;
  image: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date | null;
  deletedAt: Date | null;
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
}

export interface Doctor extends User {
  id: string;
  userId: string;
  licenseNumber: string | null;
  specialization: string | null;
  institution: string | null;
  yearsOfExperience: number | null;
  bio: string | null;
  phone: string | null;
  officeAddress: string | null;
  isAvailable: boolean;
  consultationFee: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Patient extends User {
  id: string;
  userId: string;
  dateOfBirth: Date | null;
  gender: Gender | null;
  bloodType: string | null;
  phone: string | null;
  address: string | null;
  emergencyContact: string | null;
  allergies: string | null;
  currentMedications: string | null;
  medicalHistory: string | null;
  insuranceProvider: string | null;
  insuranceNumber: string | null;
  preferredLanguage: string;
  timezone: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// PATIENT TYPES
// ============================================

export enum PatientStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  CRITICAL = 'CRITICAL',
  PENDING = 'PENDING',
}

export interface PatientSummary {
  id: string;
  userId: string;
  name: string | null;
  email: string;
  status: PatientStatus;
  dateOfBirth: Date | null;
  gender: Gender | null;
  bloodType: string | null;
  lastMeasurementAt: Date | null;
  activeProtocols: number;
  adherenceScore: number | null;
  createdAt: Date;
}

export interface PatientFilters {
  search?: string;
  status?: PatientStatus;
  gender?: Gender;
  bloodType?: string;
  ageRange?: {
    min?: number;
    max?: number;
  };
  hasActiveProtocols?: boolean;
  doctorId?: string;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'createdAt' | 'lastMeasurementAt';
  sortOrder?: 'asc' | 'desc';
}

// ============================================
// MEASUREMENT TYPES
// ============================================

export enum MeasurementType {
  BLOOD_PRESSURE = 'BLOOD_PRESSURE',
  HEART_RATE = 'HEART_RATE',
  BLOOD_GLUCOSE = 'BLOOD_GLUCOSE',
  WEIGHT = 'WEIGHT',
  HEIGHT = 'HEIGHT',
  TEMPERATURE = 'TEMPERATURE',
  OXYGEN_SATURATION = 'OXYGEN_SATURATION',
  RESPIRATORY_RATE = 'RESPIRATORY_RATE',
  CHOLESTEROL = 'CHOLESTEROL',
  BMI = 'BMI',
  CUSTOM = 'CUSTOM',
}

export interface BloodPressureReading {
  systolic: number;
  diastolic: number;
  unit?: string;
}

export interface Measurement {
  id: string;
  patientId: string;
  type: MeasurementType;
  value: string;
  unit: string | null;
  systolic: string | null;
  diastolic: string | null;
  notes: string | null;
  measuredAt: Date;
  source: string | null;
  isManualEntry: boolean;
  isValidated: boolean;
  validatedBy: string | null;
  validatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MeasurementFilters {
  patientId?: string;
  type?: MeasurementType | MeasurementType[];
  startDate?: Date;
  endDate?: Date;
  isValidated?: boolean;
  isManualEntry?: boolean;
  source?: string;
  page?: number;
  limit?: number;
  sortBy?: 'measuredAt' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface MeasurementWithValue extends Omit<Measurement, 'value' | 'systolic' | 'diastolic'> {
  value: number;
  systolic?: number;
  diastolic?: number;
  bloodPressureReading?: BloodPressureReading;
}

// ============================================
// PROTOCOL TYPES
// ============================================

export enum ProtocolStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface ProtocolGoal {
  description: string;
  targetDate?: string;
  completed?: boolean;
}

export interface ProtocolIntervention {
  type: string;
  description: string;
  frequency?: string;
}

export interface ProtocolMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration?: string;
}

export interface ProtocolFollowUp {
  date: string;
  type: string;
  notes?: string;
}

export interface Protocol {
  id: string;
  doctorId: string;
  title: string;
  description: string | null;
  status: ProtocolStatus;
  goals: ProtocolGoal[] | null;
  interventions: ProtocolIntervention[] | null;
  medications: ProtocolMedication[] | null;
  followUpPlan: ProtocolFollowUp[] | null;
  startDate: Date | null;
  endDate: Date | null;
  durationWeeks: number | null;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}

export interface ProtocolAssignment {
  id: string;
  protocolId: string;
  patientId: string;
  status: ProtocolStatus;
  assignedAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
  progress: number;
  notes: string | null;
  adherenceScore: number | null;
  createdAt: Date;
  updatedAt: Date;
  protocol?: Protocol;
  patient?: PatientSummary;
}

export interface ProtocolProgress {
  assignmentId: string;
  protocolId: string;
  patientId: string;
  progress: number;
  adherenceScore: number | null;
  daysRemaining: number | null;
  currentPhase: string | null;
  completedGoals: number;
  totalGoals: number;
  nextFollowUp: Date | null;
  recentMeasurements: Measurement[];
}

export interface ProtocolFilters {
  doctorId?: string;
  patientId?: string;
  status?: ProtocolStatus | ProtocolStatus[];
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'startDate' | 'endDate';
  sortOrder?: 'asc' | 'desc';
}

// ============================================
// AUTH TYPES
// ============================================

export enum SessionStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED',
}

export interface Session {
  id: string;
  userId: string;
  sessionToken: string;
  expiresAt: Date;
  status: SessionStatus;
  userAgent: string | null;
  ipAddress: string | null;
  deviceInfo: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  success: boolean;
  user: User | null;
  session: Session | null;
  accessToken: string | null;
  refreshToken: string | null;
  error: string | null;
  requiresTwoFactor?: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
  twoFactorCode?: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
  inviteToken?: string;
  // Patient-specific fields
  dateOfBirth?: string;
  gender?: Gender;
  bloodType?: string;
  phone?: string;
  // Doctor-specific fields
  licenseNumber?: string;
  specialization?: string;
  institution?: string;
}

export interface InviteToken {
  id: string;
  token: string;
  invitedBy: string;
  inviteeEmail: string;
  expiresAt: Date;
  status: InviteStatus;
  usedAt: Date | null;
  usedBy: string | null;
  prefillData: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export enum InviteStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED',
}

// ============================================
// API TYPES
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: ApiError | null;
  meta?: {
    timestamp: string;
    requestId?: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  statusCode: number;
}

// ============================================
// CHAT TYPES
// ============================================

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  metadata?: {
    patientId?: string;
    measurementId?: string;
    protocolId?: string;
    tokens?: number;
    model?: string;
  };
}

export interface ChatConversation {
  id: string;
  userId: string;
  title: string | null;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// SYNC TYPES
// ============================================

export enum SyncStatus {
  IDLE = 'IDLE',
  SYNCING = 'SYNCING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PARTIAL = 'PARTIAL',
}

export interface SyncResult {
  success: boolean;
  status: SyncStatus;
  syncedAt: Date;
  recordsProcessed: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsFailed: number;
  errors: SyncError[];
  nextSyncAt?: Date;
}

export interface SyncError {
  code: string;
  message: string;
  recordId?: string;
  timestamp: Date;
}

export interface WithingsTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  scope?: string;
  userid?: string;
}

export interface WithingsMeasurement {
  grpid: number;
  attrib: number;
  date: number;
  created: number;
  category: number;
  deviceid?: string;
  measures: Array<{
    value: number;
    type: number;
    unit: number;
  }>;
}

// ============================================
// AUDIT LOG TYPES
// ============================================

export interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  requestMethod: string | null;
  requestPath: string | null;
  oldValue: string | null;
  newValue: string | null;
  status: string;
  createdAt: Date;
}

export enum AuditAction {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT',
}

// ============================================
// DOCTOR-PATIENT RELATIONSHIP TYPES
// ============================================

export interface DoctorPatientRelation {
  id: string;
  doctorId: string;
  patientId: string;
  isActive: boolean;
  assignedAt: Date;
  notes: string | null;
  canViewMeasurements: boolean;
  canViewProtocols: boolean;
  canEditProtocols: boolean;
  createdAt: Date;
  updatedAt: Date;
  doctor?: Doctor;
  patient?: PatientSummary;
}

// ============================================
// ACCOUNT TYPES
// ============================================

export interface Account {
  id: string;
  userId: string;
  type: string;
  provider: string;
  providerAccountId: string;
  refresh_token: string | null;
  access_token: string | null;
  expires_at: number | null;
  token_type: string | null;
  scope: string | null;
  id_token: string | null;
  session_state: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// DASHBOARD TYPES
// ============================================

export interface DashboardMetrics {
  totalPatients: number;
  activePatients: number;
  totalMeasurements: number;
  pendingValidations: number;
  activeProtocols: number;
  averageAdherence: number;
  criticalAlerts: number;
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: 'measurement' | 'protocol' | 'patient' | 'alert';
  description: string;
  timestamp: Date;
  userId?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}

// ============================================
// NOTIFICATION TYPES
// ============================================

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export enum NotificationType {
  MEASUREMENT_ALERT = 'MEASUREMENT_ALERT',
  PROTOCOL_REMINDER = 'PROTOCOL_REMINDER',
  NEW_PATIENT = 'NEW_PATIENT',
  SYSTEM = 'SYSTEM',
  CRITICAL = 'CRITICAL',
}

// ============================================
// UTILITY TYPES
// ============================================

export type WithId<T> = T & { id: string };
export type WithTimestamps<T> = T & { createdAt: Date; updatedAt: Date };
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type Required<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: T[P] };

// Type guards
export function isDoctor(user: User): user is Doctor {
  return user.role === UserRole.DOCTOR;
}

export function isPatient(user: User): user is Patient {
  return user.role === UserRole.PATIENT;
}

export function isAdmin(user: User): user is User {
  return user.role === UserRole.ADMIN;
}
