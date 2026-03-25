import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ShieldCheck, Gamepad2, Users } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Authenticate", icon: Gamepad2 },
    { href: "/verified", label: "Verified Accounts", icon: Users },
  ];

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

          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200">
                  <span className={cn(
                    "relative z-10 flex items-center gap-2",
                    isActive ? "text-white" : "text-muted-foreground hover:text-white"
                  )}>
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-white/10 rounded-lg z-0"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 z-0">
        {children}
      </main>
    </div>
  );
}
