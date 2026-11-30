import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, LockKeyhole, MessageCircle, Star } from "lucide-react";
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
  return <section aria-label="Avaliações reais dos consulentes" className="mx-auto mt-6 max-w-[400px]">
    <p className="flex items-center justify-center gap-1.5 text-xs text-gold"><Star className="h-3 w-3 fill-gold" aria-hidden="true" />{data.average.toFixed(1).replace(".", ",")}/5 · {data.count} avaliações</p>
    {items.length > 0 && <>
      <div ref={viewport} className="no-scrollbar mt-2.5 flex snap-x snap-mandatory overflow-x-auto" onScroll={event => {
        const el = event.currentTarget;
        if (el.clientWidth) setActive(Math.round(el.scrollLeft / el.clientWidth));
      }}>
        {items.map((review, index) => <figure key={review.id} className="w-full min-w-0 shrink-0 snap-center rounded-xl bg-card px-3.5 py-3" aria-label={`Avaliação ${index + 1} de ${items.length}`}>
          <div className="flex gap-0.5" aria-label={`${review.rating} de 5 estrelas`}>{[1, 2, 3, 4, 5].map(n => <Star key={n} className={`h-3 w-3 ${n <= review.rating ? "fill-gold text-gold" : "text-muted-foreground/40"}`} aria-hidden="true" />)}</div>
          <blockquote className={`mt-2 break-words text-[14px] leading-[1.45] tracking-normal text-muted-foreground ${expanded === review.id ? "" : "line-clamp-3"}`}>“{review.comment}”</blockquote>
          {(review.comment?.length ?? 0) > 140 && <Button variant="link" className="h-7 px-0 text-xs text-gold" aria-expanded={expanded === review.id} onClick={() => setExpanded(expanded === review.id ? null : review.id)}>{expanded === review.id ? "Ler menos" : "Ler mais"}</Button>}
          <figcaption className="mt-2 text-xs leading-snug text-muted-foreground">— {review.display_name || "Consulente anônimo"}</figcaption>
        </figure>)}
      </div>
      {items.length > 1 && <div className="mt-1 flex items-center justify-center gap-1">
        <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 text-gold" aria-label="Avaliação anterior" disabled={active === 0} onClick={() => move(active - 1)}><ChevronLeft className="h-4 w-4" /></Button>
        <div className="flex min-w-0 flex-wrap items-center justify-center" aria-label="Escolher avaliação">{items.map((r, i) => <Button key={r.id} variant="ghost" size="icon" className="h-8 w-6 shrink-0" aria-label={`Ver avaliação ${i + 1}`} aria-current={active === i ? "true" : undefined} onClick={() => move(i)}><span className={`h-1.5 w-1.5 rounded-full ${active === i ? "bg-gold" : "bg-gold/25"}`} /></Button>)}</div>
        <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 text-gold" aria-label="Próxima avaliação" disabled={active >= items.length - 1} onClick={() => move(active + 1)}><ChevronRight className="h-4 w-4" /></Button>
      </div>}
    </>}
  </section>;
}