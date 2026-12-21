/*
 * Teste unitário da autenticação admin (sem rede, sem credencial real).
 * Rodar: node --experimental-strip-types scripts/test-admin-auth.mjs
 * O fetch do tokeninfo é mockado: cada caso simula a resposta que o
 * Google daria. Assinatura inválida = tokeninfo responde erro (não-200).
 */
process.env.ADMIN_SECRET = "segredo-de-teste-unitario";

const {
  verifyGoogleCredential,
  createAdminSessionToken,
  verifyAdminSessionToken,
} = await import("../src/lib/admin-auth.ts");

const CLIENT_ID = "1234567890-teste.apps.googleusercontent.com";
const nowSec = Math.floor(Date.now() / 1000);

function mockFetch(payload, ok = true) {
  return async () => ({
    ok,
    json: async () => payload,
  });
}

const base = {
  aud: CLIENT_ID,
  iss: "https://accounts.google.com",
  exp: String(nowSec + 3600),
  email: "angravirtualpro@gmail.com",
  email_verified: "true",
  name: "Allan Candido",
  picture: "",
};

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) {
    passed++;
    console.log(`ok - ${name}`);
  } else {
    failed++;
    console.log(`FALHOU - ${name}`);
  }
}

// 1. Credencial válida do admin -> aceita
let r = await verifyGoogleCredential("token-valido", {
  clientId: CLIENT_ID,
  fetchFn: mockFetch(base),
});
check("credencial Google válida do admin é aceita", r.ok && r.email === base.email);

// 2. Audiência de outro app -> recusada
r = await verifyGoogleCredential("token-outro-app", {
  clientId: CLIENT_ID,
  fetchFn: mockFetch({ ...base, aud: "999-outro.apps.googleusercontent.com" }),
});
check("audiência de outro app é recusada", !r.ok && r.reason === "invalid");

// 3. Emissor errado -> recusado
r = await verifyGoogleCredential("token-iss-errado", {
  clientId: CLIENT_ID,
  fetchFn: mockFetch({ ...base, iss: "https://evil.example.com" }),
});
check("emissor errado é recusado", !r.ok && r.reason === "invalid");

// 4. Expirado -> recusado
r = await verifyGoogleCredential("token-expirado", {
  clientId: CLIENT_ID,
  fetchFn: mockFetch({ ...base, exp: String(nowSec - 60) }),
});
check("token expirado é recusado", !r.ok && r.reason === "invalid");

// 5. E-mail não permitido -> forbidden
r = await verifyGoogleCredential("token-outro-email", {
  clientId: CLIENT_ID,
  fetchFn: mockFetch({ ...base, email: "outra.pessoa@gmail.com" }),
});
check("e-mail fora da lista é recusado (forbidden)", !r.ok && r.reason === "forbidden");

// 6. E-mail não verificado -> recusado
r = await verifyGoogleCredential("token-nao-verificado", {
  clientId: CLIENT_ID,
  fetchFn: mockFetch({ ...base, email_verified: "false" }),
});
check("email_verified=false é recusado", !r.ok && r.reason === "invalid");

// 7. Assinatura inválida / JWT forjado: tokeninfo responde erro -> recusado
r = await verifyGoogleCredential("jwt.forjado.sem-assinatura-valida", {
  clientId: CLIENT_ID,
  fetchFn: mockFetch({ error: "invalid_token" }, false),
});
check("JWT forjado (tokeninfo recusa) é recusado", !r.ok && r.reason === "invalid");

// 8. Sem GOOGLE_CLIENT_ID -> falha fechado
r = await verifyGoogleCredential("qualquer", {
  clientId: "",
  fetchFn: mockFetch(base),
});
check("sem GOOGLE_CLIENT_ID falha fechado", !r.ok && r.reason === "not_configured");

// 9. Token de sessão: válido aceita, forjado/expirado recusa, e não é o segredo
const session = createAdminSessionToken(base.email);
check("token de sessão válido é aceito", verifyAdminSessionToken(session));
check("token de sessão não é o ADMIN_SECRET", session !== process.env.ADMIN_SECRET);
const forged = session.slice(0, -4) + "0000";
check("token de sessão adulterado é recusado", !verifyAdminSessionToken(forged));
check("e-mail puro não é token de sessão", !verifyAdminSessionToken(base.email));
check("string vazia é recusada", !verifyAdminSessionToken(""));

console.log(`\n${passed} passaram, ${failed} falharam`);
process.exit(failed ? 1 : 0);
