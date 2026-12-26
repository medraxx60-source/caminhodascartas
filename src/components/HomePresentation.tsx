import { useQuery } from "@tanstack/react-query";
import { useRef, useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, LockKeyhole, MessageCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { helpLink } from "@/components/HelpButton";
import { listPublicReviews } from "@/lib/reviews.functions";
import { PLANS, formatBRL, type PlanId } from "@/lib/lenormand";
import heroSrc from "@/assets/caminho-das-cartas-hero.jpg";
import "./home-presentation.css";

const planIndications: Record<PlanId, string> = {
  essencial: "Dúvida pontual",
  profunda: "Explorar uma decisão",
  completa: "Visão mais ampla",
};

const faqItems = [
  {
    question: "Minha pergunta fica em sigilo?",
    answer: "Sua pergunta não aparece publicamente. Você acessa a leitura pelo seu link pessoal, sem cadastro.",
  },
  {
    question: "Como funciona o pagamento?",
    answer: "Você paga por Pix na consulta. A leitura é liberada após a confirmação. Se houver demora, seu pedido fica salvo: não pague novamente.",
  },
  {
    question: "A leitura prevê o futuro?",
    answer: "A interpretação por IA oferece reflexão, não previsões garantidas. Não substitui orientação médica, psicológica, jurídica ou financeira.",
  },
];

export function HomePresentation({ onConsult, disabled, menu }: { onConsult: (plan?: PlanId) => void; disabled: boolean; menu?: ReactNode }) {
  const plans = Object.entries(PLANS) as [PlanId, (typeof PLANS)[PlanId]][];
  const { data } = useQuery({ queryKey: ["public-reviews"], queryFn: () => listPublicReviews(), staleTime: 60_000 });
  const reviews = data?.items.filter((review) => !!review.comment?.trim()) ?? [];
  const reviewTrack = useRef<HTMLDivElement>(null);
  const [activeReview, setActiveReview] = useState(0);
  const [expandedReview, setExpandedReview] = useState<string | null>(null);
  const showReview = (index: number) => {
    const track = reviewTrack.current;
    if (!track) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
    setActiveReview(index);
  };

  return (
    <div className="home-presentation">
      <header className="home-header">
        <a className="home-brand" href="#inicio" aria-label="Caminho das Cartas — início">
          <span className="home-brand-symbol" aria-hidden="true">✦</span>
          <span>Caminho das Cartas</span>
        </a>
        <div className="home-menu">{menu}</div>
      </header>

      <div id="inicio">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <h1 id="home-title">O que as cartas revelam sobre você?</h1>
            <p>Sua pergunta, uma leitura personalizada.</p>
            <div className="home-starting-price"><span>A partir de</span><strong>{formatBRL(Math.min(...plans.map(([, p]) => p.priceCents)))}</strong></div>
            <Button className="home-primary-link" disabled={disabled} onClick={() => onConsult()}>Consultar minhas cartas <ArrowRight size={17} aria-hidden="true" /></Button>
            <span className="home-hero-note"><LockKeyhole size={14} aria-hidden="true" /> Privado · Sem cadastro · Online</span>
          </div>
          <figure className="home-hero-image">
            <img src={heroSrc} alt="Cartas do Baralho Cigano dispostas sobre tecido bordô" width={1200} height={564} fetchPriority="high" />
          </figure>
        </section>

        {reviews.length > 0 && (
          <section id="avaliacoes" className="home-section home-reviews" aria-label="Avaliações reais dos consulentes">
            <div className="home-section-heading">
              <h2>Avaliações reais</h2>
              <p><Star size={14} fill="currentColor" aria-hidden="true" /> {data!.average.toFixed(1).replace(".", ",")} de 5 · {data!.count} avaliações</p>
            </div>
            <div className="home-review-list" ref={reviewTrack} onScroll={(event) => {
              const track = event.currentTarget;
              setActiveReview(Math.round(track.scrollLeft / track.clientWidth));
            }}>
              {reviews.map((review) => (
                <figure key={review.id} className="home-review-card">
                  <div className="home-review-stars" aria-label={`${review.rating} de 5 estrelas`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill={n <= review.rating ? "currentColor" : "none"} aria-hidden="true" />)}</div>
                  <blockquote className={expandedReview === review.id ? "is-expanded" : ""}>“{review.comment}”</blockquote>
                  <figcaption>— {review.display_name || "Consulente"}</figcaption>
                  {review.comment && review.comment.length > 140 && <button className="home-review-expand" type="button" aria-expanded={expandedReview === review.id} onClick={() => setExpandedReview(expandedReview === review.id ? null : review.id)}>{expandedReview === review.id ? "Mostrar menos" : "Ler avaliação completa"}</button>}
                </figure>
              ))}
            </div>
            {reviews.length > 1 && <div className="home-review-controls">
              <button type="button" aria-label="Avaliação anterior" disabled={activeReview === 0} onClick={() => showReview(activeReview - 1)}><ChevronLeft size={18} /></button>
              <div className="home-review-dots">{reviews.map((review, index) => <button type="button" key={review.id} aria-label={`Ver avaliação ${index + 1}`} aria-current={activeReview === index ? "true" : undefined} onClick={() => showReview(index)} />)}</div>
              <button type="button" aria-label="Próxima avaliação" disabled={activeReview === reviews.length - 1} onClick={() => showReview(activeReview + 1)}><ChevronRight size={18} /></button>
            </div>}
          </section>
        )}

        <section className="home-section home-consultations" id="consultas" aria-labelledby="home-plans-title">
          <div className="home-section-heading">
            <h2 id="home-plans-title">Escolha sua tiragem</h2>
          </div>
          <div className="home-plan-list">
            {plans.map(([id, plan]) => {
              return (
                <article key={id} className={`home-plan-card ${id === "profunda" ? "home-plan-featured" : ""}`}>
                  <div className="home-plan-topline"><span>{plan.count} cartas</span></div>
                  <h3>{id === "essencial" ? "Leitura Essencial" : id === "profunda" ? "Leitura de Caminhos" : "Leitura Completa"}</h3>
                  <p className="home-plan-indication">{planIndications[id]}</p>
                  <div className="home-plan-bottom">
                    <div><strong>{formatBRL(plan.priceCents)}</strong></div>
                    <Button className="home-plan-button" disabled={disabled} onClick={() => onConsult(id)}>Escolher leitura</Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="home-section home-how" id="como-funciona" aria-labelledby="home-how-title">
          <div className="home-section-heading"><h2 id="home-how-title">Como funciona?</h2></div>
          <ol className="home-steps">
            <li><span>01</span><h3>Faça sua pergunta</h3></li>
            <li><span>02</span><h3>Escolha as cartas</h3></li>
            <li><span>03</span><h3>Receba sua leitura</h3></li>
          </ol>
          <p className="home-payment-note">Interpretação personalizada por IA.</p>
        </section>

        <section className="home-section home-faq" id="perguntas" aria-labelledby="home-faq-title">
          <div className="home-section-heading">
            <h2 id="home-faq-title">Perguntas frequentes</h2>
          </div>
          <div className="home-faq-list">
            {faqItems.map((item) => (
              <details key={item.question}>
                <summary>{item.question}<ChevronDown size={17} aria-hidden="true" /></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="home-contact">
          <a href={helpLink("planos")} target="_blank" rel="noreferrer"><MessageCircle size={17} aria-hidden="true" /> Falar pelo WhatsApp</a>
        </section>
      </div>
    </div>
  );
}
