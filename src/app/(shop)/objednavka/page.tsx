import type { Metadata } from "next";
import Link from "next/link";
import { BottomNav } from "@/components/shop/Chrome";
import { NoDatabase } from "@/components/shop/NoDatabase";
import { ButtonLink, Card, Notice, SectionTitle } from "@/components/ui";
import { hasDatabase } from "@/db";
import { formatCzk } from "@/lib/money";
import { priceLabel } from "@/components/shop/ProductCard";
import { getProductBySlug, packagingForProduct } from "@/modules/catalog/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Objednávka" };

export default async function OrderPage(props: PageProps<"/objednavka">) {
  if (!hasDatabase()) return <NoDatabase />;
  const sp = await props.searchParams;
  const slug = typeof sp.produkt === "string" ? sp.produkt : null;
  const p = slug ? await getProductBySlug(slug) : null;
  const packagingId = typeof sp.baleni === "string" ? sp.baleni : null;
  const packaging = p && packagingId ? ((await packagingForProduct(p.id)).find((x) => x.id === packagingId) ?? null) : null;
  const label = p ? priceLabel(p) : "";
  const base = p ? (p.type === "custom_tier" && p.customMinCents ? p.customMinCents : p.priceCents) : 0;
  const total = p && packaging?.surchargeCents ? `${label.startsWith("od ") ? "od " : ""}${formatCzk(base + packaging.surchargeCents)}` : label;
  return (
    <>
      <SectionTitle>Objednávka</SectionTitle>
      <div className="flex flex-col gap-3 px-4 py-1.5">
        {p && (
          <Card>
            <dl className="flex flex-col gap-2 text-[14px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="font-extrabold">{p.name}</dt>
                <dd className="nums whitespace-nowrap font-extrabold">{label}</dd>
              </div>
              {packaging && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted">Balení: {packaging.name}</dt>
                  <dd className="nums whitespace-nowrap">{packaging.surchargeCents ? `+ ${formatCzk(packaging.surchargeCents)}` : "v ceně"}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3 border-t border-line pt-2">
                <dt className="font-extrabold">Celkem bez dopravy</dt>
                <dd className="nums whitespace-nowrap text-[18px] font-extrabold text-brand-text">{total}</dd>
              </div>
            </dl>
          </Card>
        )}
        <Notice tone="info">
          Online objednávku s výběrem termínu a platbou kartou připravujeme. Zatím objednáte telefonicky nebo zprávou na
          Instagramu, stačí říct název kytice.
        </Notice>
        <ButtonLink href="tel:+420732466589">Zavolat +420 732 466 589</ButtonLink>
        <ButtonLink href="https://www.instagram.com/kytky_plzen/" variant="secondary" target="_blank" rel="noreferrer">
          Napsat na Instagram @kytky_plzen
        </ButtonLink>
        <Link href={p ? `/${p.type === "addon" ? "doplnky" : "kytice"}/${p.slug}` : "/"} className="inline-flex min-h-[44px] items-center justify-center text-[14px] font-bold text-brand-text">
          <span aria-hidden="true">‹</span>&nbsp;{p ? "Zpět na detail" : "Zpět do nabídky"}
        </Link>
      </div>
      <div className="flex-1" />
      <BottomNav current="/objednavka" />
    </>
  );
}
