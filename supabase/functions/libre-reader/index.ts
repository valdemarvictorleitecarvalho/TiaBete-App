import { loadCredentials, saveCredentials } from "./credentials.ts";
import { acceptTerms, login, readLatestMeasurement } from "./libre-client.ts";

// Headers CORS para permitir requisições do seu front-end
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

/**
 * `{ action: "save", email, password }` stores the LibreLinkUp account; any other request returns the
 * latest reading. Requires the caller's JWT. Every failure is answered with 400 and `{ error }`.
 */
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

    const session = await acceptTerms(await login(email, password))
    const latest = await readLatestMeasurement(session)

    return new Response(
      JSON.stringify({ 
        // `Value` follows the unit of the account (mg/dL or mmol/L); the app labels mg/dL.
        value: latest.ValueInMgPerDl ?? latest.Value, 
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