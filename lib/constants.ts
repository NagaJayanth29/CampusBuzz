export const APP_NAME = "CampusBuzz";
export const APP_TAGLINE = "Your Campus. Every Event. One Platform.";

export const EVENT_CATEGORIES = [
  "Academic",
  "Cultural",
  "Sports",
  "Workshop",
  "Seminar",
  "Hackathon",
  "Social",
  "Career",
  "Other",
] as const;

export const EVENT_STATUSES = [
  "draft",
  "published",
  "cancelled",
  "completed",
] as const;

export const USER_ROLES = ["student", "admin"] as const;

export const ANNOUNCEMENT_PRIORITIES = ["low", "normal", "high"] as const;

export const MAX_BANNER_SIZE_MB = 5;
export const MAX_AVATAR_SIZE_MB = 2;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
