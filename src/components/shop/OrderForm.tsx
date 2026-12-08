"use client";

import { useState, type ReactNode } from "react";
import type { PackagingOption } from "@/db/schema";
import { formatCzk } from "@/lib/money";

/**
 * Výběr balení a tlačítko Objednat. Je to obyčejný GET formulář na /objednavka,
 * takže funguje i bez JavaScriptu; ten jen přepočítává cenu na tlačítku.
 */
export function OrderForm({
  slug,
  packaging,
  baseCents,
  label,
  from,
  children,
}: {
  slug: string;
  packaging: PackagingOption[];
  /** cena, ke které se přičítá příplatek za balení */
  baseCents: number;
  /** popisek ceny bez příplatku, např. "510 Kč" nebo "od 95 Kč / ks" */
  label: string;
  /** cena je "od" */
  from: boolean;
  children?: ReactNode;
}) {
  const initial = packaging.find((p) => p.isDefault) ?? packaging[0];
  const [selected, setSelected] = useState(initial?.id ?? "");
  const surcharge = packaging.find((p) => p.id === selected)?.surchargeCents ?? 0;
  const total = surcharge > 0 ? `${from ? "od " : ""}${formatCzk(baseCents + surcharge)}` : label;

  return (
    <form action="/objednavka" className="flex flex-1 flex-col">
      <input type="hidden" name="produkt" value={slug} />
      {packaging.length > 0 && (
        <fieldset className="mx-4 mb-3 flex flex-col gap-3 rounded-card border border-line bg-card p-4">
          <legend className="float-left text-[15px] font-extrabold">Balení</legend>
          <div className="clear-both flex flex-col gap-2">
            {packaging.map((pk) => (
              <label
                key={pk.id}
                className="press flex min-h-[52px] cursor-pointer items-center gap-3 rounded-field border-[1.5px] border-line-2 bg-white px-3 py-2 has-[:checked]:border-brand has-[:checked]:bg-blush has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-soft"
              >
                <input
                  type="radio"
                  name="baleni"
                  value={pk.id}
                  checked={selected === pk.id}
                  onChange={() => setSelected(pk.id)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border-2 border-line-2 after:h-3 after:w-3 after:scale-50 after:rounded-full after:bg-brand after:opacity-0 after:transition-[scale,opacity] after:duration-150 peer-checked:border-brand peer-checked:after:scale-100 peer-checked:after:opacity-100"
                />
                <span className="flex-1 text-[14px] font-bold">
                  {pk.name}
                  {pk.description && <small className="block text-[12px] font-semibold text-muted">{pk.description}</small>}
                </span>
                <span className="nums whitespace-nowrap text-[14px] font-extrabold">
                  {pk.surchargeCents ? `+ ${formatCzk(pk.surchargeCents)}` : "v ceně"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {children}

      <div className="flex-1" />
      <div className="safe-bottom sticky bottom-0 bg-gradient-to-b from-transparent to-bg px-4 pt-2.5">
        <button
          type="submit"
          className="press inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[16px] bg-brand px-4 text-[16px] font-extrabold text-white hover:bg-brand-strong"
        >
          Objednat
          <span className="nums ml-auto opacity-95" aria-live="polite">
            {total}
          </span>
        </button>
      </div>
    </form>
  );
}
