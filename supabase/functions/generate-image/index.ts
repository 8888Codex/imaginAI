import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Nenhum token de autorização fornecido.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    const jwt = authHeader.replace('Bearer ', '')

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: `Bearer ${jwt}` } } }
    )

    const { data: { user } } = await supabaseClient.auth.getUser(jwt)
    if (!user) {
      return new Response(JSON.stringify({ error: 'Usuário não autenticado.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Verificar créditos do usuário
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('credits')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      throw new Error('Não foi possível encontrar o perfil do usuário.');
    }

    if (profile.credits <= 0) {
      return new Response(JSON.stringify({ error: 'Você não tem créditos suficientes.' }), {
        status: 402,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { prompt } = await req.json()
    if (!prompt) {
      return new Response(JSON.stringify({ error: "O prompt é obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    // 2. Chamar a API da Google para gerar a imagem
    const GOOGLE_API_KEY = Deno.env.get('NANO_BANANA_API_KEY');
    if (!GOOGLE_API_KEY) {
      throw new Error('A chave da API da Google (NANO_BANANA_API_KEY) não está configurada.');
    }

    // NOTA: Este é um endpoint hipotético baseado em estruturas de API comuns.
    // A API exata para este modelo pode variar.
    const apiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${GOOGLE_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      }),
    });

    if (!apiResponse.ok) {
      const errorBody = await apiResponse.json();
      throw new Error(`Falha na API da Google: ${errorBody.error.message}`);
    }

    const responseData = await apiResponse.json();
    // A estrutura da resposta da Google API precisa ser analisada para encontrar a URL da imagem.
    // Isto é uma suposição e pode precisar de ajuste.
    const imageUrl = responseData?.candidates?.[0]?.content?.parts?.[0]?.fileData?.uri;

    if (!imageUrl) {
      throw new Error('A resposta da API da Google não continha uma URL de imagem válida.');
    }

    // 3. Salvar a criação no banco de dados
    const { error: insertError } = await supabaseClient
      .from('creations')
      .insert({ user_id: user.id, prompt: prompt, image_url: imageUrl });

    if (insertError) throw insertError;

    // 4. Deduzir um crédito
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({ credits: profile.credits - 1 })
      .eq('id', user.id);

    if (updateError) throw updateError;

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