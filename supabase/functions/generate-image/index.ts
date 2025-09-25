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

    // 2. Chamar a API Nano Banana para gerar a imagem
    const NANO_BANANA_API_KEY = Deno.env.get('NANO_BANANA_API_KEY');
    if (!NANO_BANANA_API_KEY) {
      throw new Error('A chave da API NANO_BANANA_API_KEY não está configurada.');
    }

    const apiResponse = await fetch('https://api.nanobanana.ai/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NANO_BANANA_API_KEY}`,
      },
      body: JSON.stringify({
        prompt: prompt,
        model: 'banana-xl', // Modelo de exemplo
        n: 1,
        size: '1024x1024',
      }),
    });

    if (!apiResponse.ok) {
      const errorBody = await apiResponse.text();
      throw new Error(`Falha na API Nano Banana: ${apiResponse.status} ${errorBody}`);
    }

    const responseData = await apiResponse.json();
    const imageUrl = responseData?.data?.[0]?.url;

    if (!imageUrl) {
      throw new Error('A resposta da API Nano Banana não continha uma URL de imagem válida.');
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