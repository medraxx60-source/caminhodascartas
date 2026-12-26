import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, ChevronDown, LockKeyhole, MessageCircle, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { helpLink } from "@/components/HelpButton";
import { listPublicReviews } from "@/lib/reviews.functions";
import { PLANS, formatBRL, type PlanId } from "@/lib/lenormand";
import heroSrc from "@/assets/caminho-das-cartas-hero.jpg";
import "./home-presentation.css";

const planDescriptions: Record<PlanId, { indication: string; description: string }> = {
  essencial: {
    indication: "Para uma dúvida pontual",
    description: "Uma leitura objetiva para observar sua situação por outro ângulo.",
  },
  profunda: {
    indication: "Para explorar uma decisão",
    description: "Considere raízes, desafios e possibilidades antes de escolher.",
  },
  completa: {
    indication: "Para situações com várias camadas",
    description: "Uma leitura mais ampla para relacionar diferentes aspectos do mesmo tema.",
  },
};

const faqItems = [
  {
    question: "O que é o Baralho Cigano Lenormand?",
    answer: "É um baralho de 36 cartas com símbolos do cotidiano. As combinações ajudam a explorar uma pergunta por diferentes perspectivas.",
  },
  {
    question: "Como funciona a consulta?",
    answer: "Você escolhe o assunto, escreve sua pergunta, seleciona as cartas e recebe uma interpretação personalizada. Nas consultas pagas, o Pix é confirmado antes da liberação da leitura.",
  },
  {
    question: "Minha pergunta fica em sigilo?",
    answer: "Sua pergunta é usada para preparar a leitura e não aparece publicamente. O acesso à interpretação é feito por um link pessoal.",
  },
  {
    question: "Como faço o pagamento?",
    answer: "O pagamento é feito por Pix dentro do próprio fluxo da consulta. Você verá as instruções e a confirmação na tela.",
  },
  {
    question: "A leitura prevê o futuro?",
    answer: "A proposta é oferecer reflexão e novas perspectivas, não previsões garantidas. A leitura não substitui orientação médica, psicológica, jurídica ou financeira.",
  },
];

export function HomePresentation({ onConsult, disabled }: { onConsult: (plan?: PlanId) => void; disabled: boolean }) {
  const plans = Object.entries(PLANS) as [PlanId, (typeof PLANS)[PlanId]][];
  const { data } = useQuery({ queryKey: ["public-reviews"], queryFn: () => listPublicReviews(), staleTime: 60_000 });
  const reviews = (data?.items.filter((review) => !!review.comment?.trim()) ?? []).slice(0, 2);

  return (
    <div className="home-presentation">
      <header className="home-header">
        <a className="home-brand" href="#inicio" aria-label="Caminho das Cartas — início">
          <span className="home-brand-symbol" aria-hidden="true">✦</span>
          <span>Caminho das Cartas</span>
        </a>
        <nav className="home-nav" aria-label="Navegação principal">
          <a href="#como-funciona">Como funciona</a>
          <a href="#consultas">Consultas</a>
          <a href="#abordagem">Nossa abordagem</a>
          <a href="#perguntas">Dúvidas</a>
        </nav>
      </header>

      <main id="inicio">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <span className="home-eyebrow">CONSULTAS COM BARALHO CIGANO</span>
            <h1 id="home-title">Um novo olhar para sua pergunta.</h1>
            <p>Escolha uma tiragem Lenormand para refletir sobre uma dúvida, uma decisão ou um momento de mudança.</p>
            <a className="home-primary-link" href="#consultas">Ver opções de leitura <ArrowRight size={17} aria-hidden="true" /></a>
            <span className="home-hero-note"><LockKeyhole size={14} aria-hidden="true" /> Tiragens de 3, 5 ou 7 cartas</span>
          </div>
          <figure className="home-hero-image">
            <img src={heroSrc} alt="Cartas do Baralho Cigano dispostas sobre tecido bordô" width={1200} height={564} fetchPriority="high" />
            <figcaption>Uma pausa para olhar sua questão com mais perspectiva.</figcaption>
          </figure>
        </section>

        <section className="home-section home-how" id="como-funciona" aria-labelledby="home-how-title">
          <div className="home-section-heading">
            <span className="home-eyebrow">SIMPLES E INTUITIVO</span>
            <h2 id="home-how-title">Da pergunta à leitura</h2>
          </div>
          <ol className="home-steps">
            <li><span>01</span><div><h3>Escolha a profundidade</h3><p>Compare tiragens de 3, 5 ou 7 cartas de acordo com o que deseja explorar.</p></div></li>
            <li><span>02</span><div><h3>Formule sua pergunta</h3><p>Escolha um tema e escreva o que gostaria de compreender melhor.</p></div></li>
            <li><span>03</span><div><h3>Receba sua leitura</h3><p>As cartas são interpretadas em conjunto para oferecer novas perspectivas.</p></div></li>
          </ol>
        </section>

        <section className="home-section home-consultations" id="consultas" aria-labelledby="home-plans-title">
          <div className="home-section-heading">
            <span className="home-eyebrow">ESCOLHA SUA TIRAGEM</span>
            <h2 id="home-plans-title">Qual leitura faz sentido para você?</h2>
            <p>O número de cartas amplia a profundidade da tiragem. Compare as opções antes de escolher.</p>
          </div>
          <div className="home-plan-list">
            {plans.map(([id, plan]) => {
              const copy = planDescriptions[id];
              return (
                <article key={id} className={`home-plan-card ${id === "profunda" ? "home-plan-featured" : ""}`}>
                  <div className="home-plan-topline"><span>{plan.count} cartas</span>{id === "profunda" && <span className="home-plan-tag">Tiragem intermediária</span>}</div>
                  <h3>{id === "essencial" ? "Leitura Essencial" : id === "profunda" ? "Leitura de Caminhos" : "Leitura Completa"}</h3>
                  <p className="home-plan-indication">{copy.indication}</p>
                  <p className="home-plan-description">{copy.description}</p>
                  <div className="home-plan-bottom">
                    <div><strong>{formatBRL(plan.priceCents)}</strong><span>pagamento único</span></div>
                    <Button className="home-plan-button" disabled={disabled} onClick={() => onConsult(id)}>Escolher leitura</Button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="home-payment-note"><ShieldCheck size={15} aria-hidden="true" /> Pagamento via Pix. Você verá a confirmação antes de receber sua leitura.</p>
        </section>

        <section className="home-section home-approach" id="abordagem" aria-labelledby="home-approach-title">
          <div className="home-section-heading">
            <span className="home-eyebrow">NOSSA ABORDAGEM</span>
            <h2 id="home-approach-title">Reflexão, sem promessas.</h2>
            <p>O Lenormand é um baralho de 36 cartas. A leitura combina seus símbolos para explorar uma pergunta, não para dar uma resposta definitiva.</p>
          </div>
          <div className="home-principles">
            <div><Check size={17} aria-hidden="true" /><p><strong>Símbolos em contexto</strong><span>O significado de cada carta considera a pergunta e as demais cartas da tiragem.</span></p></div>
            <div><Check size={17} aria-hidden="true" /><p><strong>A decisão é sua</strong><span>A leitura oferece perspectivas, sem decidir por você ou substituir orientação profissional.</span></p></div>
            <div><Check size={17} aria-hidden="true" /><p><strong>Privacidade respeitada</strong><span>Sua pergunta é utilizada no processo da consulta e não é exibida publicamente.</span></p></div>
          </div>
        </section>

        {reviews.length > 0 && (
          <section className="home-section home-reviews" aria-label="Avaliações reais dos consulentes">
            <div className="home-section-heading">
              <span className="home-eyebrow">EXPERIÊNCIAS COMPARTILHADAS</span>
              <h2>O que dizem os consulentes</h2>
              <p><Star size={14} fill="currentColor" aria-hidden="true" /> {data!.average.toFixed(1).replace(".", ",")} de 5 · {data!.count} avaliações</p>
            </div>
            <div className="home-review-list">
              {reviews.map((review) => (
                <figure key={review.id} className="home-review-card">
                  <div className="home-review-stars" aria-label={`${review.rating} de 5 estrelas`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill={n <= review.rating ? "currentColor" : "none"} aria-hidden="true" />)}</div>
                  <blockquote>“{review.comment}”</blockquote>
                  <figcaption>— {review.display_name || "Consulente"}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="home-section home-faq" id="perguntas" aria-labelledby="home-faq-title">
          <div className="home-section-heading">
            <span className="home-eyebrow">AINDA TEM DÚVIDAS?</span>
            <h2 id="home-faq-title">Antes de começar</h2>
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
          <div><span className="home-eyebrow">PRECISA DE AJUDA?</span><h2>Estamos aqui para ajudar.</h2></div>
          <a href={helpLink("planos")} target="_blank" rel="noreferrer"><MessageCircle size={17} aria-hidden="true" /> Falar pelo WhatsApp</a>
        </section>
      </main>
    </div>
  );
}
