import { jwtDecode, JwtPayload } from "jwt-decode";

export function isTokenExpired(token: string, skewSeconds = 30): boolean {
  try {
    const { exp } = jwtDecode<JwtPayload>(token);
    return (
      typeof exp !== "number" || exp * 1000 <= Date.now() + skewSeconds * 1000
    );
  } catch {
    return true;
  }
}
