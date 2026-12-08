export type UserRole = "USER" | "STAFF" | "ADMIN";

export interface IAuthUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  universityId?: string | null;
  phone?: string | null;
  department?: string | null;
  designation?: string | null;
  building?: string | null;
  floor?: string | null;
  role: UserRole | string;
  isActive?: boolean;
  emailVerified?: boolean;
  createdAt?: string;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface IRegisterPayload {
  name: string;
  email: string;
  password: string;
  universityId?: string;
  phone?: string;
  department?: string;
  designation?: string;
  building?: string;
  floor?: string;
}

export interface IUpdateProfilePayload {
  name?: string;
  universityId?: string;
  phone?: string;
  department?: string;
  designation?: string;
  building?: string;
  floor?: string;
  image?: string;
}

export interface IAuthResponse {
  user: IAuthUser;
  token: string | null;
  accessToken: string;
}

export interface IApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface IApiErrorResponse {
  success?: boolean;
  status?: string;
  message?: string;
  error?: string;
}
