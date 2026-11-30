import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Layers, LockKeyhole, MessageCircle, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FAQ } from "@/components/HomeTrust";
import { listPublicReviews } from "@/lib/reviews.functions";
import { PLANS, formatBRL } from "@/lib/lenormand";
import cardBack from "@/assets/card-back.jpg";
import "./home-presentation.css";

export function HomePresentation({ onConsult, disabled }: { onConsult: () => void; disabled: boolean }) {
  return <div className="home-presentation">
    <div className="home-banner" aria-hidden="true">
      <Sparkles className="home-star home-star-left" />
      <Sparkles className="home-star home-star-right" />
      <img src={cardBack} alt="" className="home-fan home-fan-left" />
      <img src={cardBack} alt="" className="home-fan home-fan-right" />
      <img src={cardBack} alt="" className="home-fan home-fan-center" />
    </div>
    <section className="pt-3 text-center">
      <h1 className="mx-auto max-w-[320px] font-display text-[26px] font-semibold leading-[1.05] text-gold sm:max-w-sm sm:text-3xl">O que as cartas revelam sobre você?</h1>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">Faça sua pergunta e receba uma leitura personalizada do Baralho Cigano.</p>
      <p className="mt-3 text-xs text-muted-foreground">Consultas a partir de</p>
      <p className="mt-0.5 font-display text-3xl font-semibold leading-none text-gold">{formatBRL(Math.min(...Object.values(PLANS).map(p => p.priceCents)))}</p>
      <Button className="home-cta mt-4 h-12 w-full rounded-xl text-base" disabled={disabled} onClick={onConsult}>Consultar minhas cartas</Button>
      <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><LockKeyhole className="h-3 w-3 shrink-0" aria-hidden="true" />Privado · Sem cadastro · Online</p>
    </section>
    <HomeReviewCarousel />
    <section className="mt-5 border-t border-border/60 pt-4 text-center">
      <h2 className="font-display text-2xl font-semibold text-gold">Como funciona?</h2>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[{ Icon: MessageCircle, label: "Faça sua pergunta" }, { Icon: Layers, label: "Escolha suas cartas" }, { Icon: Sparkles, label: "Receba sua leitura" }].map(({ Icon, label }) => <div key={label} className="min-w-0"><Icon className="mx-auto mb-2 h-6 w-6 text-gold" strokeWidth={1.25} aria-hidden="true" /><p className="mx-auto max-w-24 text-xs leading-snug text-muted-foreground">{label}</p></div>)}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Interpretação personalizada por IA.</p>
    </section>
    <section className="mt-5 border-t border-border/60 pt-4">
      <h2 className="mb-2 text-center font-display text-2xl font-semibold text-gold">Perguntas frequentes</h2>
      {FAQ.map(([question, answer]) => <details key={question} className="group border-b border-border/50 py-3">
        <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm text-muted-foreground"><span className="min-w-0">{question}</span><span className="shrink-0 text-lg text-gold group-open:hidden" aria-hidden="true">+</span><span className="hidden shrink-0 text-lg text-gold group-open:inline" aria-hidden="true">−</span></summary>
        <p className="pt-3 text-sm leading-relaxed text-muted-foreground">{answer}</p>
      </details>)}
    </section>
  </div>;
}

function HomeReviewCarousel() {
  const { data } = useQuery({ queryKey: ["public-reviews"], queryFn: () => listPublicReviews(), staleTime: 60_000 });
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);
  const items = data?.items.filter(r => !!r.comment?.trim()) ?? [];
  const move = (index: number) => {
    const el = viewport.current;
    if (!el) return;
    const next = Math.max(0, Math.min(items.length - 1, index));
    el.scrollTo({ left: next * el.clientWidth, behavior: "auto" });
    setActive(next);
  };
  if (!data?.count) return null;
  return <section aria-label="Avaliações reais dos consulentes" className="mt-5 border-t border-border/60 pt-4">
    <p className="flex items-center justify-center gap-1.5 text-xs text-gold"><Star className="h-3 w-3 fill-gold" aria-hidden="true" />{data.average.toFixed(1).replace(".", ",")}/5 · {data.count} avaliações</p>
    {items.length > 0 && <>
      <div ref={viewport} className="no-scrollbar mt-3 flex snap-x snap-mandatory overflow-x-auto" onScroll={event => {
        const el = event.currentTarget;
        if (el.clientWidth) setActive(Math.round(el.scrollLeft / el.clientWidth));
      }}>
        {items.map((review, index) => <figure key={review.id} className="w-full min-w-0 shrink-0 snap-center rounded-xl bg-card px-4 py-3" aria-label={`Avaliação ${index + 1} de ${items.length}`}>
          <div className="flex gap-0.5" aria-label={`${review.rating} de 5 estrelas`}>{[1, 2, 3, 4, 5].map(n => <Star key={n} className={`h-3 w-3 ${n <= review.rating ? "fill-gold text-gold" : "text-muted-foreground/40"}`} aria-hidden="true" />)}</div>
          <blockquote className={`mt-2 break-words text-sm leading-relaxed text-muted-foreground ${expanded === review.id ? "" : "line-clamp-3"}`}>“{review.comment}”</blockquote>
          {(review.comment?.length ?? 0) > 140 && <Button variant="link" className="h-7 px-0 text-xs text-gold" aria-expanded={expanded === review.id} onClick={() => setExpanded(expanded === review.id ? null : review.id)}>{expanded === review.id ? "Ler menos" : "Ler mais"}</Button>}
          <figcaption className="mt-2 text-xs text-muted-foreground">— {review.display_name || "Consulente anônimo"}</figcaption>
        </figure>)}
      </div>
      {items.length > 1 && <div className="mt-1 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gold" aria-label="Avaliação anterior" disabled={active === 0} onClick={() => move(active - 1)}><ChevronLeft className="h-4 w-4" /></Button>
        <div className="flex min-w-0 flex-wrap justify-center" aria-label="Escolher avaliação">{items.map((r, i) => <Button key={r.id} variant="ghost" size="icon" className="h-6 w-6" aria-label={`Ver avaliação ${i + 1}`} aria-current={active === i ? "true" : undefined} onClick={() => move(i)}><span className={`h-1.5 w-1.5 rounded-full ${active === i ? "bg-gold" : "bg-gold/25"}`} /></Button>)}</div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gold" aria-label="Próxima avaliação" disabled={active >= items.length - 1} onClick={() => move(active + 1)}><ChevronRight className="h-4 w-4" /></Button>
      </div>}
    </>}
  </section>;
}