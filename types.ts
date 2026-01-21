
export type UserRole = 'ADMIN' | 'OWNER' | 'PROFESSIONAL';

export enum ClinicStatus {
  PENDING_SUBSCRIPTION = 'pending_subscription',
  ACTIVE = 'active',
  DELINQUENT = 'delinquent',
  CANCELLED = 'cancelled'
}

export enum StripeAccountStatus {
  PENDING = 'pending',
  RESTRICTED = 'restricted',
  ACTIVE = 'active'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  clinicId?: string;
}

export interface Clinic {
  id: string;
  name: string;
  ownerId: string;
  status: ClinicStatus;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  stripeAccountId?: string;
  stripeAccountStatus: StripeAccountStatus;
  availableBalance: number;
  pendingBalance: number;
}

export interface Appointment {
  id: string;
  clinicId: string;
  patientName: string;
  serviceName: string;
  dateTime: string;
  amount: number;
  status: 'scheduled' | 'paid' | 'completed' | 'cancelled';
  paymentIntentId?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  clinicId?: string;
  action: string;
  details: string;
  origin: 'STRIPE' | 'ADMIN' | 'SYSTEM';
}
