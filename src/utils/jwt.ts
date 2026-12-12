export interface JwtPayload {
  token_type: string;
  exp: number;
  iat: number;
  jti: string;
  user_id: string;
}

export function decodeJwt<T = JwtPayload>(token: string): T | null {
  try {
    const payload = token.split(".")[1];

    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");

    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);

    return JSON.parse(decoded) as T;
  } catch {
    return null;
  }
}

export function isTokenExpired(
  payload: Pick<JwtPayload, "exp"> | null,
  skewSeconds = 0,
): boolean {
  if (!payload) return true;
  return payload.exp * 1000 <= Date.now() + skewSeconds * 1000;
}
