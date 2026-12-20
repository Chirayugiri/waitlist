import type { DropItem } from "../config/site";

export interface WaitlistFormValues {
  full_name: string;
  email: string;
  instagram_handle: string;
  whatsapp_number: string;
  waist_size_inches: number | "";
  desired_items: DropItem[];
  drop_consent: "Yes" | "No" | "";
  website: string; // hidden honeypot
}

export interface WaitlistPayload {
  full_name: string;
  email: string;
  instagram_handle: string;
  whatsapp_number: string;
  waist_size_inches: number;
  desired_items: DropItem[];
  drop_consent: boolean;
  website?: string | null;
}

export interface WaitlistCreateResponse {
  id: string;
  full_name: string;
  email: string;
  instagram_handle: string;
  whatsapp_number: string;
  waist_size_inches: number;
  desired_items: DropItem[];
  drop_consent: boolean;
  status: "pending" | "invited" | "joined" | "unsubscribed";
  created_at: string;
  position: number;
  message: string;
}

export interface WaitlistCountResponse {
  count: number;
}

export interface AdminWaitlistEntry {
  id: string;
  full_name: string;
  email: string;
  instagram_handle: string;
  whatsapp_number: string;
  waist_size_inches: number | null;
  desired_items: DropItem[];
  drop_consent: boolean;
  status: string;
  created_at: string;
}

export interface AdminWaitlistResponse {
  total: number;
  limit: number;
  offset: number;
  entries: AdminWaitlistEntry[];
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: ApiErrorDetail[];
  };
}
