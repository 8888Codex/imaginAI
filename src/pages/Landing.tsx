import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const recentExamples = [
  "https://images.unsplash.com/photo-1679678691006-4a8c484c8a6f?q=80&w=800",
  "https://images.unsplash.com/photo-1557098922-4701f442445b?q=80&w=800",
  "https://images.unsplash.com/photo-1501862702358-a86b8293f125?q=80&w=800",
  "https://images.unsplash.com/photo-1629579912221-2d0558b07108?q=80&w=800",
  "https://images.unsplash.com/photo-1518314916387-3342f8b3b137?q=80&w=800",
  "https://images.unsplash.com/photo-1558562805-4bf1e2a72488?q=80&w=800",
];

const Landing = () => {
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
          />
          <Button size="lg">Gerar</Button>
        </div>
      </div>

      <div className="mt-24">
        <h2 className="text-3xl font-bold text-white mb-8">Exemplos recentes</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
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