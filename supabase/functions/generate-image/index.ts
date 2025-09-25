import { serve } from "https://deno.land/std@0.190.0/http/server.ts"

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
    const { prompt } = await req.json()

    if (!prompt) {
      return new Response(JSON.stringify({ error: "O prompt é obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    // --- SIMULAÇÃO DE CHAMADA DE API ---
    // A URL da API "nano banana" era um placeholder e estava causando o erro.
    // Para desbloquear o desenvolvimento, estou simulando uma resposta bem-sucedida.
    // Quando você tiver a URL real da API, você pode substituir este bloco
    // pelo código de chamada `fetch` que estava aqui antes.
    
    // Usando o prompt para gerar uma imagem única do picsum.photos
    const seed = encodeURIComponent(prompt.trim().slice(0, 20)); // Cria uma "seed" a partir do prompt
    const imageUrl = `https://picsum.photos/seed/${seed}/800`;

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