export type TLoginPayload = {
  username: string;
  password: string;
};

export type TLoginResponse = { access: string; refresh: string; user: unknown };

export type TOtpPayload = {
  phone_number: string;
};

export type TOtpResponse = {
  detail: string;
  debug_code: string;
};
