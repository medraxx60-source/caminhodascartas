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
  const [position, setPosition] = useState(1);
  const [animate, setAnimate] = useState(false);
  const [moving, setMoving] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const lock = useRef(false);
  const active = count > 1 ? ((position - 1 + count) % count) : 0;
  const slides = count > 1 ? [items[count - 1]!, ...items, items[0]!] : items;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(media.matches);
      if (media.matches) setPlaying(false);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    lock.current = false;
    setAnimate(false);
    setMoving(false);
    setPosition(count > 1 ? 1 : 0);
  }, [count]);

  const finish = () => {
    if (!lock.current) return;
    setAnimate(false);
    if (position === 0) setPosition(count);
    else if (position === count + 1) setPosition(1);
    lock.current = false;
    setMoving(false);
  };

  // A timed fallback also handles interrupted transitions in mobile WebViews.
  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(finish, 550);
    return () => window.clearTimeout(timer);
  }, [moving, position, count]);

  const move = (target: number) => {
    if (count < 2 || lock.current || target === position) return;
    setExpanded(null);
    if (reducedMotion) {
      setAnimate(false);
      setPosition(((target - 1 + count) % count) + 1);
      return;
    }
    lock.current = true;
    setAnimate(true);
    setMoving(true);
    setPosition(target);
  };

  // Restart the dwell time after every manual navigation; only the pause
  // control, expanded feedback or an ongoing gesture suspends rotation.
  useEffect(() => {
    if (!playing || reducedMotion || count < 2 || expanded || moving || interacting) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) move(position + 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, count, expanded, moving, interacting, position]);

  if (!data?.count) return null;
  return <section aria-label="Avaliações reais dos consulentes" className="mx-auto mt-6 max-w-[400px]">
    <p className="flex items-center justify-center gap-1.5 text-xs text-gold"><Star className="h-3 w-3 fill-gold" aria-hidden="true" />{data.average.toFixed(1).replace(".", ",")}/5 · {data.count} avaliações</p>
    {count > 0 && <>
      <div className="home-review-viewport relative mt-2.5 w-full min-w-0 overflow-hidden" style={{ width: "100%", overflow: "hidden", touchAction: "pan-y pinch-zoom" }}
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
          if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) move(position + (dx < 0 ? 1 : -1));
        }}>
        <div ref={node => {
            node?.style.setProperty("transition", animate && !reducedMotion ? "transform 460ms cubic-bezier(.22,.61,.36,1)" : "none", "important");
          }} className={`home-review-track flex w-full min-w-0 items-stretch ${animate ? "is-moving" : ""}`}
          style={{ display: "flex", flexDirection: "row", width: "100%", minWidth: 0, alignItems: "stretch", transform: `translate3d(${-(count > 1 ? position : 0) * 100}%, 0, 0)` }}
          onTransitionEnd={event => {
            if (event.target === event.currentTarget && event.propertyName === "transform") finish();
          }}>
          {slides.map((review, index) => {
            const clone = count > 1 && (index === 0 || index === count + 1);
            const visible = !clone && index === (count > 1 ? active + 1 : 0);
            return <div key={`${review.id}-${index}`} className="home-review-slide w-full min-w-0 shrink-0 basis-full px-1" style={{ flex: "0 0 100%", width: "100%", minWidth: 0, boxSizing: "border-box", paddingInline: 4 }} aria-hidden={!visible}>
              <figure className="h-full rounded-xl bg-card px-3.5 py-3" style={{ margin: 0, height: "100%", boxSizing: "border-box" }} aria-label={`Avaliação ${count > 1 ? ((index - 1 + count) % count) + 1 : 1} de ${count}`}>
                <div className="flex gap-0.5" aria-label={`${review.rating} de 5 estrelas`}>{[1, 2, 3, 4, 5].map(n => <Star key={n} className={`h-3 w-3 ${n <= review.rating ? "fill-gold text-gold" : "text-muted-foreground/40"}`} aria-hidden="true" />)}</div>
                <blockquote className={`mt-2 break-words text-[14px] leading-[1.45] tracking-normal text-muted-foreground ${expanded === review.id ? "" : "line-clamp-3"}`}>“{review.comment}”</blockquote>
                {(review.comment?.length ?? 0) > 140 && <Button variant="link" tabIndex={visible ? 0 : -1} className="h-7 px-0 text-xs text-gold" aria-expanded={expanded === review.id} onClick={() => setExpanded(expanded === review.id ? null : review.id)}>{expanded === review.id ? "Ler menos" : "Ler mais"}</Button>}
                <figcaption className="mt-2 text-xs leading-snug text-muted-foreground">— {review.display_name || "Consulente anônimo"}</figcaption>
              </figure>
            </div>;
          })}
        </div>
      </div>
      {count > 1 && <div className="relative mt-1 flex items-center justify-center">
        <Button variant="ghost" size="icon" className="h-11 w-8 shrink-0 justify-end p-0 pr-1 text-gold" aria-label="Avaliação anterior" onClick={() => move(position - 1)}><ChevronLeft className="h-4 w-4" /></Button>
        <div className="flex items-center justify-center" aria-label="Escolher avaliação">{items.map((r, i) => <Button key={r.id} variant="ghost" size="icon" className="h-11 w-5 shrink-0 p-0" aria-label={`Ver avaliação ${i + 1}`} aria-current={active === i ? "true" : undefined} onClick={() => move(i + 1)}><span className={`h-1.5 w-1.5 rounded-full ${active === i ? "bg-gold" : "bg-gold/25"}`} /></Button>)}</div>
        <Button variant="ghost" size="icon" className="h-11 w-8 shrink-0 justify-start p-0 pl-1 text-gold" aria-label="Próxima avaliação" onClick={() => move(position + 1)}><ChevronRight className="h-4 w-4" /></Button>
        {!reducedMotion && <Button variant="ghost" size="icon" className="absolute right-0 h-11 w-9 text-gold/75" aria-label={playing ? "Pausar avaliações automáticas" : "Retomar avaliações automáticas"} onClick={() => setPlaying(value => !value)}>{playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}</Button>}
      </div>}
    </>}
  </section>;
}
