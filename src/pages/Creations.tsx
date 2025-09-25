import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sparkles, Loader2, ImageOff, Trash2, Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { showError, showSuccess } from "@/utils/toast";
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
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedCreationId, setSelectedCreationId] = useState<string | null>(null);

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

        if (error) throw error;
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

  const handleCopyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    showSuccess("Prompt copiado para a área de transferência!");
  };

  const handleDeleteCreation = async () => {
    if (!selectedCreationId) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('creations')
        .delete()
        .eq('id', selectedCreationId);

      if (error) throw error;

      setCreations(creations.filter((c) => c.id !== selectedCreationId));
      showSuccess("Criação excluída com sucesso.");
    } catch (error) {
      console.error("Erro ao excluir criação:", error);
      showError("Não foi possível excluir a criação.");
    } finally {
      setIsDeleting(false);
      setSelectedCreationId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <>
      <div>
        <h1 className="text-4xl font-bold text-white mb-2">Suas Criações</h1>
        <p className="text-gray-400 mb-8">
          Aqui estão as imagens que você gerou. Copie o prompt ou exclua-as.
        </p>

        {creations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {creations.map((creation) => (
              <Card key={creation.id} className="overflow-hidden border-gray-800 bg-gray-900/50 rounded-lg flex flex-col group">
                <div className="relative">
                  <img src={creation.image_url} alt={creation.prompt || 'Criação'} className="w-full h-full object-cover aspect-square" />
                  <div className="absolute top-2 right-2 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="icon" variant="secondary" onClick={() => handleCopyPrompt(creation.prompt)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="destructive" onClick={() => setSelectedCreationId(creation.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4 text-sm text-gray-400 flex-grow">
                  <p className="line-clamp-2">{creation.prompt}</p>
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

      <AlertDialog open={!!selectedCreationId} onOpenChange={() => setSelectedCreationId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente sua criação.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCreation} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Creations;