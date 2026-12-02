import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";

import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductSelectionProvider } from "@/components/product-selection";
import { Badge } from "@/components/ui";
import { SITE_URL } from "@/lib/env";
import { formatMoney, parseProductId, productHref, productSlug } from "@/lib/format";
import { imageUrl, thumbOrFull } from "@/lib/images";
import { fetchProduct, fetchSettings, isAvailable } from "@/lib/queries";
import { getPublicSupabase } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

// cache(): generateMetadata y la página piden el mismo producto; así es una sola consulta
const load = cache(async (slug: string) => {
  const id = parseProductId(slug);
  if (!id) return null;
  const product = await fetchProduct(getPublicSupabase(), id);
  return product?.is_active ? product : null;
});

export async function generateMetadata(props: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await load(slug).catch(() => null);
  if (!product) return { title: "Producto no disponible" };

  const description = `${formatMoney(product.price)} · ${
    product.mode === "preorder" ? "Sobre pedido" : "Entrega inmediata"
  }${product.description ? ` · ${product.description.slice(0, 140)}` : ""}`;
  const cover = imageUrl(product.product_images[0]?.path);

  return {
    title: product.name,
    description,
    alternates: { canonical: productHref(product.id, product.name) },
    // Vista previa al compartir el enlace por WhatsApp/Facebook
    openGraph: {
      title: `${product.name} — ${formatMoney(product.price)}`,
      description,
      url: productHref(product.id, product.name),
      images: cover ? [{ url: cover, alt: product.name }] : undefined,
    },
  };
}

export default async function ProductPage(props: PageProps<"/producto/[slug]">) {
  const { slug } = await props.params;
  // Producto y ajustes en paralelo (el WhatsApp de la tienda es opcional)
  const [product, settings] = await Promise.all([load(slug), fetchSettings(getPublicSupabase()).catch(() => null)]);
  if (!product) notFound();

  // Si el nombre cambió, redirige a la URL correcta (evita duplicados en Google)
  const canonical = productSlug(product.id, product.name);
  if (slug !== canonical) permanentRedirect(`/producto/${canonical}`);

  const isPreorder = product.mode === "preorder";
  const url = `${SITE_URL}${productHref(product.id, product.name)}`;

  // Datos estructurados para Google (precio y disponibilidad)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || undefined,
    image: product.product_images.map((i) => imageUrl(i.path)),
    offers: {
      "@type": "Offer",
      priceCurrency: "MXN",
      price: Number(product.price).toFixed(2),
      availability: isAvailable(product)
        ? isPreorder
          ? "https://schema.org/PreOrder"
          : "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url,
    },
  };

  return (
    // La talla y el color elegidos los comparten la galería y la compra
    <ProductSelectionProvider
      variants={product.product_variants}
      isPreorder={isPreorder}
      // Al entrar se ve elegido el color de la portada (la primera foto con color)
      mainColor={product.product_images.find((i) => i.color)?.color ?? null}>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <ProductGallery
          images={product.product_images.map((i) => ({ src: imageUrl(i.path)!, thumb: imageUrl(thumbOrFull(i))!, color: i.color }))}
          alt={product.name}
        />

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            {isPreorder ? (
              <Badge className="bg-ink text-paper">Sobre pedido</Badge>
            ) : (
              <Badge className="bg-success-soft text-success">Entrega inmediata</Badge>
            )}
            <h1 className="font-display text-3xl leading-tight font-semibold text-balance md:text-4xl">{product.name}</h1>
            <p className="text-2xl font-semibold">{formatMoney(product.price)}</p>
          </div>

          {isPreorder && (
            <p className="rounded-xl bg-surface p-4 text-sm">
              Lo pedimos especialmente para ti
              {product.preorder_days ? `; llega en aproximadamente ${product.preorder_days} días` : ""}. Se pide un
              anticipo al confirmar.
            </p>
          )}

          <ProductPurchase product={product} whatsappNumber={settings?.whatsapp_number ?? ""} url={url} />

          {product.description && (
            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-semibold">Descripción</h2>
              <p className="whitespace-pre-line text-muted">{product.description}</p>
            </div>
          )}
        </div>
      </div>
    </ProductSelectionProvider>
  );
}
