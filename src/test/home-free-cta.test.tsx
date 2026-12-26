import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentProps, ComponentType, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  checkFree: vi.fn(), createFree: vi.fn(), createPaid: vi.fn(), track: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-router")>(),
  Link: ({ to, ...props }: ComponentProps<"a"> & { to: string }) => <a href={to} {...props} />,
}));
vi.mock("@/lib/orders.functions", () => ({
  checkFreeReading: mocks.checkFree,
  createFreeOrder: mocks.createFree,
  createOrder: mocks.createPaid,
  retryAutomaticPix: vi.fn(), getOrderStatus: vi.fn(),
}));
vi.mock("@/lib/device-fingerprint", () => ({ getDeviceFingerprint: async () => undefined }));
vi.mock("@/lib/use-conversion", () => ({ useConversion: () => mocks.track }));
vi.mock("@/components/HomePresentation", () => ({ HomePresentation: ({ onConsult, disabled, menu }: { onConsult: () => void; disabled: boolean; menu?: ReactNode }) => <>{menu}<button disabled={disabled} onClick={() => onConsult()}>Consultar minhas cartas</button></> }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: vi.fn() } } }));
vi.mock("@/integrations/lovable/index", () => ({ lovable: { auth: {} } }));

import { Route } from "@/routes/index";
const Home = Route.options.component as ComponentType;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear(); sessionStorage.clear();
  mocks.checkFree.mockResolvedValue({ enabled: true, eligible: true, reason: "eligible" });
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const planButton = (count: number) => screen.getByRole("button", { name: new RegExp(`${count} cartas ·`) });

async function openFreeEntry() {
  fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
  const button = await screen.findByRole("button", { name: "Experimentar gratuitamente" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
}

const customQuestion = "Como posso melhorar minha comunicação com minha família?";
const back = () => fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
const chooseSubject = (name = "Amor e relacionamentos") => fireEvent.click(screen.getByRole("button", { name }));
function enterQuestion(value = customQuestion) {
  fireEvent.change(screen.getByRole("textbox"), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
}
async function openPaidEntry() {
  const cta = screen.getByRole("button", { name: "Consultar minhas cartas" });
  await waitFor(() => expect(cta).toBeEnabled());
  fireEvent.click(cta);
}
describe("três telas independentes sem alterar as regras", () => {
  for (const eligible of [true, false]) {
    it(`CTA inicia plano pago sem criar pedido (elegível: ${eligible})`, async () => {
      mocks.checkFree.mockResolvedValue({ enabled: true, eligible, reason: eligible ? "eligible" : "device_already_used" });
      render(<Home />);
      await openPaidEntry();
      expect(screen.getByRole("heading", { name: "Qual assunto deseja consultar?" })).toBeVisible();
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /5 cartas ·/ })).not.toBeInTheDocument();
      chooseSubject();
      expect(screen.getByRole("textbox")).toHaveValue("");
      expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
      expect(screen.queryByRole("button", { name: /5 cartas ·/ })).not.toBeInTheDocument();
      enterQuestion();
      expect(screen.getByRole("heading", { name: "Escolha sua consulta" })).toBeVisible();
      expect(planButton(5)).toHaveAttribute("aria-pressed", "true");
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Escolher minhas cartas" }));
      expect(screen.getByRole("heading", { name: "Escolha 5 cartas" })).toBeVisible();
      expect(screen.getByText("Respire fundo e mentalize sua pergunta.")).toBeVisible();
      expect(screen.queryByRole("heading", { name: "Antes de abrir suas cartas…" })).not.toBeInTheDocument();
      back();
      expect(screen.getByRole("heading", { name: "Escolha sua consulta" })).toBeVisible();
      expect(mocks.createFree).not.toHaveBeenCalled();
      expect(mocks.createPaid).not.toHaveBeenCalled();
    });
  }
  for (const count of [5, 7]) {
    it(`restaura plano gratuito ao retornar à home preservando pergunta própria (plano anterior: ${count})`, async () => {
      render(<Home />);
      await openFreeEntry();
      chooseSubject();
      enterQuestion();
      fireEvent.click(planButton(count));
      expect(planButton(count)).toHaveAttribute("aria-pressed", "true");
      back();
      expect(screen.getByRole("textbox")).toHaveValue(customQuestion);
      back(); back();
      await openFreeEntry();
      chooseSubject();
      expect(screen.getByRole("textbox")).toHaveValue(customQuestion);
      fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
      expect(planButton(3)).toHaveAttribute("aria-pressed", "true");
      expect(planButton(count)).toHaveAttribute("aria-pressed", "false");
      expect(mocks.createFree).not.toHaveBeenCalled();
      expect(mocks.createPaid).not.toHaveBeenCalled();
    });
  }
  it("mantém o plano pago anterior quando o visitante não é elegível", async () => {
    mocks.checkFree.mockResolvedValue({ enabled: true, eligible: false, reason: "device_already_used" });
    render(<Home />);
    await openPaidEntry();
    chooseSubject(); enterQuestion();
    fireEvent.click(planButton(7));
    back(); back(); back();
    await openPaidEntry();
    chooseSubject();
    expect(screen.getByRole("textbox")).toHaveValue(customQuestion);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(planButton(7)).toHaveAttribute("aria-pressed", "true");
    expect(mocks.createFree).not.toHaveBeenCalled();
    expect(mocks.createPaid).not.toHaveBeenCalled();
  });
  it("preserva o plano anterior ao entrar pelo assunto no menu", async () => {
    render(<Home />);
    await openFreeEntry();
    chooseSubject(); enterQuestion();
    fireEvent.click(planButton(5));
    back(); back(); back();
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Trabalho e carreira" }));
    expect(screen.getByRole("textbox")).toHaveValue(customQuestion);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(planButton(5)).toHaveAttribute("aria-pressed", "true");
    expect(mocks.createFree).not.toHaveBeenCalled();
    expect(mocks.createPaid).not.toHaveBeenCalled();
  });
});
