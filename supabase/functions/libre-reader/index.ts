const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email, password, region = "ae" } = await req.json()

    if (!email || !password) {
        throw new Error("Email e senha são obrigatórios")
    }

    const baseUrl = `https://api-${region}.libreview.io`

    // ATUALIZAÇÃO: Usando a versão mais recente encontrada na loja
    const commonHeaders = {
      "product": "llu.android",
      "version": "4.17.0", 
      "accept-encoding": "gzip, deflate, br",
      "cache-control": "no-cache",
      "connection": "keep-alive",
      "content-type": "application/json",
      "pragma": "no-cache",
    }

    // 1. Login
    console.log(`[LibreReader] Tentando login (v4.17.0) para: ${email}...`)
    const loginResp = await fetch(`${baseUrl}/llu/auth/login`, {
      method: "POST",
      headers: commonHeaders,
      body: JSON.stringify({ email, password })
    })

    if (!loginResp.ok) {
        const errTxt = await loginResp.text()
        console.error("Erro Login:", errTxt)
        throw new Error("Falha no login. Verifique credenciais ou região.")
    }

    const loginData = await loginResp.json()
    const token = loginData.data?.authTicket?.token
    
    if (!token) throw new Error("Token não encontrado.")

    // 2. Pegar Conexão
    const connResp = await fetch(`${baseUrl}/llu/connections`, {
        method: "GET",
        headers: { ...commonHeaders, "authorization": `Bearer ${token}` }
    })
    
    const connData = await connResp.json()
    
    if (!connData.data || connData.data.length === 0) {
        throw new Error("Nenhum sensor vinculado.")
    }
    
    const patientId = connData.data[0].patientId

    // 3. Pegar Gráfico
    const graphResp = await fetch(`${baseUrl}/llu/connections/${patientId}/graph`, {
        method: "GET",
        headers: { ...commonHeaders, "authorization": `Bearer ${token}` }
    })
    
    const graphData = await graphResp.json()
    const measurements = graphData.data?.connection?.glucoseMeasurement?.measurementData

    if (!measurements || measurements.length === 0) {
         throw new Error("Nenhuma medição recente encontrada.")
    }

    const latest = measurements[measurements.length - 1]

    return new Response(
      JSON.stringify({ 
        value: latest.Value, 
        trend: latest.TrendArrow, 
        date: latest.FactoryTimestamp,
        isHigh: latest.isHigh,
        isLow: latest.isLow
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error("Erro Geral:", errorMessage)
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})