export type TLoginPayload = {
  username: string;
  password: string;
};

export type TLoginResponse = { access: string; refresh: string; user: unknown };
