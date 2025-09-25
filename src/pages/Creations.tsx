import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Share2 } from "lucide-react";

const userCreations = [
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800",
  "https://images.unsplash.com/photo-1532372576292-a459dd158a3c?q=80&w=800",
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?q=80&w=800",
  "https://images.unsplash.com/photo-1543946207-f0383ded8a59?q=80&w=800",
  "https://images.unsplash.com/photo-1587589298233-34f0a9a6821a?q=80&w=800",
  "https://images.unsplash.com/photo-1516617442634-75379da9ca16?q=80&w=800",
];

const Creations = () => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-white mb-2">Suas Criações</h1>
      <p className="text-gray-400 mb-8">
        Aqui estão as imagens que você gerou. Baixe ou compartilhe.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {userCreations.map((src, index) => (
          <Card key={index} className="overflow-hidden border-gray-800 bg-transparent rounded-lg">
            <CardContent className="p-0">
              <img src={src} alt={`Criação ${index + 1}`} className="w-full h-full object-cover aspect-square rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-center space-x-4 mt-12">
        <Button size="lg">
          <Sparkles className="mr-2 h-4 w-4" />
          Gerar Novamente
        </Button>
        <Button size="lg" variant="secondary">
          <Share2 className="mr-2 h-4 w-4" />
          Compartilhar Tudo
        </Button>
      </div>
    </div>
  );
};

export default Creations;