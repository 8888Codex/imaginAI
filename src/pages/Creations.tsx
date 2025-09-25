import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Share2 } from "lucide-react";

const placeholderSvg = (color: string) => `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 800'%3E%3Crect width='800' height='800' fill='%23${color}'/%3E%3C/svg%3E`;

const userCreations = [
  placeholderSvg('4B5563'),
  placeholderSvg('52525B'),
  placeholderSvg('3F3F46'),
  placeholderSvg('71717A'),
  placeholderSvg('27272A'),
  placeholderSvg('A1A1AA'),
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