import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentProps, ComponentType } from "react";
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
vi.mock("@/components/HomePresentation", () => ({ HomePresentation: ({ onConsult, disabled }: { onConsult: () => void; disabled: boolean }) => <button disabled={disabled} onClick={onConsult}>Consultar minhas cartas</button> }));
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

describe("entradas da nova home sem alterar as regras", () => {
  for (const eligible of [true, false]) {
    it(`CTA inicia um plano pago sem criar pedido (elegível: ${eligible})`, async () => {
      mocks.checkFree.mockResolvedValue({ enabled: true, eligible, reason: eligible ? "eligible" : "device_already_used" });
      render(<Home />);
      const cta = screen.getByRole("button", { name: "Consultar minhas cartas" });
      await waitFor(() => expect(cta).toBeEnabled());
      fireEvent.click(cta);
      expect(planButton(5)).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(screen.getByRole("button", { name: "Amor e relacionamentos" }));
      expect(screen.getByRole("textbox")).toHaveValue("");
      expect(mocks.createFree).not.toHaveBeenCalled();
      expect(mocks.createPaid).not.toHaveBeenCalled();
    });
  }

  for (const count of [5, 7]) {
    it(`substitui o plano pago de ${count} cartas pelo gratuito após voltar à home, preservando pergunta própria`, async () => {
      render(<Home />);
      await openFreeEntry();
      fireEvent.click(screen.getByRole("button", { name: "Amor e relacionamentos" }));
      expect(screen.getByRole("textbox")).toHaveValue("");
      const question = "Como posso melhorar minha comunicação com minha família?";
      fireEvent.change(screen.getByRole("textbox"), { target: { value: question } });
      fireEvent.click(planButton(count));
      expect(planButton(count)).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
      await openFreeEntry();
      expect(planButton(3)).toHaveAttribute("aria-pressed", "true");
      expect(planButton(count)).toHaveAttribute("aria-pressed", "false");
      expect(screen.getByRole("textbox")).toHaveValue(question);
      expect(mocks.createFree).not.toHaveBeenCalled();
      expect(mocks.createPaid).not.toHaveBeenCalled();
    });
  }

  it("mantém o plano pago anterior quando o visitante não é elegível", async () => {
    mocks.checkFree.mockResolvedValue({ enabled: true, eligible: false, reason: "device_already_used" });
    render(<Home />);
    const cta = screen.getByRole("button", { name: "Consultar minhas cartas" });
    await waitFor(() => expect(cta).toBeEnabled());
    fireEvent.click(cta);
    fireEvent.click(planButton(7));
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    fireEvent.click(screen.getByRole("button", { name: "Consultar minhas cartas" }));
    expect(planButton(7)).toHaveAttribute("aria-pressed", "true");
    expect(mocks.createFree).not.toHaveBeenCalled();
    expect(mocks.createPaid).not.toHaveBeenCalled();
  });

  for (const entry of ["Trabalho e carreira"]) {
    it(`preserva o plano anterior ao entrar por ${entry}`, async () => {
      render(<Home />);
      await openFreeEntry();
      fireEvent.click(planButton(5));
      fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
      fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      fireEvent.click(screen.getByRole("button", { name: entry }));
      await waitFor(() => expect(planButton(5)).toHaveAttribute("aria-pressed", "true"));
      if (entry === "Trabalho e carreira") expect(screen.getByRole("textbox")).toHaveValue("");
      expect(mocks.createFree).not.toHaveBeenCalled();
      expect(mocks.createPaid).not.toHaveBeenCalled();
    });
  }
});