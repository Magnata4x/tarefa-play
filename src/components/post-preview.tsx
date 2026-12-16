import { useState } from "react";
import {
  Bookmark,
  Camera,
  Check,
  ChevronRight,
  CircleUser,
  Clapperboard,
  GraduationCap,
  Heart,
  Home,
  MessageCircle,
  MoreHorizontal,
  Play,
  PlusSquare,
  RotateCcw,
  Search,
  Send,
  UserPlus,
  Volume2,
  VolumeX,
} from "lucide-react";
import { NETWORKS } from "@/lib/tp";
import trainingPublication from "@/assets/tarefa-play-publication.png.asset.json";

type Campaign = { titulo: string; descricao: string | null; rede: string; tipo_tarefa: string; url_alvo: string };
export type PreActions = { curtir: boolean; comentar: boolean; compartilhar: boolean; marcar: boolean; seguir: boolean; salvar: boolean };
type Action = keyof PreActions;
type Panel = "comentar" | "marcar" | "compartilhar" | "mais" | null;

const EMPTY_ACTIONS: PreActions = { curtir: false, comentar: false, compartilhar: false, marcar: false, seguir: false, salvar: false };
const LABELS: Record<Action, string> = { curtir: "Curtir", comentar: "Comentar", compartilhar: "Compartilhar", marcar: "Marcar amigos", seguir: "Seguir", salvar: "Salvar" };
const TRAINING: { action: Action; tip: string }[] = [
  { action: "curtir", tip: "Toque no coração ou dê dois toques na imagem da publicação." },
  { action: "comentar", tip: "Escreva uma opinião própria com pelo menos 10 caracteres e toque em Publicar." },
  { action: "compartilhar", tip: "Toque no avião e escolha Direct, stories ou copiar o link." },
  { action: "marcar", tip: "Abra a marcação e informe pelo menos um perfil começando com @." },
  { action: "seguir", tip: "Toque em Seguir, ao lado do nome do perfil da publicação." },
  { action: "salvar", tip: "Toque no marcador no canto direito, abaixo da publicação." },
];

/** Which simulated actions each task type requires before the validator goes to the real network. */
export function requiredActions(tipo: string): Action[] {
  switch (tipo) {
    case "curtir": return ["curtir"];
    case "comentar": return ["comentar"];
    case "compartilhar": return ["compartilhar"];
    case "seguir": return ["seguir"];
    default: return [];
  }
}

export function trainingProgress(actions: PreActions) {
  const done = TRAINING.filter(({ action }) => actions[action]).length;
  return { done, total: TRAINING.length };
}

function handleFrom(url: string) {
  try {
    const u = new URL(url);
    const seg = u.pathname.split("/").filter(Boolean)[0];
    return (seg && !["p", "reel", "watch", "video"].includes(seg) ? seg : u.hostname.replace(/^www\./, "")).replace(/^@/, "");
  } catch {
    return "anunciante";
  }
}

export function PostPreview({ campaign, onChange }: { campaign: Campaign; onChange: (a: PreActions, comment: string) => void }) {
  const [a, setA] = useState<PreActions>(EMPTY_ACTIONS);
  const [panel, setPanel] = useState<Panel>(null);
  const [comment, setComment] = useState("");
  const [friends, setFriends] = useState("");
  const [shareChoice, setShareChoice] = useState("");
  const [guide, setGuide] = useState<Action>("curtir");
  const [notice, setNotice] = useState("Toque nos recursos para praticar sem sair do treino.");
  const [expanded, setExpanded] = useState(false);
  const [showTags, setShowTags] = useState(false);
  const [muted, setMuted] = useState(true);
  const handle = handleFrom(campaign.url_alvo);
  const required = requiredActions(campaign.tipo_tarefa);
  const isInstagram = campaign.rede === "instagram";
  const progress = trainingProgress(a);
  const likes = 1200 + (a.curtir ? 1 : 0);
  const comments = 57 + (a.comentar ? 1 : 0);
  const shares = 6 + (a.compartilhar ? 1 : 0);
  const net = NETWORKS[campaign.rede]?.label ?? "Rede social";

  const update = (next: PreActions, nextComment = comment) => {
    setA(next);
    onChange(next, nextComment);
  };
  const toggle = (key: Action) => {
    update({ ...a, [key]: !a[key] });
    setNotice(a[key] ? `${LABELS[key]} desfeito no treino.` : `${LABELS[key]} concluído no treino.`);
  };
  const publishComment = () => {
    if (comment.trim().length < 10) return;
    update({ ...a, comentar: true }, comment);
    setPanel(null);
    setNotice("Comentário publicado apenas nesta simulação.");
  };
  const share = (choice: string) => {
    setShareChoice(choice);
    update({ ...a, compartilhar: true });
    setPanel(null);
    setNotice(`${choice} concluído apenas nesta simulação.`);
  };
  const markFriends = () => {
    if (!friends.includes("@")) return;
    update({ ...a, marcar: true });
    setPanel(null);
    setNotice("Amigos marcados apenas nesta simulação.");
  };
  const reset = () => {
    setA(EMPTY_ACTIONS);
    setComment("");
    setFriends("");
    setShareChoice("");
    setPanel(null);
    setExpanded(false);
    setShowTags(false);
    setNotice("Treino reiniciado. Nenhuma ação foi enviada ao Instagram.");
    onChange(EMPTY_ACTIONS, "");
  };
  const navFeedback = (label: string) => setNotice(`${label}: navegação simulada, sem abrir o Instagram.`);

  const actionButton = (action: Action, icon: React.ReactNode, onClick: () => void, count?: number) => (
    <button
      type="button"
      aria-label={LABELS[action]}
      aria-pressed={a[action]}
      onClick={onClick}
      className={`flex min-h-10 items-center gap-1 rounded-md px-1 ${guide === action ? "ring-2 ring-ig-blue ring-offset-2 ring-offset-ig-surface" : ""}`}
    >
      {icon}
      {count !== undefined && <span className="text-xs font-semibold">{count.toLocaleString("pt-BR")}</span>}
    </button>
  );

  const commentForm = (
    <div className="space-y-2 border-t border-ig-border pt-3">
      <label htmlFor="sim-comment" className="text-xs font-semibold">Seu comentário de treino</label>
      <div className="flex gap-2">
        <input
          id="sim-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Adicione um comentário…"
          className="min-w-0 flex-1 rounded-full border border-ig-border bg-ig-surface px-3 py-2 text-xs text-ig-text outline-none focus:ring-2 focus:ring-ig-blue"
        />
        <button type="button" disabled={comment.trim().length < 10} onClick={publishComment} className="text-xs font-bold text-ig-blue disabled:opacity-40">Publicar</button>
      </div>
      <p className="text-[11px] text-ig-muted">Mínimo de 10 caracteres. Escreva com suas próprias palavras.</p>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-[390px]">
      {isInstagram && (
        <div className="mb-5 rounded-xl border bg-card p-4">
          <div className="flex items-start gap-3">
            <GraduationCap className="mt-0.5 size-5 shrink-0 text-primary-glow" />
            <div>
              <h3 className="font-display text-base font-bold">Treino guiado do Instagram</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Aprenda onde fica cada recurso e pratique antes de executar a tarefa real.</p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">Arte de exemplo Tarefa Play para treinamento. Não é a publicação real da campanha e não gera recompensa.</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3" aria-label={`${progress.done} de ${progress.total} ações praticadas`}>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>
            <span className="text-xs font-semibold">{progress.done}/{progress.total}</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {TRAINING.map(({ action }) => (
              <button
                key={action}
                type="button"
                onClick={() => { setGuide(action); setNotice(TRAINING.find((item) => item.action === action)?.tip ?? ""); }}
                className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold ${guide === action ? "border-primary bg-primary/10" : "bg-background"}`}
              >
                <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${a[action] ? "border-earn bg-earn text-earn-foreground" : "border-muted-foreground"}`}>{a[action] && <Check className="size-3" />}</span>
                <span>{LABELS[action]}</span>
                {required.includes(action) && <span className="sr-only">obrigatório para esta tarefa</span>}
              </button>
            ))}
          </div>
          <p className="mt-3 rounded-lg bg-background p-3 text-xs leading-5 text-muted-foreground"><strong className="text-foreground">Como praticar {LABELS[guide].toLowerCase()}:</strong> {TRAINING.find((item) => item.action === guide)?.tip}</p>
        </div>
      )}

      <div className="overflow-hidden rounded-[2rem] border-[6px] border-ig-frame bg-ig-surface font-sans text-ig-text shadow-glow">
        <div className="flex items-center justify-between px-5 pt-2 text-[11px] font-semibold"><span>{isInstagram ? "13:48" : "9:41"}</span><span aria-hidden="true">●●● ᯤ ▮</span></div>

        {isInstagram ? (
          <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-ig-border px-4 py-2">
            <button type="button" aria-label="Abrir câmera" onClick={() => navFeedback("Câmera")} className="justify-self-start rounded p-1"><Camera className="size-5" /></button>
            <span className="font-ig-logo text-[28px] leading-none">Instagram</span>
            <button type="button" aria-label="Abrir Direct" onClick={() => navFeedback("Direct")} className="justify-self-end rounded p-1"><Send className="size-5" /></button>
          </div>
        ) : (
          <div className="flex items-center justify-between border-b border-ig-border px-4 py-2"><span className="font-display text-lg font-bold italic">{net}</span><Send className="size-5" /></div>
        )}

        <div className="flex items-center gap-2 px-3 py-2">
          <div className="size-9 shrink-0 rounded-full bg-gradient-to-tr from-ig-story-from via-ig-story-via to-ig-story-to p-[2px]"><div className="flex size-full items-center justify-center rounded-full bg-ig-surface text-xs font-bold">{handle[0]?.toUpperCase()}</div></div>
          <div className="min-w-0 flex-1 leading-tight"><p className="truncate text-[13px] font-semibold">{handle}</p><p className="mt-0.5 text-[10px] text-ig-muted">Patrocinado</p></div>
          {isInstagram && <button type="button" aria-pressed={a.seguir} onClick={() => toggle("seguir")} className={`rounded-md px-2.5 py-1.5 text-xs font-bold ${a.seguir ? "bg-ig-cta text-ig-text" : "bg-ig-blue text-ig-overlay-foreground"} ${guide === "seguir" ? "ring-2 ring-ig-blue ring-offset-2" : ""}`}>{a.seguir ? "Seguindo" : "Seguir"}</button>}
          <button type="button" aria-label="Mais opções" onClick={() => setPanel(panel === "mais" ? null : "mais")} className="rounded p-1"><MoreHorizontal className="size-5" /></button>
        </div>

        {panel === "mais" && (
          <div className="grid grid-cols-2 gap-1 border-y border-ig-border bg-ig-cta p-2 text-xs">
            <button type="button" className="rounded p-2 text-left hover:bg-ig-border" onClick={() => { setPanel("marcar"); setGuide("marcar"); }}>Marcar amigos</button>
            <button type="button" className="rounded p-2 text-left hover:bg-ig-border" onClick={() => { toggle("salvar"); setPanel(null); }}>Salvar publicação</button>
            <button type="button" className="rounded p-2 text-left hover:bg-ig-border" onClick={() => share("Copiar link")}>Copiar link</button>
            <button type="button" className="rounded p-2 text-left hover:bg-ig-border" onClick={() => { setPanel(null); setNotice("Denúncia simulada: nenhuma denúncia foi enviada."); }}>Denunciar (treino)</button>
          </div>
        )}

        <div className={`relative flex ${isInstagram ? "aspect-[855/816]" : "aspect-square p-7"} items-center justify-center overflow-hidden bg-gradient-to-br from-ig-media-from via-ig-media-via to-ig-media-to text-center`} onDoubleClick={() => { if (!a.curtir) toggle("curtir"); }}>
          {isInstagram ? <img src={trainingPublication.url} alt="Publicação de exemplo Tarefa Play para treinamento no Instagram" width={855} height={816} loading="lazy" className="block h-auto w-full" /> : <p className="font-display text-3xl font-extrabold text-ig-overlay-foreground drop-shadow">{campaign.titulo}</p>}
          {campaign.tipo_tarefa === "assistir" && <Play className="absolute size-14 fill-ig-overlay-foreground/80 text-ig-overlay-foreground/80" />}
          {isInstagram && (
            <>
              <button type="button" aria-label="Mostrar pessoas marcadas" aria-pressed={showTags} onClick={() => { setShowTags(!showTags); setGuide("marcar"); }} className="absolute bottom-3 left-3 rounded-full bg-ig-overlay p-2 text-ig-overlay-foreground"><UserPlus className="size-4" /></button>
              <button type="button" aria-label={muted ? "Ativar som" : "Desativar som"} aria-pressed={!muted} onClick={() => setMuted(!muted)} className="absolute bottom-3 right-3 rounded-full bg-ig-overlay p-2 text-ig-overlay-foreground">{muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}</button>
              {showTags && <div className="absolute bottom-14 left-3 max-w-[80%] rounded-lg bg-ig-overlay px-3 py-2 text-left text-xs text-ig-overlay-foreground"><p className="font-bold">Pessoas marcadas</p><p className="mt-1">Toque em Marcar amigos no menu para praticar.</p></div>}
            </>
          )}
        </div>

        <button type="button" onClick={() => setNotice("Saiba mais: o link real só abre quando você inicia a tarefa.")} className="flex w-full items-center justify-between border-b border-ig-border bg-ig-cta px-3 py-2.5 text-left text-xs font-semibold text-ig-blue"><span>Saiba mais</span><ChevronRight className="size-4" /></button>

        <div className="flex items-center justify-between px-3 pt-2">
          <div className="flex items-center gap-2">
            {actionButton("curtir", <Heart className={`size-6 ${a.curtir ? "fill-ig-like text-ig-like" : ""}`} />, () => toggle("curtir"), isInstagram ? likes : undefined)}
            {actionButton("comentar", <MessageCircle className={`size-6 ${a.comentar ? "text-ig-blue" : ""}`} />, () => { setPanel(panel === "comentar" ? null : "comentar"); setGuide("comentar"); }, isInstagram ? comments : undefined)}
            {actionButton("compartilhar", <Send className={`size-6 ${a.compartilhar ? "text-ig-blue" : ""}`} />, () => { setPanel(panel === "compartilhar" ? null : "compartilhar"); setGuide("compartilhar"); }, isInstagram ? shares : undefined)}
            {!isInstagram && actionButton("marcar", <UserPlus className={`size-6 ${a.marcar ? "text-ig-blue" : ""}`} />, () => setPanel(panel === "marcar" ? null : "marcar"))}
          </div>
          {actionButton("salvar", <Bookmark className={`size-6 ${a.salvar ? "fill-ig-text" : ""}`} />, () => toggle("salvar"))}
        </div>

        <div className="space-y-1.5 px-3 py-2 text-[12px] leading-[1.35]">
          <p className="font-semibold">{isInstagram && a.curtir ? `Curtido por você e outras ${Math.max(0, likes - 1).toLocaleString("pt-BR")} pessoas` : `${likes.toLocaleString("pt-BR")} curtidas`}</p>
          <p className={expanded ? "" : "line-clamp-2"}><b>{handle}</b> {campaign.descricao}</p>
          {isInstagram && <button type="button" className="text-ig-muted" onClick={() => setExpanded(!expanded)}>{expanded ? "menos" : "mais"}</button>}
          {isInstagram && <button type="button" className="block text-left text-ig-muted" onClick={() => { setPanel(panel === "comentar" ? null : "comentar"); setGuide("comentar"); }}>Ver todos os {comments} comentários</button>}
          {a.comentar && <p><b>você</b> {comment}</p>}
          {a.marcar && <p className="text-ig-blue">{friends}</p>}
          {a.compartilhar && <p className="text-[11px] text-ig-muted">{shareChoice || "Compartilhado nos seus stories"} (simulação)</p>}
          {isInstagram && <p className="pt-1 text-[10px] uppercase text-ig-muted">Há 2 horas · Ver tradução</p>}

          {panel === "comentar" && commentForm}
          {panel === "marcar" && (
            <div className="space-y-2 border-t border-ig-border pt-3">
              <label htmlFor="sim-friends" className="text-xs font-semibold">Amigos para marcar no treino</label>
              <div className="flex gap-2"><input id="sim-friends" value={friends} onChange={(event) => setFriends(event.target.value)} placeholder="@amigo1 @amigo2" className="min-w-0 flex-1 rounded-full border border-ig-border bg-ig-surface px-3 py-2 text-xs text-ig-text outline-none focus:ring-2 focus:ring-ig-blue" /><button type="button" disabled={!friends.includes("@")} onClick={markFriends} className="text-xs font-bold text-ig-blue disabled:opacity-40">Marcar</button></div>
            </div>
          )}
          {panel === "compartilhar" && (
            <div className="space-y-1 border-t border-ig-border pt-3">
              <p className="mb-2 text-xs font-semibold">Escolha como compartilhar no treino</p>
              {["Enviar no Direct", "Compartilhar nos stories", "Copiar link"].map((choice) => <button key={choice} type="button" onClick={() => share(choice)} className="block w-full rounded-md px-2 py-2 text-left text-xs hover:bg-ig-cta">{choice}</button>)}
            </div>
          )}
        </div>

        <div className="flex justify-around border-t border-ig-border px-2 py-2">
          <button type="button" aria-label="Página inicial simulada" onClick={() => navFeedback("Página inicial")}><Home className="size-5 fill-ig-text" /></button>
          <button type="button" aria-label="Pesquisa simulada" onClick={() => navFeedback("Pesquisa")}><Search className="size-5" /></button>
          <button type="button" aria-label="Criar publicação simulada" onClick={() => navFeedback("Criar publicação")}><PlusSquare className="size-5" /></button>
          <button type="button" aria-label="Reels simulado" onClick={() => navFeedback("Reels")}><Clapperboard className="size-5" /></button>
          <button type="button" aria-label="Perfil simulado" onClick={() => navFeedback("Perfil")}><CircleUser className="size-5" /></button>
        </div>
      </div>

      <p aria-live="polite" className="mt-3 rounded-lg border bg-card px-3 py-2 text-xs leading-5 text-muted-foreground">{notice}</p>

      {isInstagram ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs leading-5 text-muted-foreground">{required.length ? `Para liberar esta tarefa: ${required.map((action) => LABELS[action]).join(", ")}.` : "Esta tarefa não exige uma ação específica na prévia."}</p>
          <button type="button" onClick={reset} className="flex shrink-0 items-center gap-1 text-xs font-semibold text-primary-glow"><RotateCcw className="size-3.5" />Reiniciar</button>
        </div>
      ) : (
        <ul className="mt-4 space-y-1 text-sm">
          {(required.length ? required : (["curtir"] as Action[])).map((key) => <li key={key} className={`flex items-center gap-2 ${a[key] ? "text-earn" : "text-muted-foreground"}`}><Check className="size-4" />{LABELS[key]}{required.length ? " (obrigatório)" : " (opcional)"}</li>)}
        </ul>
      )}
      <p className="mt-3 text-xs leading-5 text-muted-foreground">Prévia simulada: nada é publicado, compartilhado ou enviado à rede. Depois, repita as ações necessárias na rede real.</p>
    </div>
  );
}
