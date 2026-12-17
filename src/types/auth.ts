export type UserRole = "patient" | "operator" | "admin";
export type RegistrationRole = "patient" | "operator";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: string;
  createdAt: string;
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
