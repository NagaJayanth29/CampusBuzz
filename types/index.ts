export type UserRole = "student" | "admin";
export type EventStatus = "draft" | "published" | "cancelled" | "completed";
export type RegistrationStatus = "registered" | "cancelled" | "attended";
export type PaymentStatus = "not_required" | "pending" | "paid" | "failed";
export type AnnouncementPriority = "low" | "normal" | "high";

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url: string | null;
  phone: string | null;
  department: string | null;
  year: string | null;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  organizer: string;
  banner_url: string | null;
  starts_at: string;
  ends_at: string;
  registration_deadline: string;
  capacity: number;
  seats_taken: number;
  status: EventStatus;
  is_free: boolean;
  price_amount: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Registration {
  id: string;
  event_id: string;
  user_id: string;
  status: RegistrationStatus;
  qr_code: string;
  registered_at: string;
  cancelled_at: string | null;
  payment_status?: PaymentStatus;
  payment_amount?: number;
  payment_method?: string | null;
  paid_at?: string | null;
  created_at: string;
  updated_at: string;
  event?: Event;
  profile?: Profile;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  is_published: boolean;
  created_by: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  creator?: Profile;
}

export interface EventFilters {
  search?: string;
  category?: string;
  availability?: "all" | "available" | "full";
  from?: string;
  to?: string;
  status?: EventStatus;
  page?: number;
  pageSize?: number;
}

export interface AnalyticsSummary {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  activeStudents: number;
  upcomingEvents: number;
  registrationsByDay: { date: string; count: number }[];
  eventsByCategory: { category: string; count: number }[];
  capacityUtilization: { title: string; taken: number; capacity: number }[];
}
