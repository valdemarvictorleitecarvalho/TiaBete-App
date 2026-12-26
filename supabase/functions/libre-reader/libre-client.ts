/** Requests to LibreLinkUp: login (following the region redirect), terms acceptance and the glucose reading. */

const commonHeaders = {
  "product": "llu.android",
  "version": "4.16.0",
  "accept-encoding": "gzip, deflate, br",
  "cache-control": "no-cache",
  "connection": "keep-alive",
  "content-type": "application/json",
  "pragma": "no-cache",
};

// Far above what a real login needs: they only stop an answer that repeats forever.
const MAX_REGION_REDIRECTS = 5;
const MAX_PENDING_STEPS = 10;

/** Address of the region that serves the account, and the last answer of the login flow. */
type Session = {
  baseUrl: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  loginData: any;
};

// Helper: SHA-256 (Equivalente ao GetSha do C#)
async function sha256(message: string) {
  if (!message) return null;
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Logs in, following the redirect to the region of the account (only to `https://*.libreview.io`).
 * The result may still have status 4: pass it through `acceptTerms`.
 *
 * @throws on a refused login, an unknown redirect address or more than 5 redirects.
 */
export async function login(email: string, password: string): Promise<Session> {
  // C# Logic: public static string baseUrl = "https://api.libreview.io";
  // Começamos neutro. Se o usuário passar região, usamos, senão vai pro global.
  let baseUrl = "https://api.libreview.io";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let loginData: any = null;

  // LOOP 1: LOGIN E REDIRECIONAMENTO DE REGIÃO
  // C#: while (true) { ... if (!userResponse?.Data?.Redirect) break; ... }
  for (let redirects = 0; ; ) {
    const response = await fetch(`${baseUrl}/llu/auth/login`, {
      method: "POST",
      headers: commonHeaders,
      body: JSON.stringify({ email, password }),
    });

    loginData = await response.json();

    // Verificação básica se a resposta é válida
    if (!loginData || !loginData.data) {
      // Se falhou sem dados, verifica se tem erro explícito
      if (loginData.status !== 0 && loginData.status !== 4) {
        throw new Error(`Erro API Login: status ${loginData.status}`);
      }
    }

    // Lógica C#: if (!userResponse?.Data?.Redirect ?? false) break;
    if (loginData.data && loginData.data.redirect === true) {
      const newRegion = loginData.data.region;

      if (newRegion) {
        // C#: baseUrl = Uri.IsWellFormedUriString(...) ? ... : ...
        const next = newRegion.startsWith("http") ? newRegion : `https://api-${newRegion}.libreview.io`;
        // The credentials are sent to this address, so it has to belong to LibreView.
        const { protocol, hostname } = new URL(next);
        if (protocol !== "https:" || !hostname.endsWith(".libreview.io")) {
          throw new Error("Redirecionamento para um endereço desconhecido");
        }
        if (++redirects > MAX_REGION_REDIRECTS) {
          throw new Error("Redirecionamentos demais no login");
        }
        baseUrl = next;
        // Continua o loop com a nova URL
        continue;
      }
    }

    // Se chegou aqui, não é redirect. Break.
    break;
  }

  return { baseUrl, loginData };
}

/**
 * Completes every pending step LibreLinkUp reports as status 4, on behalf of the user and without asking them.
 *
 * @throws when a step has no type or more than 10 steps are pending.
 */
export async function acceptTerms({ baseUrl, loginData }: Session): Promise<Session> {
  // C#: while (userResponse != null && userResponse?.Status == 4)
  for (let steps = 1; loginData && loginData.status === 4; steps++) {
    if (steps > MAX_PENDING_STEPS) throw new Error("Etapas pendentes demais no LibreLinkUp");

    const stepType = loginData.data?.step?.type;
    const tempToken = loginData.data?.authTicket?.token;
    const tempId = loginData.data?.user?.id;

    if (!stepType) throw new Error("Status 4 sem step type");

    // C#: GetSha(userResponse?.Data?.User?.ID)
    const accountIdHash = await sha256(tempId);

    // C#: auth/continue/{type}
    const continueResp = await fetch(`${baseUrl}/auth/continue/${stepType}`, {
      method: "POST",
      headers: {
        ...commonHeaders,
        "Authorization": `Bearer ${tempToken}`,
        "Account-Id": accountIdHash!,
      },
      body: JSON.stringify({}), // Body vazio
    });

    loginData = await continueResp.json();
    // O loop verifica loginData.status novamente
  }

  return { baseUrl, loginData };
}

/**
 * Last point of the graph of the first connection of the account.
 *
 * @throws if the login did not yield a token, there is no connection or there are no measurements.
 */
export async function readLatestMeasurement({ baseUrl, loginData }: Session) {
  // Verifica sucesso final do login
  const userToken = loginData.data?.authTicket?.token;
  const userId = loginData.data?.user?.id;

  if (!userToken || !userId) {
    throw new Error("Login completado mas sem Token/ID. Verifique credenciais.");
  }

  // C#: var sha = GetSha(userResponse?.Data?.User?.ID);
  const finalSha = await sha256(userId);

  const authHeaders = {
    ...commonHeaders,
    "Authorization": `Bearer ${userToken}`,
    "Account-Id": finalSha!,
  };

  // BUSCAR CONEXÕES E DADOS
  // C#: Get "llu/connections"
  const connResp = await fetch(`${baseUrl}/llu/connections`, { headers: authHeaders });
  const connData = await connResp.json();

  if (!connData.data || connData.data.length === 0) {
    throw new Error("Nenhum sensor vinculado (No followers found).");
  }

  // Pega o primeiro paciente (comportamento padrão de scripts simples)
  const patientId = connData.data[0].patientId;

  // BUSCAR GRÁFICO
  // C#: Get "llu/connections/{userID}/graph"
  const graphResp = await fetch(`${baseUrl}/llu/connections/${patientId}/graph`, { headers: authHeaders });
  const graphData = await graphResp.json();
  const measurements = graphData.data?.connection?.glucoseMeasurement?.measurementData;

  if (!measurements || measurements.length === 0) {
    throw new Error("Conexão feita, mas sem dados de glicose no gráfico.");
  }

  // Pega o último dado
  return measurements[measurements.length - 1];
}
