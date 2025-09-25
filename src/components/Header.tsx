import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const isCreationsPage = location.pathname === "/creations";

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-2">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 0L32 16L16 32L0 16L16 0Z" fill="#4F46E5"/>
          </svg>
          <span className="text-2xl font-bold text-white">
            {isCreationsPage ? "Imaginify" : "ImaginAI"}
          </span>
        </Link>
        <nav className="hidden md:flex items-center space-x-8">
          {isCreationsPage ? (
            <>
              <Link to="/" className="text-gray-300 hover:text-white">Início</Link>
              <Link to="#" className="text-gray-300 hover:text-white">Explorar</Link>
              <Link to="/creations" className="text-white font-semibold">Criar</Link>
            </>
          ) : (
            <>
              <Link to="/" className="text-gray-300 hover:text-white">Início</Link>
              <Link to="#" className="text-gray-300 hover:text-white">Planos</Link>
              <Link to="#" className="text-gray-300 hover:text-white">API</Link>
              <Link to="#" className="text-gray-300 hover:text-white">Comunidade</Link>
              <Link to="#" className="text-gray-300 hover:text-white">Ajuda</Link>
            </>
          )}
        </nav>
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <Button variant="ghost" size="icon">
                <Bell className="h-6 w-6 text-gray-300" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="cursor-pointer">
                    <AvatarImage src={user.user_metadata.avatar_url} />
                    <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate('/account')} className="cursor-pointer">
                    <UserIcon className="mr-2 h-4 w-4" />
                    <span>Minha Conta</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button onClick={() => navigate('/login')}>Entrar</Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;