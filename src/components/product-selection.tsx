"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import { sameColor } from "@/lib/images";
import type { ProductVariant } from "@/lib/types";

// Talla y color que eligió la clienta en la página del producto. Lo comparten la
// compra (los chips) y la galería (muestra las fotos del color elegido, 0008).

type SelVariant = Pick<ProductVariant, "size" | "color" | "stock">;

interface Selection extends ReturnType<typeof resolveSelection> {
  /** Lo que tocó la clienta (null = no ha elegido). */
  size: string | null;
  color: string | null;
  setSize: (size: string | null) => void;
  setColor: (color: string | null) => void;
}

const SelectionContext = createContext<Selection>({
  size: null,
  color: null,
  setSize: () => {},
  setColor: () => {},
  ...resolveSelection([], null, null),
});

export function ProductSelectionProvider({
  variants,
  isPreorder,
  mainColor,
  children,
}: {
  variants: SelVariant[];
  isPreorder: boolean;
  /** Color de la portada: el que se muestra elegido al entrar. */
  mainColor: string | null;
  children: ReactNode;
}) {
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const resolved = resolveSelection(variants, size, color, { isPreorder, mainColor });
  return (
    <SelectionContext.Provider value={{ size, color, setSize, setColor, ...resolved }}>{children}</SelectionContext.Provider>
  );
}

export function useProductSelection() {
  return useContext(SelectionContext);
}

/**
 * Talla y color efectivos. La talla se elige sola solo si hay una (si no, la elige
 * la clienta: una talla puesta por nosotros lleva a comprar la equivocada). El color
 * arranca en el de la portada (o el primero que se pueda pedir) y, si al cambiar de
 * talla el elegido no existe o se agotó en ella, pasa a otro que sí.
 */
export function resolveSelection(
  variants: SelVariant[],
  size: string | null,
  color: string | null,
  { isPreorder = false, mainColor = null }: { isPreorder?: boolean; mainColor?: string | null } = {}
) {
  const sizes = [...new Set(variants.map((v) => v.size))];
  const effectiveSize = size ?? (sizes.length === 1 ? sizes[0] : null);
  const inSize = variants.filter((v) => !effectiveSize || v.size === effectiveSize);
  const colors = [...new Set(inSize.map((v) => v.color).filter(Boolean))];
  const canOrder = (c: string) => isPreorder || inSize.some((v) => v.color === c && v.stock > 0);

  let effectiveColor: string | null;
  if (colors.length <= 1) effectiveColor = colors[0] ?? "";
  else if (color && colors.includes(color) && canOrder(color)) effectiveColor = color;
  else effectiveColor = colors.find((c) => sameColor(c, mainColor) && canOrder(c)) ?? colors.find(canOrder) ?? null;

  return { sizes, effectiveSize, colors, effectiveColor };
}
