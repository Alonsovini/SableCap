"use client";

import { useState } from "react";

/**
 * Contato: o cliente monta um briefing e envia por WhatsApp ou e-mail, ou copia o texto.
 * WhatsApp e e-mail ainda estão pendentes: preencha NEXT_PUBLIC_CONTACT_WHATSAPP (só números, com país e DDD)
 * e NEXT_PUBLIC_CONTACT_EMAIL. Enquanto vazios, só o botão "Copiar briefing" aparece.
 */
const WA = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP ?? "";
const MAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

const GROUPS = [
  { id: "tipo", legend: "O que você precisa", multi: true, options: ["Cobertura de evento", "Filme ou campanha", "Fotografia", "Live & Real-Time", "360 de marca"] },
  { id: "mercado", legend: "Mercado", multi: true, options: ["Sports & Lifestyle", "Events & Culture", "Hospitality & Spaces", "Fashion & Beauty"] },
  { id: "prazo", legend: "Quando", multi: false, options: ["Este mês", "Nos próximos 3 meses", "Sem data definida"] },
] as const;

export function Contact() {
  const [picked, setPicked] = useState<Record<string, string[]>>({ tipo: [], mercado: [], prazo: [] });
  const [nome, setNome] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [msg, setMsg] = useState("");
  const [status, setStatus] = useState("");

  const toggle = (g: string, o: string, multi: boolean) =>
    setPicked((s) => {
      const cur = s[g] ?? [];
      const on = cur.includes(o);
      return { ...s, [g]: on ? cur.filter((x) => x !== o) : multi ? [...cur, o] : [o] };
    });

  const compose = () => {
    if (!picked.tipo.length && !msg.trim()) return "";
    const lines = [
      nome && `Nome: ${nome}`,
      empresa && `Empresa: ${empresa}`,
      picked.tipo.length && `Projeto: ${picked.tipo.join(", ")}`,
      picked.mercado.length && `Mercado: ${picked.mercado.join(", ")}`,
      picked.prazo.length && `Quando: ${picked.prazo.join(", ")}`,
      msg.trim() && `Sobre o projeto: ${msg.trim()}`,
    ].filter(Boolean);
    return `Olá, SABLE CAB! Quero pedir um orçamento.\n${lines.join("\n")}`;
  };

  const need = "Escolha o tipo de projeto ou escreva uma mensagem.";
  const send = (to: "wa" | "mail") => {
    const text = compose();
    if (!text) return setStatus(need);
    setStatus("");
    window.open(
      to === "wa"
        ? `https://wa.me/${WA}?text=${encodeURIComponent(text)}`
        : `mailto:${MAIL}?subject=${encodeURIComponent("Pedido de orçamento")}&body=${encodeURIComponent(text)}`,
      "_blank",
      "noopener",
    );
  };
  const copy = async () => {
    const text = compose();
    if (!text) return setStatus(need);
    try {
      await navigator.clipboard.writeText(text);
      setStatus(WA || MAIL ? "Briefing copiado." : "Briefing copiado. Cole no WhatsApp ou no e-mail da SABLE CAB.");
    } catch {
      setStatus("Não foi possível copiar. Selecione o texto da mensagem e copie.");
    }
  };

  const field = "w-full border-0 border-b border-line bg-transparent py-3 text-base text-sand outline-none transition-colors focus:border-glow";

  return (
    <form className="grid gap-7 border border-line bg-espresso/60 p-5 backdrop-blur sm:p-8" onSubmit={(e) => e.preventDefault()} noValidate>
      <span className="label">Briefing e orçamento</span>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="grid gap-1">
          <span className="label">Nome</span>
          <input className={field} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" />
        </label>
        <label className="grid gap-1">
          <span className="label">Empresa ou marca</span>
          <input className={field} value={empresa} onChange={(e) => setEmpresa(e.target.value)} autoComplete="organization" />
        </label>
      </div>
      {GROUPS.map((g) => (
        <fieldset key={g.id} className="grid gap-3">
          <legend className="label mb-3">{g.legend}</legend>
          <div className="flex flex-wrap gap-2">
            {g.options.map((o) => {
              const on = picked[g.id]?.includes(o);
              return (
                <button
                  key={o}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    toggle(g.id, o, g.multi);
                    setStatus("");
                  }}
                  className={`min-h-10 rounded-full border px-4 text-sm transition-colors ${
                    on ? "border-sand bg-sand text-espresso" : "border-line text-sand hover:border-glow"
                  }`}
                >
                  {o}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      <label className="grid gap-1">
        <span className="label">Conte sobre o projeto</span>
        <textarea className={`${field} resize-y`} rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-3">
        {WA && (
          <button type="button" className="pill pill-solid" onClick={() => send("wa")}>
            Enviar pelo WhatsApp
          </button>
        )}
        {MAIL && (
          <button type="button" className="pill pill-ghost" onClick={() => send("mail")}>
            Enviar por e-mail
          </button>
        )}
        <button type="button" className={`pill ${WA || MAIL ? "pill-ghost" : "pill-solid"}`} onClick={copy}>
          Copiar briefing
        </button>
      </div>
      <p role="status" className="-mt-3 min-h-[1.2em] text-sm text-glow">
        {status}
      </p>
    </form>
  );
}
