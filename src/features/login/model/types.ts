export type TLoginPayload = {
  username: string;
  password: string;
};

export type TLoginResponse = { access: string; refresh: string; user: unknown };

export type TRequestOtpPayload = {
  phone_number: string;
};

export type TRequestOtpResponse = {
  detail: string;
  debug_code: string | null;
};

export type TVerifyOtpPayload = {
  phone_number: string;
  code: string;
  display_name?: string;
};

export type TVerifyOtpResponse = {
  access: string;
  refresh: string;
  user: unknown;
};
