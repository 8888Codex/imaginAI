import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Share2, Loader2, ImageOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { showError } from "@/utils/toast";
import { useNavigate } from "react-router-dom";

interface Creation {
  id: string;
  image_url: string;
  prompt: string;
}

const Creations = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [creations, setCreations] = useState<Creation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchCreations = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('creations')
          .select('id, image_url, prompt')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          throw error;
        }
        setCreations(data || []);
      } catch (error) {
        console.error("Erro ao buscar criações:", error);
        showError("Não foi possível carregar suas criações.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCreations();
  }, [user, navigate]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-4xl font-bold text-white mb-2">Suas Criações</h1>
      <p className="text-gray-400 mb-8">
        Aqui estão as imagens que você gerou. Baixe ou compartilhe.
      </p>

      {creations.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {creations.map((creation) => (
            <Card key={creation.id} className="overflow-hidden border-gray-800 bg-transparent rounded-lg">
              <CardContent className="p-0">
                <img src={creation.image_url} alt={creation.prompt || 'Criação'} className="w-full h-full object-cover aspect-square rounded-lg" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed border-gray-800 rounded-lg">
          <ImageOff className="mx-auto h-12 w-12 text-gray-500" />
          <h3 className="mt-4 text-lg font-medium text-white">Nenhuma criação ainda</h3>
          <p className="mt-1 text-sm text-gray-400">Comece a gerar imagens para vê-las aqui.</p>
          <Button onClick={() => navigate('/')} className="mt-6">
            <Sparkles className="mr-2 h-4 w-4" />
            Gerar primeira imagem
          </Button>
        </div>
      )}
    </div>
  );
};

export default Creations;