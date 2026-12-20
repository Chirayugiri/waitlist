import type { InterestOption } from "../config/site";

export interface WaitlistFormValues {
  full_name: string;
  email: string;
  phone_number: string;
  interest: InterestOption | "";
  website: string; // hidden honeypot
}

export interface WaitlistPayload {
  full_name: string;
  email: string;
  phone_number?: string | null;
  interest?: string | null;
  website?: string | null;
}

export interface WaitlistCreateResponse {
  id: string;
  full_name: string;
  email: string;
  phone_number: string | null;
  interest: string | null;
  status: "pending" | "invited" | "joined" | "unsubscribed";
  created_at: string;
  position: number;
  message: string;
}

export interface WaitlistCountResponse {
  count: number;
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
