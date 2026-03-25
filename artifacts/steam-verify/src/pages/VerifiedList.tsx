import { motion } from "framer-motion";
import { ShieldCheck, CalendarIcon, ExternalLink, Search } from "lucide-react";
import { useState } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useGetVerifiedAccounts } from "@workspace/api-client-react";

export default function VerifiedList() {
  const { data: accounts, isLoading } = useGetVerifiedAccounts();
  const [search, setSearch] = useState("");

  if (isLoading) {
    return <LoadingSpinner text="Loading verified accounts..." />;
  }

  const filteredAccounts = accounts?.filter(acc => 
    acc.personaName.toLowerCase().includes(search.toLowerCase()) || 
    acc.steamId.includes(search)
  ) || [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-3 flex items-center gap-4">
            Verified Accounts
            <span className="text-lg px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              {accounts?.length || 0}
            </span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            A public ledger of all authenticated and verified Steam identities within the network.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text"
            placeholder="Search name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>
      </div>

      {!filteredAccounts.length ? (
        <div className="glass-panel rounded-2xl p-12 text-center border-dashed border-white/10">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No accounts found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAccounts.map((account, i) => (
            <motion.div
              key={account.steamId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="glass-panel p-6 rounded-2xl group hover:-translate-y-1 transition-all duration-300 hover:shadow-primary/10 hover:border-primary/30"
            >
              <div className="flex items-start gap-4 mb-4">
                <img 
                  src={account.avatarFull} 
                  alt={account.personaName}
                  className="w-16 h-16 rounded-xl object-cover border border-white/10 shadow-lg group-hover:border-primary/50 transition-colors"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-white truncate" title={account.personaName}>
                    {account.personaName}
                  </h3>
                  <p className="text-xs text-muted-foreground font-mono truncate">{account.steamId}</p>
                </div>
                <div className="text-emerald-400 bg-emerald-400/10 p-2 rounded-lg" title="Verified">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {new Date(account.verifiedAt).toLocaleDateString()}
                </div>
                
                <a 
                  href={account.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-primary/20 hover:text-primary flex items-center justify-center transition-colors text-muted-foreground"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
