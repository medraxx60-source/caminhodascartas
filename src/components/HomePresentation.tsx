import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, LockKeyhole, MessageCircle, Star, Sparkles, ShieldCheck, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FAQ } from "@/components/HomeTrust";
import { helpLink } from "@/components/HelpButton";
import { listPublicReviews } from "@/lib/reviews.functions";
import { PLANS, formatBRL, type PlanId } from "@/lib/lenormand";
import heroSrc from "@/assets/caminho-das-cartas-hero.jpg";
import "./home-presentation.css";

export function HomePresentation({ onConsult, disabled }: { onConsult: (plan?: PlanId) => void; disabled: boolean }) {
  const plans = Object.entries(PLANS) as [PlanId, (typeof PLANS)[PlanId]][];
  return <div className="home-presentation">
    <div className="home-topline"><span className="home-brand-mark">✦</span><span>CAMINHO DAS CARTAS</span><span className="home-topline-rule" /></div>
    <div className="home-hero-wrap">
      <img src={heroSrc} alt="Mesa de Baralho Cigano com cartas e elementos dourados" width={1200} height={564} fetchPriority="high" className="home-hero" />
      <div className="home-hero-shade" />
      <div className="home-hero-copy">
        <span className="home-eyebrow"><Sparkles size={13}/> UMA PAUSA PARA OUVIR SUA INTUIÇÃO</span>
        <h1>Encontre clareza<br/><em>no seu caminho.</em></h1>
        <p>Faça sua pergunta e receba uma interpretação personalizada do Baralho Cigano.</p>
        <div className="home-hero-trust"><span><LockKeyhole size={13}/> Privado</span><span>·</span><span>Sem cadastro</span><span>·</span><span>Online</span></div>
      </div>
    </div>

    <section className="home-plans" aria-labelledby="home-plans-title">
      <div className="home-section-heading">
        <span className="home-eyebrow">ESCOLHA SUA EXPERIÊNCIA</span>
        <h2 id="home-plans-title">Uma leitura para cada momento</h2>
        <p>Escolha a profundidade da sua consulta. Você verá o valor antes de continuar.</p>
      </div>
      <div className="home-plan-grid">
        {plans.map(([id, plan]) => <article key={id} className={`home-plan-card ${id === "profunda" ? "home-plan-featured" : ""}`}>
          {id === "profunda" && <span className="home-plan-ribbon">MAIS DETALHADA</span>}
          <span className="home-plan-count">{plan.count} CARTAS</span>
          <h3>{plan.name}</h3>
          <p className="home-plan-description">{id === "essencial" ? "Uma visão objetiva para sua pergunta." : id === "profunda" ? "Explore raízes, desafios e possibilidades." : "Uma leitura ampla, com mais pontos de reflexão."}</p>
          <div className="home-plan-price">{formatBRL(plan.priceCents)}</div>
          <p className="home-plan-caption">pagamento único</p>
          <Button className="home-plan-button" disabled={disabled} onClick={() => onConsult(id)}>Escolher {plan.count} cartas</Button>
        </article>)}
      </div>
      <p className="home-price-note"><ShieldCheck size={14}/> Pagamento via Pix · Sua leitura é liberada após a confirmação.</p>
    </section>

    <section className="home-how">
      <div className="home-section-heading"><span className="home-eyebrow">SIMPLES E INTUITIVO</span><h2>Como funciona</h2></div>
      <div className="home-how-grid">
        <div><span>01</span><h3>Faça sua pergunta</h3><p>Escolha o assunto e escreva o que deseja compreender.</p></div>
        <div><span>02</span><h3>Escolha suas cartas</h3><p>Concentre-se na sua intenção e selecione as cartas.</p></div>
        <div><span>03</span><h3>Receba sua leitura</h3><p>Após o pagamento, sua interpretação fica disponível online.</p></div>
      </div>
    </section>

    <section className="home-cta-panel">
      <span className="home-eyebrow">SEU MOMENTO, SUA PERGUNTA</span>
      <h2>O primeiro passo é olhar para dentro.</h2>
      <Button className="home-cta" disabled={disabled} onClick={() => onConsult("profunda")}>Começar minha consulta <ArrowUpRight size={17}/></Button>
      <p><LockKeyhole size={13}/> Sua pergunta é tratada com privacidade.</p>
    </section>
    <HomeReviewCarousel />
    <section aria-label="Ajuda e suporte" className="home-support">
      <details className="group/faq">
        <summary><CircleHelp size={19}/><span>Dúvidas frequentes</span><ChevronDown size={16}/></summary>
        <div className="home-faq-content">{FAQ.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </details>
      <a href={helpLink("planos")} target="_blank" rel="noreferrer"><MessageCircle size={18}/><span>Suporte pelo WhatsApp</span><ArrowUpRight size={16}/></a>
    </section>
  </div>;
}

function HomeReviewCarousel() {
  const { data } = useQuery({ queryKey: ["public-reviews"], queryFn: () => listPublicReviews(), staleTime: 60_000 });
  const items = (data?.items.filter(r => !!r.comment?.trim()) ?? []).slice(0, 3);
  const count = items.length;
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);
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
    if (count < 2 || expanded || motion || interacting) return;
    const timer = window.setTimeout(() => {
      move(active + 1, 1);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, count, expanded, motion, interacting, active]);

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
      </div>}
    </>}
  </section>;
}
