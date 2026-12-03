import { createAdminSessionToken, verifyAdminSessionToken } from "./admin-session";

/**
 * 어드민 인증 헬퍼 — 비밀번호 기반 단일 세션 쿠키.
 * 보안 수준: 1명 운영자용 저수준. 비밀번호 변경은 ADMIN_PASSWORD 환경변수로 override.
 */
export const COOKIE_NAME = "jinropang_admin";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "1234";

export function verifyPassword(input: unknown): boolean {
  return typeof input === "string" && input === ADMIN_PASSWORD;
}

export function getToken(): string {
  return createAdminSessionToken(60 * 60 * 8);
}

export function isValidToken(input: string | undefined): boolean {
  return verifyAdminSessionToken(input);
}
