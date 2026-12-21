import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSessionToken,
  getGoogleClientId,
  verifyGoogleCredential,
} from "@/lib/admin-auth";

/*
 * Login admin via Google.
 * - GET: devolve o client_id público configurado (env runtime
 *   GOOGLE_CLIENT_ID no Coolify), para o front inicializar o botão sem
 *   rebuild. Sem client_id, o front esconde o botão Google.
 * - POST: exige a credencial (ID token) do Google e verifica no servidor
 *   (assinatura via tokeninfo + audiência/emissor/expiração/email_verified
 *   em src/lib/admin-auth.ts). E-mail sozinho NÃO autentica. Devolve token
 *   de sessão assinado, nunca o ADMIN_SECRET.
 */

export async function GET() {
  return NextResponse.json({ clientId: getGoogleClientId() || null });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const credential =
    typeof body.credential === "string" ? body.credential : "";
  if (!credential) {
    return NextResponse.json(
      {
        error:
          "Credencial do Google é obrigatória. E-mail sozinho não autentica.",
      },
      { status: 401 }
    );
  }

  const result = await verifyGoogleCredential(credential);

  if (!result.ok) {
    if (result.reason === "not_configured") {
      return NextResponse.json(
        {
          error:
            "Login Google não configurado neste site. Use a chave mestra admin.",
        },
        { status: 503 }
      );
    }
    if (result.reason === "forbidden") {
      return NextResponse.json(
        {
          error:
            "Acesso negado. Apenas o e-mail do administrador tem permissão para publicar artigos.",
        },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { error: "Credencial do Google inválida ou expirada." },
      { status: 401 }
    );
  }

  let token: string;
  try {
    token = createAdminSessionToken(result.email);
  } catch {
    return NextResponse.json(
      { error: "Admin não configurado no servidor." },
      { status: 503 }
    );
  }

  return NextResponse.json({
    success: true,
    authed: true,
    token,
    user: {
      email: result.email,
      name: result.name,
      picture: result.picture,
      role: "admin",
    },
  });
}
