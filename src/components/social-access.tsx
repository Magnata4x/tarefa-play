import { Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NETWORKS, socialLoginUrl } from "@/lib/tp";

type Account = { id: string; rede: string; handle: string };

export function SocialAccess({ accounts }: { accounts: Account[] }) {
  return (
    <section className="mb-9 border-b pb-7">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Minhas redes sociais</h2>
        <Button asChild variant="ghost" size="sm"><Link to="/perfil">Gerenciar</Link></Button>
      </div>
      {accounts.length ? (
        <div className="flex flex-wrap gap-3">
          {accounts.map((s) => (
            <Button key={s.id} asChild variant="outline">
              <a href={socialLoginUrl(s.rede)} target="_blank" rel="noopener noreferrer">
                {NETWORKS[s.rede]?.emoji} Entrar no {NETWORKS[s.rede]?.label ?? s.rede} · {s.handle}
                <ExternalLink />
              </a>
            </Button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Nenhuma rede cadastrada. <Link to="/perfil" className="text-primary-glow underline">Cadastre suas contas</Link> para acessá-las daqui.
        </p>
      )}
    </section>
  );
}
