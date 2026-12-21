import { createHmac, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

/*
 * Autenticação do admin do blog (jobpago.com.br).
 *
 * Regras (correção de 2026-12-21):
 * - NUNCA devolver token só com e-mail no corpo da requisição.
 * - NUNCA aceitar JWT decodificado sem verificação: a credencial do Google
 *   só vale depois de conferida no servidor (endpoint tokeninfo do Google
 *   valida a assinatura; aqui conferimos audiência, emissor, expiração,
 *   email_verified e a lista de e-mails permitidos).
 * - O login Google devolve um token de SESSÃO assinado (HMAC com
 *   ADMIN_SECRET, validade de 7 dias), nunca o ADMIN_SECRET em si.
 * - Sem GOOGLE_CLIENT_ID configurado (env runtime no Coolify), o login
 *   Google falha fechado; a "chave mestra" (ADMIN_SECRET) continua sendo
 *   o caminho legítimo de acesso.
 * - Comparações de segredo em tempo constante.
 */

export const ALLOWED_ADMIN_EMAILS = [
  "angravirtualpro@gmail.com",
  "allan@allancandido.com",
];

const GOOGLE_ISSUERS = ["accounts.google.com", "https://accounts.google.com"];
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  try {
    return timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function getAdminSecret(): string {
  return process.env.ADMIN_SECRET || "";
}

export function getGoogleClientId(): string {
  return (process.env.GOOGLE_CLIENT_ID || "").trim();
}

/* Token de sessão: <exp>.<email base64url>.<hmac-sha256 hex> */
export function createAdminSessionToken(email: string): string {
  const key = getAdminSecret();
  if (!key) throw new Error("ADMIN_SECRET não configurado no servidor.");
  const exp = String(Date.now() + SESSION_TTL_MS);
  const emailPart = Buffer.from(email.toLowerCase().trim(), "utf8").toString(
    "base64url"
  );
  const sig = createHmac("sha256", key)
    .update(`${exp}.${emailPart}`)
    .digest("hex");
  return `${exp}.${emailPart}.${sig}`;
}

export function verifyAdminSessionToken(token?: string | null): boolean {
  if (!token) return false;
  const key = getAdminSecret();
  if (!key) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, emailPart, sig] = parts;
  const expNum = Number(expStr);
  if (!Number.isFinite(expNum) || Date.now() > expNum) return false;
  let email = "";
  try {
    email = Buffer.from(emailPart, "base64url").toString("utf8");
  } catch {
    return false;
  }
  if (!ALLOWED_ADMIN_EMAILS.includes(email.toLowerCase().trim())) return false;
  const expected = createHmac("sha256", key)
    .update(`${expStr}.${emailPart}`)
    .digest("hex");
  return safeCompare(sig, expected);
}

/* Aceita a chave mestra (ADMIN_SECRET) ou um token de sessão válido,
   no header x-admin-secret ou Authorization: Bearer. */
export function isAdminRequest(req: NextRequest): boolean {
  const authHeader = req.headers.get("authorization") || "";
  const bearer = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const candidate = req.headers.get("x-admin-secret") || bearer;
  if (!candidate) return false;
  const secret = getAdminSecret();
  if (secret && safeCompare(candidate, secret)) return true;
  return verifyAdminSessionToken(candidate);
}

export type GoogleVerifyResult =
  | { ok: true; email: string; name: string; picture: string }
  | { ok: false; reason: "not_configured" | "invalid" | "forbidden" };

type FetchFn = typeof fetch;

/*
 * Verifica a credencial (ID token) do Google no servidor.
 * O tokeninfo do Google só responde 200 para token com assinatura válida
 * e não expirado; ainda assim conferimos aud/iss/exp/email_verified aqui,
 * porque um token válido emitido para OUTRO app não pode abrir este admin.
 */
export async function verifyGoogleCredential(
  credential: string,
  opts?: { clientId?: string; fetchFn?: FetchFn }
): Promise<GoogleVerifyResult> {
  const clientId = (opts?.clientId ?? getGoogleClientId()).trim();
  if (!clientId) return { ok: false, reason: "not_configured" };
  if (!credential || typeof credential !== "string") {
    return { ok: false, reason: "invalid" };
  }

  const fetchFn = opts?.fetchFn ?? fetch;
  let payload: Record<string, unknown>;
  try {
    const res = await fetchFn(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return { ok: false, reason: "invalid" };
    payload = (await res.json()) as Record<string, unknown>;
  } catch {
    return { ok: false, reason: "invalid" };
  }

  const aud = String(payload.aud || "");
  const iss = String(payload.iss || "");
  const exp = Number(payload.exp || 0);
  const email = String(payload.email || "").toLowerCase().trim();
  const emailVerified =
    payload.email_verified === true || payload.email_verified === "true";

  if (!safeCompare(aud, clientId)) return { ok: false, reason: "invalid" };
  if (!GOOGLE_ISSUERS.includes(iss)) return { ok: false, reason: "invalid" };
  if (!Number.isFinite(exp) || exp * 1000 <= Date.now()) {
    return { ok: false, reason: "invalid" };
  }
  if (!email || !emailVerified) return { ok: false, reason: "invalid" };
  if (!ALLOWED_ADMIN_EMAILS.includes(email)) {
    return { ok: false, reason: "forbidden" };
  }

  return {
    ok: true,
    email,
    name: String(payload.name || "Allan Candido"),
    picture: String(payload.picture || ""),
  };
}
