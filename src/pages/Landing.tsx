import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { showError, showSuccess } from "@/utils/toast";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const recentExamples = [
  'https://picsum.photos/seed/dyad1/800',
  'https://picsum.photos/seed/dyad2/800',
  'https://picsum.photos/seed/dyad3/800',
  'https://picsum.photos/seed/dyad4/800',
  'https://picsum.photos/seed/dyad5/800',
  'https://picsum.photos/seed/dyad6/800',
];

const Landing = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerateImage = async () => {
    if (!user) {
      showError("Você precisa estar logado para gerar imagens.");
      navigate('/login');
      return;
    }

    if (profile && profile.credits !== null && profile.credits <= 0) {
      showError("Você não tem créditos suficientes para gerar uma imagem.");
      return;
    }

    if (!prompt.trim()) {
      showError("Por favor, insira uma descrição para gerar a imagem.");
      return;
    }

    setIsLoading(true);
    setGeneratedImage(null);

    try {
      const { data, error } = await supabase.functions.invoke("generate-image", {
        body: { prompt },
      });

      if (error) {
        let detailedError = error.message;
        // Tenta extrair a mensagem de erro específica do corpo da resposta da função
        if (error.context && typeof error.context.json === 'function') {
          try {
            const errorJson = await error.context.json();
            if (errorJson.error) {
              detailedError = errorJson.error;
            }
          } catch (e) {
            // Ignora se a análise falhar, mantém a mensagem original
          }
        }
        
        if (error.context?.status === 402) {
          throw new Error("Você não tem créditos suficientes.");
        }
        throw new Error(detailedError);
      }
      
      if (data.error) {
        throw new Error(data.error);
      }

      setGeneratedImage(data.imageUrl);
      showSuccess("Sua imagem foi gerada com sucesso!");
      refreshProfile(); // Atualiza o saldo de créditos na UI

    } catch (error) {
      console.error("Falha ao gerar imagem:", error);
      const errorMessage = error instanceof Error ? error.message : "Ocorreu um erro desconhecido.";
      showError(`Erro ao gerar imagem: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="text-center">
      <h1 className="text-4xl md:text-6xl font-bold text-white mt-16 mb-4 leading-tight">
        Transforme suas <br /> palavras em arte
      </h1>
      <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto">
        Gere imagens incríveis a partir de simples descrições de texto com o poder da IA.
      </p>
      
      <div className="max-w-2xl mx-auto">
        <div className="flex space-x-2">
          <Input 
            type="text" 
            placeholder="Um astronauta cavalgando um unicórnio no espaço..." 
            className="flex-grow bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isLoading}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerateImage()}
          />
          <Button size="lg" onClick={handleGenerateImage} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Gerando..." : "Gerar"}
          </Button>
        </div>
      </div>

      {generatedImage && (
        <div className="mt-12">
          <h2 className="text-3xl font-bold text-white mb-8">Sua criação</h2>
          <Card className="max-w-lg mx-auto overflow-hidden border-gray-800 bg-transparent rounded-lg">
            <CardContent className="p-0">
              <img src={generatedImage} alt={prompt} className="w-full h-full object-cover aspect-square rounded-lg" />
            </CardContent>
          </Card>
        </div>
      )}

      <div className="mt-24">
        <h2 className="text-3xl font-bold text-white mb-8">Exemplos recentes</h2>
        <div className="grid grid-cols-2 md-grid-cols-3 lg:grid-cols-6 gap-4">
          {recentExamples.map((src, index) => (
            <Card key={index} className="overflow-hidden border-gray-800 bg-transparent rounded-lg">
              <CardContent className="p-0">
                <img src={src} alt={`Exemplo ${index + 1}`} className="w-full h-full object-cover aspect-square rounded-lg" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Landing;