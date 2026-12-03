import crypto from "crypto";

/**
 * 관리자 세션 토큰 = "만료시각.난수.서명" (HMAC-SHA256)
 * - 서명 키: ADMIN_SESSION_TOKEN 환경변수가 있으면 그 값, 없으면 서버가 켜질 때 만든 난수.
 *   난수 키는 컨테이너가 다시 시작되면 바뀌므로, 그때는 관리자가 다시 로그인하면 된다.
 */
const holder = globalThis as unknown as { __adminSessionKey?: string };

function sessionKey(): string {
  return (
    process.env.ADMIN_SESSION_TOKEN ||
    (holder.__adminSessionKey ??= crypto.randomBytes(32).toString("hex"))
  );
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", sessionKey()).update(payload).digest("hex");
}

export function createAdminSessionToken(maxAgeSeconds: number): string {
  const payload = `${Date.now() + maxAgeSeconds * 1000}.${crypto.randomBytes(12).toString("hex")}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminSessionToken(token: string | null | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [exp, nonce, sig] = parts;
  if (!/^\d+$/.test(exp) || Number(exp) <= Date.now()) return false;
  const expected = sign(`${exp}.${nonce}`);
  return (
    sig.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  );
}
