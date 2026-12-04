import { useState } from "react";
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, UserPlus, Check, Home, Search, PlusSquare, Clapperboard, CircleUser, Play } from "lucide-react";
import { NETWORKS } from "@/lib/tp";

type Campaign = { titulo: string; descricao: string | null; rede: string; tipo_tarefa: string; url_alvo: string };
export type PreActions = { curtir: boolean; comentar: boolean; compartilhar: boolean; marcar: boolean; seguir: boolean; salvar: boolean };

/** Which simulated actions each task type requires before the validator goes to the real network. */
export function requiredActions(tipo: string): (keyof PreActions)[] {
  switch (tipo) {
    case "curtir": return ["curtir"];
    case "comentar": return ["comentar"];
    case "compartilhar": return ["compartilhar"];
    case "seguir": return ["seguir"];
    default: return [];
  }
}

const LABELS: Record<keyof PreActions, string> = { curtir: "Curtir", comentar: "Comentar", compartilhar: "Compartilhar", marcar: "Marcar amigos", seguir: "Seguir", salvar: "Salvar" };

function handleFrom(url: string) {
  try { const u = new URL(url); const seg = u.pathname.split("/").filter(Boolean)[0]; return (seg && !["p", "reel", "watch", "video"].includes(seg) ? seg : u.hostname.replace(/^www\./, "")).replace(/^@/, ""); } catch { return "anunciante"; }
}

export function PostPreview({ campaign, onChange }: { campaign: Campaign; onChange: (a: PreActions, comment: string) => void }) {
  const [a, setA] = useState<PreActions>({ curtir: false, comentar: false, compartilhar: false, marcar: false, seguir: false, salvar: false });
  const [panel, setPanel] = useState<"comentar" | "marcar" | null>(null);
  const [comment, setComment] = useState(""); const [friends, setFriends] = useState("");
  const handle = handleFrom(campaign.url_alvo);
  const required = requiredActions(campaign.tipo_tarefa);
  const update = (next: PreActions, c = comment) => { setA(next); onChange(next, c); };
  const toggle = (k: keyof PreActions) => update({ ...a, [k]: !a[k] });
  const likes = 1200 + (a.curtir ? 1 : 0);
  const net = NETWORKS[campaign.rede]?.label ?? "Rede social";

  return (
    <div className="mx-auto w-full max-w-[360px]">
      <div className="overflow-hidden rounded-[2rem] border-[6px] border-zinc-800 bg-white text-zinc-900 shadow-glow">
        <div className="flex items-center justify-between px-5 pt-2 text-[11px] font-semibold"><span>9:41</span><span>●●● ᯤ ▮</span></div>
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2">
          <span className="font-display text-lg font-bold italic">{net}</span>
          <Send className="size-5" />
        </div>
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="size-8 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 p-[2px]"><div className="flex size-full items-center justify-center rounded-full bg-white text-xs font-bold">{handle[0]?.toUpperCase()}</div></div>
          <div className="min-w-0 flex-1 leading-tight"><p className="truncate text-sm font-semibold">{handle}</p><p className="text-[11px] text-zinc-500">Patrocinado</p></div>
          <button type="button" onClick={() => toggle("seguir")} className={`rounded-md px-3 py-1 text-xs font-semibold ${a.seguir ? "bg-zinc-200 text-zinc-900" : "bg-sky-500 text-white"}`}>{a.seguir ? "Seguindo" : "Seguir"}</button>
          <MoreHorizontal className="size-5" />
        </div>
        <div className="relative flex aspect-square items-center justify-center bg-gradient-to-br from-fuchsia-500 via-pink-500 to-orange-400 p-6 text-center" onDoubleClick={() => !a.curtir && toggle("curtir")}>
          <p className="font-display text-3xl font-extrabold text-white drop-shadow">{campaign.titulo}</p>
          {campaign.tipo_tarefa === "assistir" && <Play className="absolute size-14 fill-white/80 text-white/80" />}
        </div>
        <div className="flex items-center justify-between bg-zinc-50 px-3 py-2 text-sm text-sky-600"><span>Saiba mais</span><span>›</span></div>
        <div className="flex items-center gap-4 px-3 pt-2">
          <button type="button" aria-label="Curtir" onClick={() => toggle("curtir")}><Heart className={`size-6 ${a.curtir ? "fill-red-500 text-red-500" : ""}`} /></button>
          <button type="button" aria-label="Comentar" onClick={() => setPanel(panel === "comentar" ? null : "comentar")}><MessageCircle className={`size-6 ${a.comentar ? "text-sky-600" : ""}`} /></button>
          <button type="button" aria-label="Compartilhar" onClick={() => toggle("compartilhar")}><Send className={`size-6 ${a.compartilhar ? "text-sky-600" : ""}`} /></button>
          <button type="button" aria-label="Marcar amigos" onClick={() => setPanel(panel === "marcar" ? null : "marcar")}><UserPlus className={`size-6 ${a.marcar ? "text-sky-600" : ""}`} /></button>
          <button type="button" aria-label="Salvar" className="ml-auto" onClick={() => toggle("salvar")}><Bookmark className={`size-6 ${a.salvar ? "fill-zinc-900" : ""}`} /></button>
        </div>
        <div className="space-y-1 px-3 py-2 text-[13px]">
          <p className="font-semibold">{likes.toLocaleString("pt-BR")} curtidas</p>
          <p className="line-clamp-2"><b>{handle}</b> {campaign.descricao}</p>
          {a.comentar && <p><b>você</b> {comment}</p>}
          {a.marcar && <p className="text-sky-700">{friends}</p>}
          {a.compartilhar && <p className="text-[11px] text-zinc-500">Compartilhado nos seus stories (simulação)</p>}
          {panel === "comentar" && <div className="flex gap-2 pt-1"><input aria-label="Seu comentário" value={comment} onChange={e => setComment(e.target.value)} placeholder="Adicione um comentário…" className="min-w-0 flex-1 rounded-full border border-zinc-300 px-3 py-1 text-xs outline-hidden" /><button type="button" disabled={comment.trim().length < 10} className="text-xs font-semibold text-sky-600 disabled:opacity-40" onClick={() => { update({ ...a, comentar: true }, comment); setPanel(null); }}>Publicar</button></div>}
          {panel === "marcar" && <div className="flex gap-2 pt-1"><input aria-label="Amigos para marcar" value={friends} onChange={e => setFriends(e.target.value)} placeholder="@amigo1 @amigo2" className="min-w-0 flex-1 rounded-full border border-zinc-300 px-3 py-1 text-xs outline-hidden" /><button type="button" disabled={!friends.includes("@")} className="text-xs font-semibold text-sky-600 disabled:opacity-40" onClick={() => { update({ ...a, marcar: true }); setPanel(null); }}>Marcar</button></div>}
        </div>
        <div className="flex justify-around border-t border-zinc-200 py-2"><Home className="size-5" /><Search className="size-5" /><PlusSquare className="size-5" /><Clapperboard className="size-5" /><CircleUser className="size-5" /></div>
      </div>
      <ul className="mt-4 space-y-1 text-sm">
        {(required.length ? required : (["curtir"] as (keyof PreActions)[])).map(k => (
          <li key={k} className={`flex items-center gap-2 ${a[k] ? "text-earn" : "text-muted-foreground"}`}><Check className="size-4" />{LABELS[k]}{required.length ? " (obrigatório)" : " (opcional)"}</li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">Prévia simulada: nada é publicado na rede. Depois, repita as mesmas ações na rede real.</p>
    </div>
  );
}
