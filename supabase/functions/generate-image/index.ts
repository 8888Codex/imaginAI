import { serve } from "https://deno.land/std@0.190.0/http/server.ts"

// NOTA: A URL da API abaixo é um placeholder. 
// Você precisará substituí-la pela URL real da API "nano banana".
const API_URL = "https://api.nanobanana.dev/v1/images/generations" 

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Lida com a requisição CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Pega a chave da API das variáveis de ambiente (Secrets)
    const NANO_BANANA_API_KEY = Deno.env.get("NANO_BANANA_API_KEY")
    if (!NANO_BANANA_API_KEY) {
      throw new Error("A variável de ambiente NANO_BANANA_API_KEY não foi encontrada.")
    }

    const { prompt } = await req.json()

    if (!prompt) {
      return new Response(JSON.stringify({ error: "O prompt é obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    // Chama a API externa para gerar a imagem
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NANO_BANANA_API_KEY}`,
      },
      body: JSON.stringify({
        prompt: prompt,
        // Outros parâmetros podem ser necessários dependendo da API
      }),
    })

    if (!response.ok) {
      const errorBody = await response.text()
      throw new Error(`A chamada à API falhou com status ${response.status}: ${errorBody}`)
    }

    const result = await response.json()
    // Supondo que a API retorne um JSON com a propriedade `imageUrl`
    const imageUrl = result.imageUrl 

    return new Response(JSON.stringify({ imageUrl }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  } catch (error) {
    console.error(error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})