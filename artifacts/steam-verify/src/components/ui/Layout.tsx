import { ReactNode } from "react";
import { Link } from "wouter";
import { ShieldCheck } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Image Layer */}
      <div className="fixed inset-0 z-[-2]">
        <img 
          src={`${import.meta.env.BASE_URL}images/steam-bg.png`} 
          alt="Background" 
          className="w-full h-full object-cover opacity-30 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/95 to-background" />
      </div>

      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-steam-nav/80 backdrop-blur-lg shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300 group-hover:scale-105">
              <ShieldCheck className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-white group-hover:text-primary transition-colors leading-none tracking-wide">
                Steam<span className="text-primary font-black">Guard</span>
              </h1>
              <span className="text-xs text-muted-foreground font-medium tracking-widest uppercase">Verification System</span>
            </div>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 z-0">
        {children}
      </main>
    </div>
  );
}
