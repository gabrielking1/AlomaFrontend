export enum Role {
  Admin = "admin",
  Secretary = "secretary",
  Engineer = "engineer",
  Technician = "technician",
  Manager = "manager",
}

export type User = {
  id: number;
  email: string;
  avatar?: string;
  first_name: string;
  last_name: string;
  full_name: string;
  employee_id: string;
  hire_date: string; // YYYY-MM-DD
  role: Role;
  phone_number?: string;
  is_active: boolean;
  date_joined: string; // ISO string
  last_login?: string;
};

export type Tokens = {
  access: string;
  refresh: string;
};

export type AuthState = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | Error | null;
};
