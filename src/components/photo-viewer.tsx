"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { type PointerEvent, useEffect, useRef, useState } from "react";

import { cn } from "./ui";

type ViewerImage = { src: string; thumb: string };
type Zoom = { s: number; x: number; y: number };

const NO_ZOOM: Zoom = { s: 1, x: 0, y: 0 };
/** Acercamiento con un toque (o clic) y máximo al pellizcar. */
const TAP_ZOOM = 2.5;
const MAX_ZOOM = 4;
/** Dos toques en menos de esto (ms) y casi en el mismo punto (px) acercan o alejan. */
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_PX = 30;
/** Marca de la entrada del historial que abre el visor (el botón "atrás" lo cierra). */
const HISTORY_KEY = "shedayViewer";

/**
 * Visor de fotos a pantalla completa. Desliza entre fotos; en celular acerca con
 * doble toque o pellizco y se arrastra para recorrer la foto; en escritorio, un
 * clic acerca y la foto sigue al cursor. Esc o "atrás" lo cierran.
 */
export function PhotoViewer({
  images,
  alt,
  start,
  onClose,
}: {
  images: ViewerImage[];
  alt: string;
  start: number;
  /** Recibe la foto que se estaba viendo, para dejar la galería en la misma. */
  onClose: (index: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const [zoom, setZoom] = useState<Zoom>(NO_ZOOM);
  /** Con un dedo encima, la foto sigue al dedo sin animación. */
  const [touching, setTouching] = useState(false);
  const zoomed = zoom.s > 1;

  // Gestos: dedos sobre la foto, inicio del gesto y último toque (para el doble toque)
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ zoom: Zoom; mid: { x: number; y: number }; dist: number; moved: boolean } | null>(null);
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    const el = track.current!;
    el.scrollLeft = start * el.clientWidth;
    // Sin esto, la página de atrás se desplaza al deslizar dentro del visor
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    // "Atrás" (sobre todo en Android) cierra el visor en vez de salir del producto
    if (!history.state?.[HISTORY_KEY]) history.pushState({ ...history.state, [HISTORY_KEY]: true }, "");
    const onPop = () => d.close();
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      html.style.overflow = prevOverflow;
    };
    // Solo al abrir: `start` no cambia mientras el visor está abierto
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleClose() {
    if (history.state?.[HISTORY_KEY]) history.back();
    onClose(index);
  }

  function goTo(i: number) {
    const el = track.current;
    if (!el || i < 0 || i >= images.length) return;
    setZoom(NO_ZOOM);
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  function onScroll() {
    const el = track.current!;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) {
      setIndex(i);
      setZoom(NO_ZOOM);
    }
  }

  /** Mantiene la foto acercada dentro de su cuadro (sin dejar ver de más por los lados). */
  function clamp(z: Zoom, box: DOMRect): Zoom {
    const s = Math.min(MAX_ZOOM, Math.max(1, z.s));
    const mx = ((s - 1) * box.width) / 2;
    const my = ((s - 1) * box.height) / 2;
    return { s, x: Math.min(mx, Math.max(-mx, z.x)), y: Math.min(my, Math.max(-my, z.y)) };
  }

  /** Acerca dejando quieto el punto (px, py) de la pantalla. */
  function zoomAt(px: number, py: number, s: number, from: Zoom, box: DOMRect): Zoom {
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    // Punto de la foto (sin acercar) que está bajo el dedo o el cursor
    const ux = (px - cx - from.x) / from.s;
    const uy = (py - cy - from.y) / from.s;
    return clamp({ s, x: px - cx - ux * s, y: py - cy - uy * s }, box);
  }

  function toggleZoom(px: number, py: number, box: DOMRect) {
    setZoom(zoomed ? NO_ZOOM : zoomAt(px, py, TAP_ZOOM, NO_ZOOM, box));
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse") return;
    setTouching(true);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      gesture.current = {
        zoom,
        mid: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 },
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        moved: true,
      };
    } else if (pts.length === 1) {
      gesture.current = { zoom, mid: pts[0], dist: 0, moved: false };
    }
    // Acercada, la foto se arrastra con el dedo aunque salga del cuadro
    if (zoomed || pts.length === 2) e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === "mouse") {
      // Escritorio: acercada, la foto sigue al cursor (el borde de la foto en el borde del cuadro)
      if (!zoomed) return;
      const fx = (e.clientX - box.left) / box.width - 0.5;
      const fy = (e.clientY - box.top) / box.height - 0.5;
      setZoom(clamp({ s: zoom.s, x: -fx * (zoom.s - 1) * box.width, y: -fy * (zoom.s - 1) * box.height }, box));
      return;
    }
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    const pts = [...pointers.current.values()];
    if (pts.length === 2 && g.dist > 0) {
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const s = g.zoom.s * (Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) / g.dist);
      // Pellizco: escala desde el punto medio y lo sigue si los dedos se mueven
      const z = zoomAt(g.mid.x, g.mid.y, s, g.zoom, box);
      setZoom(clamp({ s: z.s, x: z.x + mid.x - g.mid.x, y: z.y + mid.y - g.mid.y }, box));
    } else if (pts.length === 1) {
      const dx = pts[0].x - g.mid.x;
      const dy = pts[0].y - g.mid.y;
      if (Math.hypot(dx, dy) > 8) g.moved = true;
      if (g.zoom.s > 1) setZoom(clamp({ s: g.zoom.s, x: g.zoom.x + dx, y: g.zoom.y + dy }, box));
    }
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === "mouse") {
      if (e.button === 0) toggleZoom(e.clientX, e.clientY, box);
      return;
    }
    const wasTap = pointers.current.size === 1 && gesture.current && !gesture.current.moved;
    pointers.current.delete(e.pointerId);
    const left = [...pointers.current.values()];
    if (left.length === 0) setTouching(false);
    // Al soltar un dedo del pellizco, el otro sigue arrastrando desde donde está
    gesture.current = left.length === 1 ? { zoom, mid: left[0], dist: 0, moved: true } : null;
    if (zoom.s < 1.05 && zoomed) setZoom(NO_ZOOM);
    if (!wasTap) return;
    const now = e.timeStamp;
    const prev = lastTap.current;
    if (prev && now - prev.t < DOUBLE_TAP_MS && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < DOUBLE_TAP_PX) {
      lastTap.current = null;
      toggleZoom(e.clientX, e.clientY, box);
    } else {
      lastTap.current = { t: now, x: e.clientX, y: e.clientY };
    }
  }

  function onPointerCancel(e: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId);
    gesture.current = null;
    if (pointers.current.size === 0) setTouching(false);
  }

  return (
    <dialog
      ref={dialog}
      aria-label={`Fotos de ${alt}`}
      onClose={handleClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goTo(index + 1);
        if (e.key === "ArrowLeft") goTo(index - 1);
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink backdrop:bg-paper">
      <div className="flex h-full flex-col">
        <div className="flex h-14 shrink-0 items-center justify-between px-2 md:h-16 md:px-4">
          <p className="px-2 text-sm font-semibold tabular-nums" aria-live="polite">
            {images.length > 1 && `${index + 1} / ${images.length}`}
          </p>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Cerrar"
            autoFocus
            className="grid size-11 place-items-center rounded-full transition hover:bg-surface">
            <X className="size-6" />
          </button>
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={track}
            onScroll={onScroll}
            className={cn(
              "no-scrollbar flex h-full snap-x snap-mandatory",
              // Acercada, deslizar mueve la foto en vez de pasar a la siguiente
              zoomed ? "overflow-hidden" : "overflow-x-auto"
            )}>
            {images.map(({ src }, i) => (
              <div
                key={src}
                onPointerDown={i === index ? onPointerDown : undefined}
                onPointerMove={i === index ? onPointerMove : undefined}
                onPointerUp={i === index ? onPointerUp : undefined}
                onPointerCancel={i === index ? onPointerCancel : undefined}
                className={cn(
                  "relative h-full w-full shrink-0 snap-center overflow-hidden select-none",
                  zoomed && i === index ? "cursor-zoom-out touch-none" : "cursor-zoom-in touch-pan-x"
                )}>
                <div
                  className={cn("absolute inset-0", !touching && "transition-transform duration-200 ease-out motion-reduce:transition-none")}
                  style={i === index ? { transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})` } : undefined}>
                  <Image
                    src={src}
                    alt={`${alt} — foto ${i + 1}`}
                    fill
                    sizes="100vw"
                    draggable={false}
                    className="object-contain"
                  />
                </div>
              </div>
            ))}
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                disabled={index === 0}
                aria-label="Foto anterior"
                className="absolute top-1/2 left-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-raised/90 shadow-sm transition hover:bg-surface disabled:opacity-0 md:grid">
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                disabled={index === images.length - 1}
                aria-label="Foto siguiente"
                className="absolute top-1/2 right-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-raised/90 shadow-sm transition hover:bg-surface disabled:opacity-0 md:grid">
                <ChevronRight className="size-6" />
              </button>
            </>
          )}
        </div>

        <div className="flex h-12 shrink-0 items-center justify-center md:h-24">
          {images.length > 1 && (
            <>
              <div className="flex gap-1.5 md:hidden" aria-hidden>
                {images.map(({ src }, i) => (
                  <span key={src} className={cn("h-1.5 rounded-full bg-line transition-all", i === index ? "w-5 bg-ink" : "w-1.5")} />
                ))}
              </div>
              <div className="hidden gap-2 md:flex">
                {images.map(({ src, thumb }, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Ver foto ${i + 1}`}
                    aria-current={i === index}
                    className={cn(
                      "relative aspect-[4/5] w-14 overflow-hidden rounded-lg border-2",
                      i === index ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"
                    )}>
                    <Image src={thumb} alt="" fill sizes="56px" className="object-cover" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
