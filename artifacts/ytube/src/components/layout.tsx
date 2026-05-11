import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useUser, useClerk, Show } from "@clerk/react";
import { Search, Home, ListVideo, LogOut, Menu, History } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export function Layout({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get("q");
    if (q) {
      setLocation(`/search?q=${encodeURIComponent(q.toString())}`);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground" dir="rtl">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-background/95 backdrop-blur z-50 border-b border-border flex items-center px-4 justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="w-5 h-5" />
          </Button>
          <Link href="/" className="flex items-center gap-2" data-testid="link-home">
            <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="YTube Logo" className="w-8 h-8" />
            <span className="text-xl font-bold tracking-tight text-white hidden sm:block">
              Y<span className="text-primary">Tube</span>
            </span>
          </Link>
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4 flex items-center gap-2">
          <Input 
            name="q" 
            placeholder="بحث..." 
            className="w-full bg-card border-border h-10 rounded-full px-4" 
            data-testid="input-search"
          />
          <Button type="submit" variant="secondary" size="icon" className="rounded-full h-10 w-10 shrink-0" data-testid="button-search">
            <Search className="w-4 h-4" />
          </Button>
        </form>

        <div className="flex items-center gap-4">
          <Show when="signed-in">
            <Button variant="ghost" size="icon" onClick={() => signOut()} data-testid="button-signout">
              <LogOut className="w-5 h-5 text-muted-foreground" />
            </Button>
            <Avatar className="w-8 h-8 cursor-pointer" data-testid="img-avatar">
              <AvatarImage src={user?.imageUrl} />
              <AvatarFallback>{user?.firstName?.[0] || 'U'}</AvatarFallback>
            </Avatar>
          </Show>
          <Show when="signed-out">
            <Link href="/sign-in" className="inline-flex items-center justify-center rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background border border-primary text-primary hover:bg-primary/10 h-10 py-2 px-4" data-testid="link-signin">
              تسجيل الدخول
            </Link>
          </Show>
        </div>
      </header>

      {/* Sidebar & Content */}
      <div className="flex pt-16 h-screen">
        <aside className="w-64 border-l border-border bg-background hidden md:flex flex-col py-4 gap-2 sticky top-16 h-[calc(100vh-64px)] overflow-y-auto">
          <nav className="flex flex-col px-2 gap-1">
            <Link href="/home" className="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-card transition-colors" data-testid="nav-home">
              <Home className="w-5 h-5" />
              <span className="font-medium">الرئيسية</span>
            </Link>
            <Show when="signed-in">
              <Link href="/playlists" className="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-card transition-colors" data-testid="nav-playlists">
                <ListVideo className="w-5 h-5" />
                <span className="font-medium">قوائم التشغيل</span>
              </Link>
            </Show>
            <Link href="/history" className="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-card transition-colors" data-testid="nav-history">
              <History className="w-5 h-5" />
              <span className="font-medium">تاريخ المشاهدة</span>
            </Link>
          </nav>
          <div className="mt-auto px-4 py-4 text-xs text-muted-foreground border-t border-border">
            &copy; 2024 YTube - منصة خالية من الإعلانات
          </div>
        </aside>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 relative">
          {children}
        </main>
      </div>
    </div>
  );
}