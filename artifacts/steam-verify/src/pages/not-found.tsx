import { Link } from "wouter";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center w-full">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel max-w-md w-full p-8 md:p-12 rounded-3xl text-center shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-destructive to-transparent opacity-50" />
        
        <div className="w-20 h-20 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-destructive/20 box-glow">
          <AlertCircle className="w-10 h-10 text-destructive" />
        </div>
        
        <h1 className="text-4xl font-display font-bold text-white mb-3">404</h1>
        <h2 className="text-xl font-medium text-white/90 mb-6">Sector Not Found</h2>
        
        <p className="text-muted-foreground mb-8">
          The requested profile or page coordinates do not exist within our databanks. The connection may have been lost.
        </p>
        
        <Link 
          href="/" 
          className="inline-flex items-center justify-center gap-2 w-full py-4 rounded-xl font-bold bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-white hover:-translate-y-0.5"
        >
          <ArrowLeft className="w-5 h-5" /> Return to Base
        </Link>
      </motion.div>
    </div>
  );
}
