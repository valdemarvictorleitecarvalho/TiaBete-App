import { loadCredentials, saveCredentials } from "./credentials.ts";

// Headers CORS para permitir requisições do seu front-end
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper: SHA-256 (Equivalente ao GetSha do C#)
async function sha256(message: string) {
    if (!message) return null;
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  // Tratamento de Preflight request (CORS)
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const authorization = req.headers.get('Authorization')
    if (!authorization) throw new Error("Usuário não autenticado")

    const body = await req.json().catch(() => ({}))

    if (body.action === 'save') {
      if (!body.email || !body.password) throw new Error("Email e senha obrigatórios")
      await saveCredentials(authorization, body.email, body.password)
      return new Response(JSON.stringify({ saved: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { email, password } = await loadCredentials(authorization)

    // C# Logic: public static string baseUrl = "https://api.libreview.io";
    // Começamos neutro. Se o usuário passar região, usamos, senão vai pro global.
    let baseUrl = "https://api.libreview.io"; 
    
    const commonHeaders = {
      "product": "llu.android",
      "version": "4.16.0",
      "accept-encoding": "gzip, deflate, br",
      "cache-control": "no-cache",
      "connection": "keep-alive",
      "content-type": "application/json",
      "pragma": "no-cache",
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let loginData: any = null;
    let userToken: string | null = null;
    let userId: string | null = null;


    // LOOP 1: LOGIN E REDIRECIONAMENTO DE REGIÃO
    // C#: while (true) { ... if (!userResponse?.Data?.Redirect) break; ... }
    while (true) {

        const response = await fetch(`${baseUrl}/llu/auth/login`, {
            method: "POST",
            headers: commonHeaders,
            body: JSON.stringify({ email, password })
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
                baseUrl = next;
                // Continua o while(true) com a nova URL
                continue; 
            }
        }

        // Se chegou aqui, não é redirect. Break.
        break;
    }

    // LOOP 2: ACEITE DE TERMOS (STATUS 4)
    // C#: while (userResponse != null && userResponse?.Status == 4)
    while (loginData && loginData.status === 4) {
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
                "Account-Id": accountIdHash!
            },
            body: JSON.stringify({}) // Body vazio
        });

        loginData = await continueResp.json();
        // O loop verifica loginData.status novamente
    }

    // FINALIZAÇÃO DO LOGIN
    
    // Verifica sucesso final
    userToken = loginData.data?.authTicket?.token;
    userId = loginData.data?.user?.id;

    if (!userToken || !userId) {
                throw new Error("Login completado mas sem Token/ID. Verifique credenciais.");
    }

    // C#: var sha = GetSha(userResponse?.Data?.User?.ID);
    const finalSha = await sha256(userId);

    const authHeaders = {
        ...commonHeaders,
        "Authorization": `Bearer ${userToken}`,
        "Account-Id": finalSha!
    };

    // BUSCAR CONEXÕES E DADOS
    // C#: Get "llu/connections"
    const connResp = await fetch(`${baseUrl}/llu/connections`, {
      headers: authHeaders
    });
    
    const connData = await connResp.json();
    
    if (!connData.data || connData.data.length === 0) {
        throw new Error("Nenhum sensor vinculado (No followers found).");
    }
    
    // Pega o primeiro paciente (comportamento padrão de scripts simples)
    const patientId = connData.data[0].patientId;


    // BUSCAR GRÁFICO
    // C#: Get "llu/connections/{userID}/graph"
    const graphResp = await fetch(`${baseUrl}/llu/connections/${patientId}/graph`, {
      headers: authHeaders
    });
    
    const graphData = await graphResp.json();
    const measurements = graphData.data?.connection?.glucoseMeasurement?.measurementData;

    if (!measurements || measurements.length === 0) {
        throw new Error("Conexão feita, mas sem dados de glicose no gráfico.");
    }

    // Pega o último dado
    const latest = measurements[measurements.length - 1];

    return new Response(
      JSON.stringify({ 
        value: latest.Value, 
        trend: latest.TrendArrow, 
        date: latest.FactoryTimestamp,
        isHigh: latest.isHigh,
        isLow: latest.isLow
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("ERRO FATAL:", msg);
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});