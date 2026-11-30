import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, LockKeyhole, MessageCircle, Pause, Play, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FAQ } from "@/components/HomeTrust";
import { helpLink } from "@/components/HelpButton";
import { listPublicReviews } from "@/lib/reviews.functions";
import { PLANS, formatBRL } from "@/lib/lenormand";
import heroSrc from "@/assets/caminho-das-cartas-hero.jpg";
import "./home-presentation.css";

export function HomePresentation({ onConsult, disabled }: { onConsult: () => void; disabled: boolean }) {
  return <div className="home-presentation">
    <img src={heroSrc} alt="Caminho das Cartas" width={1200} height={564} fetchPriority="high" className="home-hero" />
    <section className="home-intro relative mx-auto max-w-[400px] text-center">
      <h1 className="mx-auto max-w-[320px] font-display text-[28px] font-semibold leading-[1.12] tracking-normal text-gold [text-wrap:balance] sm:text-[30px]"><span className="block">O que as cartas revelam</span><span className="block">sobre você?</span></h1>
      <p className="mx-auto mt-3 max-w-[310px] text-[14px] leading-[1.45] tracking-normal text-muted-foreground [text-wrap:balance]">Faça sua pergunta e receba uma leitura personalizada do Baralho Cigano.</p>
      <div className="mt-4 space-y-1">
        <p className="text-xs leading-snug text-muted-foreground">Consultas a partir de</p>
        <p className="font-display text-[30px] font-semibold leading-none tracking-normal text-gold">{formatBRL(Math.min(...Object.values(PLANS).map(p => p.priceCents)))}</p>
      </div>
      <Button className="home-cta mt-4 h-12 w-full rounded-xl text-[15px] leading-tight tracking-normal" disabled={disabled} onClick={onConsult}>Consultar minhas cartas</Button>
      <p className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 text-xs leading-snug tracking-normal text-muted-foreground"><LockKeyhole className="h-3 w-3 shrink-0" aria-hidden="true" />Privado · Sem cadastro · Online</p>
    </section>
    <HomeReviewCarousel />
    <section aria-label="Ajuda e suporte" className="mx-auto mt-3 max-w-[400px] space-y-1 rounded-xl bg-card/50 px-3 py-2">
      <details className="group/faq">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 text-sm text-muted-foreground [&::-webkit-details-marker]:hidden">
          <CircleHelp className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
          <span className="flex-1">Dúvidas frequentes</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-gold transition-transform group-open/faq:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-2 pb-2">
          {FAQ.map(([question, answer]) => <details key={question} className="group rounded-lg border border-border/60 px-3 py-2">
            <summary className="grid min-h-8 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm text-muted-foreground [&::-webkit-details-marker]:hidden"><span className="min-w-0">{question}</span><span className="shrink-0 text-lg text-gold group-open:hidden" aria-hidden="true">+</span><span className="hidden shrink-0 text-lg text-gold group-open:inline" aria-hidden="true">−</span></summary>
            <p className="pb-2 pt-2 text-sm leading-relaxed text-muted-foreground">{answer}</p>
          </details>)}
        </div>
      </details>
      <a href={helpLink("planos")} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-md text-sm text-muted-foreground hover:text-gold">
        <MessageCircle className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
        <span className="flex-1">Suporte pelo WhatsApp</span>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
      </a>
    </section>
  </div>;
}

function HomeReviewCarousel() {
  const { data } = useQuery({ queryKey: ["public-reviews"], queryFn: () => listPublicReviews(), staleTime: 60_000 });
  const items = (data?.items.filter(r => !!r.comment?.trim()) ?? []).slice(0, 3);
  const count = items.length;
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [motion, setMotion] = useState<{ from: number; to: number; direction: number; progress: number } | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef<number | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { setReducedMotion(media.matches); };
    sync();
    if (media.addEventListener) {
      media.addEventListener("change", sync);
      return () => media.removeEventListener("change", sync);
    }
    media.addListener(sync);
    return () => media.removeListener(sync);
  }, []);

  useEffect(() => {
    setActive(0);
    setMotion(null);
    busy.current = false;
    return () => {
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
      frame.current = null;
      busy.current = false;
    };
  }, [count]);

  const move = (target: number, direction: number) => {
    if (count < 2 || busy.current) return;
    const next = (target + count) % count;
    if (next === active) return;
    setExpanded(null);
    if (reducedMotion) { setActive(next); return; }
    busy.current = true;
    let started: number | null = null;
    const from = active;
    setMotion({ from, to: next, direction, progress: 0 });
    const tick = (now: number) => {
      if (started === null) started = now;
      const fraction = Math.min(1, (now - started) / 460);
      const progress = 1 - Math.pow(1 - fraction, 3);
      if (fraction < 1) {
        setMotion({ from, to: next, direction, progress });
        frame.current = window.requestAnimationFrame(tick);
      } else {
        setActive(next);
        setMotion(null);
        frame.current = null;
        busy.current = false;
      }
    };
    frame.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (!playing || count < 2 || expanded || motion || interacting) return;
    const timer = window.setTimeout(() => {
      move(active + 1, 1);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [playing, reducedMotion, count, expanded, motion, interacting, active]);

  if (!data?.count) return null;
  return <section aria-label="Avaliações reais dos consulentes" className="mx-auto mt-6 max-w-[400px]">
    <p className="flex items-center justify-center gap-1.5 text-xs text-gold"><Star className="h-3 w-3 fill-gold" aria-hidden="true" />{data.average.toFixed(1).replace(".", ",")}/5 · {data.count} avaliações</p>
    {count > 0 && <>
      <div className="mt-2.5 w-full min-w-0" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", overflow: "hidden", touchAction: "pan-y pinch-zoom" }}
        onTouchStart={event => {
          const finger = event.touches[0];
          if (!finger) return;
          touch.current = { x: finger.clientX, y: finger.clientY };
          setInteracting(true);
        }}
        onTouchCancel={() => { touch.current = null; setInteracting(false); }}
        onTouchEnd={event => {
          const start = touch.current;
          const finger = event.changedTouches[0];
          touch.current = null;
          setInteracting(false);
          if (!start || !finger) return;
          const dx = finger.clientX - start.x;
          const dy = finger.clientY - start.y;
          if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
            const direction = dx < 0 ? 1 : -1;
            move(active + direction, direction);
          }
        }}>
        {items.map((review, index) => {
          const visible = motion ? index === motion.from || index === motion.to : index === active;
          const offset = motion
            ? index === motion.from ? -motion.direction * motion.progress * 100
              : index === motion.to ? motion.direction * (1 - motion.progress) * 100 : 0
            : 0;
          return <div key={review.id} aria-hidden={index !== active}
            style={{ gridArea: "1 / 1", minWidth: 0, paddingInline: 4, visibility: visible ? "visible" : "hidden", transform: `translate3d(${offset}%, 0, 0)`, pointerEvents: !motion && index === active ? "auto" : "none" }}>
            <figure className="rounded-xl bg-card px-3.5 py-3" style={{ margin: 0, height: "100%", boxSizing: "border-box" }} aria-label={`Avaliação ${index + 1} de ${count}`}>
              <div className="flex gap-0.5" aria-label={`${review.rating} de 5 estrelas`}>{[1, 2, 3, 4, 5].map(n => <Star key={n} className={`h-3 w-3 ${n <= review.rating ? "fill-gold text-gold" : "text-muted-foreground/40"}`} aria-hidden="true" />)}</div>
              <blockquote className={`mt-2 break-words text-[14px] leading-[1.45] tracking-normal text-muted-foreground ${expanded === review.id ? "" : "line-clamp-3"}`}>“{review.comment}”</blockquote>
              {(review.comment?.length ?? 0) > 140 && <Button variant="link" tabIndex={!motion && index === active ? 0 : -1} className="h-7 px-0 text-xs text-gold" aria-expanded={expanded === review.id} onClick={() => setExpanded(expanded === review.id ? null : review.id)}>{expanded === review.id ? "Ler menos" : "Ler mais"}</Button>}
              <figcaption className="mt-2 text-xs leading-snug text-muted-foreground">— {review.display_name || "Consulente anônimo"}</figcaption>
            </figure>
          </div>;
        })}
      </div>
      {count > 1 && <div className="relative mt-1 flex items-center justify-center">
        <Button variant="ghost" size="icon" className="h-11 w-8 shrink-0 justify-end p-0 pr-1 text-gold" aria-label="Avaliação anterior" onClick={() => move(active - 1, -1)}><ChevronLeft className="h-4 w-4" /></Button>
        <div className="flex items-center justify-center" aria-label="Escolher avaliação">{items.map((r, i) => <Button key={r.id} variant="ghost" size="icon" className="h-11 w-5 shrink-0 p-0" aria-label={`Ver avaliação ${i + 1}`} aria-current={active === i ? "true" : undefined} onClick={() => move(i, i > active ? 1 : -1)}><span className={`h-1.5 w-1.5 rounded-full ${active === i ? "bg-gold" : "bg-gold/25"}`} /></Button>)}</div>
        <Button variant="ghost" size="icon" className="h-11 w-8 shrink-0 justify-start p-0 pl-1 text-gold" aria-label="Próxima avaliação" onClick={() => move(active + 1, 1)}><ChevronRight className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" className="absolute right-0 h-11 w-9 text-gold/75" aria-label={playing ? "Pausar avaliações automáticas" : "Retomar avaliações automáticas"} onClick={() => setPlaying(value => !value)}>{playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}</Button>
      </div>}
    </>}
  </section>;
}
