// Guías de tallas. Cada producto guarda la suya en `products.size_guide` (0007) y se
// edita en su ficha del admin. Las PLANTILLAS de aquí abajo son puntos de partida
// para "Copiar de…" y dan los botones rápidos de talla de su categoría.
//
// Una guía tiene una o varias PARTES (un conjunto: "Pantalón" y "Top"), cada una con su
// tipo de prenda (para el dibujo), sus medidas y sus tallas. En la tienda, varias partes
// se ven como pestañas. La parte "Tu cuerpo" (figure "body") lleva las medidas de la
// clienta en lugar de las de la prenda.
// Una medida es un número o un rango [mín, máx] (telas que estiran: "62-92").

export type Measure =
  | "cintura"
  | "cadera"
  | "entrepierna"
  | "largo"
  | "costado"
  | "muslo"
  | "pecho"
  | "hombro"
  | "manga"
  | "biceps"
  | "puno"
  | "altura";

/** Cómo se mide cada cosa (el número sale del orden en `measures` de la parte). */
export const MEASURES: Record<Measure, { label: string; text: string }> = {
  cintura: { label: "Cintura", text: "Contorno completo de la pretina, por la orilla de arriba." },
  cadera: { label: "Cadera", text: "Contorno completo en la parte más ancha de la cadera." },
  entrepierna: { label: "Entrepierna", text: "Desde el cruce de la entrepierna hasta el dobladillo, por la costura interior." },
  largo: { label: "Largo", text: "Desde la orilla de arriba de la cintura hasta el dobladillo, por el costado." },
  // Prendas de pico o asimétricas: el largo por el lado más corto (los proveedores lo escriben "45.3/9.9")
  costado: { label: "Costado", text: "Largo por el costado, desde la axila hasta el dobladillo." },
  muslo: { label: "Muslo", text: "Contorno completo de la pierna, justo debajo de la entrepierna." },
  pecho: { label: "Pecho", text: "Contorno completo del pecho, justo debajo de las axilas." },
  hombro: { label: "Hombro", text: "De la costura de un hombro a la del otro, por la espalda." },
  manga: { label: "Manga", text: "Desde la costura del hombro hasta el puño." },
  biceps: { label: "Bíceps", text: "Contorno completo de la manga en la parte más ancha del brazo, justo debajo de la axila." },
  puno: { label: "Puño", text: "Contorno completo de la orilla de la manga." },
  altura: { label: "Altura", text: "Tu estatura, sin zapatos." },
};

/** Tipos de prenda con dibujo de "Cómo medir". */
export type Figure =
  | "pants"
  | "shorts"
  | "short"
  | "skirt"
  | "miniSkirt"
  | "bikiniBottom"
  | "top"
  | "tubeTop"
  | "topHalter"
  | "peplumTop"
  | "kerchiefTop"
  | "splitHalterTop"
  | "vestShirt"
  | "oneShoulder"
  | "asymTop"
  | "oneSleeveTop"
  | "dress"
  | "dressSleeves"
  | "dressHalter"
  | "dressHalterV"
  | "body";
/**
 * `measures`: las que se pueden marcar en su dibujo; `defaults`: las de una parte nueva;
 * `texts`: cómo se mide algo distinto en esta prenda (el largo de un top no va desde la cintura).
 */
export const FIGURES: Record<
  Figure,
  { label: string; measures: Measure[]; defaults: Measure[]; texts?: Partial<Record<Measure, string>> }
> = {
  pants: {
    label: "Pantalón",
    measures: ["cintura", "cadera", "largo", "entrepierna", "muslo"],
    defaults: ["cintura", "cadera", "entrepierna"],
  },
  // Falda con short por dentro (skort): mismas medidas, pierna corta
  shorts: {
    label: "Falda short",
    measures: ["cintura", "cadera", "largo", "entrepierna", "muslo"],
    defaults: ["cintura", "cadera", "largo", "entrepierna"],
  },
  // Short de resorte (sin bragueta), como el de los conjuntos
  short: {
    label: "Short",
    measures: ["cintura", "cadera", "largo", "entrepierna", "muslo"],
    defaults: ["cintura", "cadera", "largo", "entrepierna"],
  },
  skirt: { label: "Falda", measures: ["cintura", "cadera", "largo"], defaults: ["cintura", "cadera", "largo"] },
  // Minifalda recta y ajustada
  miniSkirt: { label: "Minifalda", measures: ["cintura", "cadera", "largo"], defaults: ["cintura", "cadera", "largo"] },
  // Parte de abajo del bikini
  bikiniBottom: {
    label: "Braguita de bikini",
    measures: ["cintura", "largo"],
    defaults: ["cintura", "largo"],
    texts: {
      cintura: "Contorno completo de la orilla de arriba.",
      largo: "Por el centro, desde la orilla de arriba hasta la entrepierna.",
    },
  },
  top: {
    label: "Top",
    measures: ["pecho", "largo", "hombro", "manga", "biceps", "puno"],
    defaults: ["pecho", "largo"],
    texts: { largo: "Desde el punto más alto del hombro hasta el dobladillo." },
  },
  // Top sin tirantes (tubo), escote de corazón
  tubeTop: {
    label: "Top strapless",
    measures: ["pecho", "cintura", "largo"],
    defaults: ["pecho", "cintura", "largo"],
    texts: {
      pecho: "Contorno completo a la altura del busto.",
      cintura: "Contorno completo en la parte más angosta.",
      largo: "Desde la orilla de arriba hasta el dobladillo, por el costado (no por el centro del escote).",
    },
  },
  // Blusa halter: cuello alto, sin mangas ni hombros, suelta y con caída
  topHalter: {
    label: "Blusa halter",
    measures: ["pecho", "cintura", "largo"],
    defaults: ["pecho", "cintura", "largo"],
    texts: {
      cintura: "Contorno completo a la altura de la cintura.",
      largo: "Desde la orilla de arriba del cuello hasta el dobladillo.",
    },
  },
  // Top halter de copas en triángulo, atado al cuello, con olán abajo
  peplumTop: {
    label: "Top halter con olán",
    measures: ["pecho", "largo"],
    defaults: ["pecho", "largo"],
    texts: { largo: "Desde la punta de la copa hasta el dobladillo del olán (sin los tirantes)." },
  },
  // Top halter atado al cuello, con frunce al centro y el dobladillo en pico
  kerchiefTop: {
    label: "Top halter de pico",
    measures: ["pecho", "largo", "costado"],
    defaults: ["pecho", "largo", "costado"],
    texts: { largo: "Por el centro, desde la orilla de arriba hasta la punta del pico (sin los tirantes)." },
  },
  // Top halter en V con banda bajo el busto y dos paneles largos abiertos al frente (espalda descubierta)
  splitHalterTop: {
    label: "Top halter con abertura",
    measures: ["pecho", "cintura", "largo", "costado"],
    defaults: ["pecho", "cintura", "largo"],
    texts: {
      cintura: "Contorno completo de la banda bajo el busto.",
      largo: "Desde lo más alto del tirante hasta el dobladillo.",
      costado: "Por el costado, desde la axila hasta la orilla de abajo de la banda (la espalda va descubierta).",
    },
  },
  // Camisa sin mangas: cuello de camisa, escote en V, botones al frente y puntas abajo
  vestShirt: {
    label: "Camisa sin mangas",
    measures: ["hombro", "pecho", "largo"],
    defaults: ["hombro", "pecho", "largo"],
    texts: { largo: "Desde donde el hombro se une al cuello hasta el dobladillo." },
  },
  // Top de un hombro sin capa, ajustado, con el dobladillo en diagonal
  asymTop: {
    label: "Top de un hombro",
    measures: ["pecho", "largo"],
    defaults: ["pecho", "largo"],
    texts: { largo: "Desde lo más alto del hombro hasta el punto más bajo del dobladillo." },
  },
  // Top de un hombro con una sola manga acampanada y el dobladillo en diagonal
  oneSleeveTop: {
    label: "Top de un hombro con manga",
    measures: ["pecho", "largo", "manga", "puno"],
    defaults: ["pecho", "largo", "manga"],
    texts: {
      largo: "Desde lo más alto del hombro hasta el punto más bajo del dobladillo.",
      manga: "Desde la costura del hombro hasta la orilla de la manga.",
      puno: "Contorno completo de la orilla de la manga (es acampanada).",
    },
  },
  // Blusa de un hombro, corta y fruncida, con capa que cae del hombro
  oneShoulder: {
    label: "Blusa de un hombro",
    measures: ["pecho", "cintura", "largo"],
    defaults: ["pecho", "cintura", "largo"],
    texts: {
      cintura: "Contorno completo en la orilla de abajo.",
      largo: "Desde la orilla de arriba, bajo el brazo sin hombro, hasta el dobladillo (no desde el hombro).",
    },
  },
  dress: {
    label: "Vestido",
    measures: ["pecho", "cintura", "cadera", "largo"],
    defaults: ["pecho", "cintura", "largo"],
    texts: {
      cintura: "Contorno completo en la parte más angosta del vestido.",
      largo: "Desde el punto más alto del hombro hasta el dobladillo.",
    },
  },
  // Vestido ajustado de manga larga
  dressSleeves: {
    label: "Vestido de manga",
    measures: ["hombro", "pecho", "cintura", "cadera", "largo", "manga"],
    defaults: ["pecho", "cintura", "largo"],
    texts: {
      cintura: "Contorno completo en la parte más angosta del vestido.",
      largo: "Desde donde el hombro se une al cuello hasta el dobladillo.",
    },
  },
  // Vestido halter: cuello alto, sin mangas ni hombros, pretina fruncida y falda con vuelo
  dressHalter: {
    label: "Vestido halter",
    measures: ["pecho", "cintura", "largo"],
    defaults: ["pecho", "cintura", "largo"],
    texts: {
      cintura: "Contorno completo a la altura de la pretina.",
      largo: "Desde la orilla de arriba del cuello hasta el dobladillo.",
    },
  },
  // Vestido halter con escote en V profundo, cintura fruncida y falda con olán
  dressHalterV: {
    label: "Vestido halter en V",
    measures: ["pecho", "cintura", "cadera", "largo"],
    defaults: ["pecho", "cintura", "largo"],
    texts: {
      cintura: "Contorno completo en la parte más angosta, en el fruncido.",
      largo: "Desde lo más alto del tirante, junto al cuello, hasta el dobladillo.",
    },
  },
  // Medidas de la clienta (la "tabla del cuerpo"), no de la prenda
  body: {
    label: "Tu cuerpo",
    measures: ["altura", "pecho", "cintura", "cadera"],
    defaults: ["altura", "pecho", "cintura", "cadera"],
    texts: {
      pecho: "Contorno de tu busto, en la parte más llena.",
      cintura: "Contorno de tu cintura natural, en la parte más angosta.",
      cadera: "Contorno de tus caderas, en la parte más ancha.",
    },
  },
};

/** Una medida: número, rango [mín, máx] o null (sin dato). */
export type GuideValue = number | [number, number] | null;

const fmt = (n: number) => n.toLocaleString("es-MX");

/** Para la tabla de la tienda: "65", "62–92" o "—". */
export function formatValue(v: GuideValue): string {
  if (v == null) return "—";
  return Array.isArray(v) ? `${fmt(v[0])}–${fmt(v[1])}` : fmt(v);
}

/** Para el campo del admin: "65" o "62-92". */
export function valueToText(v: GuideValue): string {
  if (v == null) return "";
  return Array.isArray(v) ? `${v[0]}-${v[1]}` : String(v);
}

/** Lee lo que se escribió en el admin: null si está vacío, undefined si no es válido. */
export function parseValue(text: string | undefined): GuideValue | undefined {
  const t = (text ?? "").trim();
  if (!t) return null;
  const range = t.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/);
  if (range) {
    const [a, b] = [Number(range[1]), Number(range[2])];
    return a > 0 && b > a ? [a, b] : undefined;
  }
  const n = Number(t);
  return /^\d+(?:\.\d+)?$/.test(t) && n > 0 ? n : undefined;
}

function isValue(v: unknown): v is Exclude<GuideValue, null> {
  const ok = (n: unknown) => typeof n === "number" && Number.isFinite(n);
  return ok(v) || (Array.isArray(v) && v.length === 2 && ok(v[0]) && ok(v[1]));
}

/** Cómo se mide una medida en una prenda. */
export function measureText(figure: Figure, m: Measure): string {
  return FIGURES[figure].texts?.[m] ?? MEASURES[m].text;
}

export interface GuidePart {
  /** Nombre de la pestaña ("Pantalón", "Top"); puede ir vacío si la guía tiene una sola parte. */
  label: string;
  figure: Figure;
  /** Columnas de la tabla, en centímetros. */
  measures: Measure[];
  /** `values` va en el orden de `measures`; null = sin dato. */
  rows: { size: string; values: GuideValue[] }[];
}

export interface SizeGuide {
  parts: GuidePart[];
}

/** Categorías con plantillas (se reconocen por nombre, sin acentos). */
type CategoryKey = "pants" | "skirts" | "sets" | "dresses" | "tops" | "lingerie";

/** Guía de una sola parte (sin nombre de pestaña). */
function single(figure: Figure, measures: Measure[], rows: GuidePart["rows"]): SizeGuide {
  return { parts: [{ label: "", figure, measures, rows }] };
}

/** "Tabla del cuerpo" más común de los proveedores, en rangos (alguna marca trae la suya: va escrita en su plantilla). */
const BODY_ROWS: GuidePart["rows"] = [
  { size: "XCH", values: [[160, 165], [82, 86], [62, 66], [87, 91]] },
  { size: "CH", values: [[165, 170], [86, 90], [66, 70], [91, 95]] },
  { size: "M", values: [[165, 170], [90, 94], [70, 74], [95, 99]] },
  { size: "G", values: [[170, 175], [94, 100], [74, 80], [99, 105]] },
  { size: "XG", values: [[170, 175], [100, 106], [80, 86], [105, 111]] },
  { size: "XXG", values: [[175, 180], [106, 112], [86, 92], [111, 117]] },
];

/** Parte "Tu cuerpo" con las tallas que trae la guía. */
function bodyPart(sizes: string[]): GuidePart {
  return {
    label: "Tu cuerpo",
    figure: "body",
    measures: ["altura", "pecho", "cintura", "cadera"],
    rows: BODY_ROWS.filter((r) => sizes.includes(r.size)),
  };
}

export const TEMPLATES: { name: string; category: CategoryKey; guide: SizeGuide }[] = [
  {
    name: "Pantalón MX3–MX15",
    category: "pants",
    guide: single(
      "pants",
      ["cintura", "cadera", "entrepierna"],
      [
        { size: "MX3", values: [57, 85, 75] },
        { size: "MX5", values: [59.5, 87.5, 75] },
        { size: "MX7", values: [62, 90, 75] },
        { size: "MX9", values: [65, 94, 76] },
        { size: "MX11", values: [67.5, 97.5, 76] },
        { size: "MX13", values: [69.5, 101.5, 76] },
        { size: "MX15", values: [72.5, 105.5, 76] },
      ]
    ),
  },
  {
    name: "Pantalón CH–XG",
    category: "pants",
    guide: single(
      "pants",
      ["cintura", "cadera", "largo", "entrepierna", "muslo"],
      [
        { size: "CH", values: [70, 97, 101, 75, 58.5] },
        { size: "M", values: [74, 101, 102.5, 75, 60.5] },
        { size: "G", values: [80, 107, 104, 75, 63.5] },
        { size: "XG", values: [86, 113, 105.5, 75, 66.5] },
      ]
    ),
  },
  {
    name: "Falda short MX3–MX15",
    category: "skirts",
    guide: single(
      "shorts",
      ["cintura", "cadera", "largo", "entrepierna"],
      [
        { size: "MX3", values: [56, 77, 38.5, 12] },
        { size: "MX5", values: [58.6, 81.6, 39, 13] },
        { size: "MX7", values: [61.2, 86.2, 39.5, 14] },
        { size: "MX9", values: [63.8, 90.8, 40, 15] },
        { size: "MX11", values: [66.2, 95.4, 40.5, 16] },
        { size: "MX13", values: [68.8, 100, 41, 17] },
        { size: "MX15", values: [71.4, 104.6, 41.5, 18] },
      ]
    ),
  },
  {
    name: "Falda 25–31",
    category: "skirts",
    guide: single(
      "skirt",
      ["cintura", "cadera", "largo"],
      [
        { size: "25", values: [58, 80, 33] },
        { size: "26", values: [61, 82, 33.7] },
        { size: "27", values: [64, 84, 34.4] },
        { size: "28", values: [67, 86, 35.1] },
        { size: "29", values: [70, 88, 35.8] },
        { size: "30", values: [73, 90, 36.5] },
        { size: "31", values: [76, 92, 37.2] },
      ]
    ),
  },
  {
    name: "Conjunto pantalón y top XXCH–XG",
    category: "sets",
    guide: {
      parts: [
        {
          label: "Pantalón",
          figure: "pants",
          measures: ["cintura", "cadera", "largo", "entrepierna"],
          rows: [
            { size: "XXCH", values: [60, 95, 99.2, 76] },
            { size: "XCH", values: [63, 99, 100.1, 76.5] },
            { size: "CH", values: [66, 103, 101, 77] },
            { size: "M", values: [69, 107, 101.9, 77.5] },
            { size: "G", values: [74, 113, 102.5, 77.5] },
            { size: "XG", values: [79, 119, 103.1, 77.5] },
          ],
        },
        {
          label: "Top",
          figure: "top",
          measures: ["pecho", "largo"],
          rows: [
            { size: "XXCH", values: [102, 32.5] },
            { size: "XCH", values: [106, 33.5] },
            { size: "CH", values: [110, 34.5] },
            { size: "M", values: [114, 35.5] },
            { size: "G", values: [120, 36.5] },
            { size: "XG", values: [126, 37.5] },
          ],
        },
      ],
    },
  },
  {
    name: "Vestido elástico XCH–G (prenda y cuerpo)",
    category: "dresses",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "dress",
          measures: ["pecho", "cintura", "largo"],
          rows: [
            { size: "XCH", values: [[62, 92], [65, 92], 106] },
            { size: "CH", values: [[66, 96], [69, 96], 107] },
            { size: "M", values: [[70, 100], [73, 100], 108] },
            { size: "G", values: [[76, 106], [79, 106], 109] },
          ],
        },
        bodyPart(["XCH", "CH", "M", "G"]),
      ],
    },
  },
  {
    name: "Vestido de manga XXCH–XG",
    category: "dresses",
    guide: single(
      "dressSleeves",
      ["pecho", "cintura", "largo"],
      [
        { size: "XXCH", values: [68, 63, 80] },
        { size: "XCH", values: [72, 67, 81] },
        { size: "CH", values: [76, 71, 82] },
        { size: "M", values: [80, 75, 83] },
        { size: "G", values: [86, 81, 84.5] },
        { size: "XG", values: [92, 87, 86] },
      ]
    ),
  },
  {
    name: "Blusa CH–XG (prenda y cuerpo)",
    category: "tops",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "top",
          measures: ["pecho", "largo", "manga", "biceps", "puno"],
          rows: [
            { size: "CH", values: [98, 63.5, 63.5, 41, 21] },
            { size: "M", values: [102, 64.5, 64.5, 42.4, 22] },
            { size: "G", values: [108, 66, 65.5, 44.6, 23.5] },
            { size: "XG", values: [114, 67.5, 66.5, 46.8, 25] },
          ],
        },
        bodyPart(["CH", "M", "G", "XG"]),
      ],
    },
  },
  {
    name: "Top strapless XCH–XG (prenda y cuerpo)",
    category: "tops",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "tubeTop",
          measures: ["pecho", "cintura", "largo"],
          rows: [
            { size: "XCH", values: [66.5, 65, 80] },
            { size: "CH", values: [70.5, 69, 81] },
            { size: "M", values: [74.5, 73, 82] },
            { size: "G", values: [80.5, 79, 83.5] },
            { size: "XG", values: [86.5, 85, 85] },
          ],
        },
        bodyPart(["XCH", "CH", "M", "G", "XG"]),
      ],
    },
  },
  {
    // Top corto de tela elástica: el pecho es un rango (la guía del proveedor no trae CH)
    name: "Top strapless elástico XXCH–G",
    category: "tops",
    guide: single(
      "tubeTop",
      ["pecho", "largo"],
      [
        { size: "XXCH", values: [[60, 88], 17] },
        { size: "XCH", values: [[64, 92], 17.5] },
        { size: "M", values: [[72, 100], 18.5] },
        { size: "G", values: [[78, 106], 19] },
      ],
    ),
  },
  {
    name: "Vestido halter XCH–XG (prenda y cuerpo)",
    category: "dresses",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "dressHalter",
          measures: ["pecho", "cintura", "largo"],
          rows: [
            { size: "XCH", values: [84, 68, 77] },
            { size: "CH", values: [88, 72, 78] },
            { size: "M", values: [92, 76, 79] },
            { size: "G", values: [98, 82, 80.5] },
            { size: "XG", values: [104, 88, 82] },
          ],
        },
        bodyPart(["XCH", "CH", "M", "G", "XG"]),
      ],
    },
  },
  {
    name: "Blusa halter XXCH–XG",
    category: "tops",
    guide: single(
      "topHalter",
      ["pecho", "cintura", "largo"],
      [
        { size: "XXCH", values: [92, [80, 84], 66.5] },
        { size: "XCH", values: [96, [84, 88], 67.25] },
        { size: "CH", values: [100, [88, 92], 68] },
        { size: "M", values: [104, [92, 96], 68.75] },
        { size: "G", values: [110, [98, 102], 70] },
        { size: "XG", values: [116, [104, 108], 71.25] },
      ],
    ),
  },
  {
    name: "Conjunto top halter con olán y short XXCH–XG",
    category: "sets",
    guide: {
      parts: [
        {
          label: "Top",
          figure: "peplumTop",
          measures: ["pecho", "largo"],
          rows: [
            { size: "XXCH", values: [80, 34.8] },
            { size: "XCH", values: [84, 35.4] },
            { size: "CH", values: [88, 36] },
            { size: "M", values: [92, 36.6] },
            { size: "G", values: [97, 37.3] },
            { size: "XG", values: [102, 38] },
          ],
        },
        {
          // Sin la "Circunferencia de la cintura" del proveedor (como el otro conjunto)
          label: "Short",
          figure: "short",
          measures: ["cintura", "cadera", "largo", "entrepierna"],
          rows: [
            { size: "XXCH", values: [58, 73, 26.7, 5] },
            { size: "XCH", values: [62, 77, 27.1, 5] },
            { size: "CH", values: [66, 81, 27.5, 5] },
            { size: "M", values: [70, 85, 27.9, 5] },
            { size: "G", values: [76, 91, 28.5, 5] },
            { size: "XG", values: [82, 97, 29.1, 5] },
          ],
        },
      ],
    },
  },
  {
    name: "Blusa de un hombro XCH–XG (prenda y cuerpo)",
    category: "tops",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "oneShoulder",
          measures: ["pecho", "cintura", "largo"],
          rows: [
            { size: "XCH", values: [[71, 90], 62, 23.9] },
            { size: "CH", values: [[75, 94], 66, 24] },
            { size: "M", values: [[79, 98], 70, 24.1] },
            { size: "G", values: [[85, 104], 76, 24.4] },
            { size: "XG", values: [[91, 110], 82, 24.7] },
          ],
        },
        bodyPart(["XCH", "CH", "M", "G", "XG"]),
      ],
    },
  },
  {
    name: "Minifalda XXCH–XG",
    category: "skirts",
    guide: single(
      "miniSkirt",
      ["cintura", "largo"],
      [
        { size: "XXCH", values: [56, 31] },
        { size: "XCH", values: [60, 32] },
        { size: "CH", values: [64, 33] },
        { size: "M", values: [68, 34] },
        { size: "G", values: [74, 35.5] },
        { size: "XG", values: [80, 37] },
      ],
    ),
  },
  {
    name: "Conjunto top halter con olán y short CH–XG (prenda y cuerpo)",
    category: "sets",
    guide: {
      parts: [
        {
          label: "Top",
          figure: "peplumTop",
          measures: ["pecho", "largo"],
          rows: [
            { size: "CH", values: [88, 45] },
            { size: "M", values: [92, 46] },
            { size: "G", values: [98, 47.5] },
            { size: "XG", values: [104, 49] },
          ],
        },
        {
          label: "Short",
          figure: "short",
          measures: ["cintura", "cadera", "largo", "entrepierna"],
          rows: [
            { size: "CH", values: [64, 106, 30, 4.5] },
            { size: "M", values: [68, 110, 30.4, 4.5] },
            { size: "G", values: [74, 116, 31, 4.5] },
            { size: "XG", values: [80, 122, 31.6, 4.5] },
          ],
        },
        bodyPart(["CH", "M", "G", "XG"]),
      ],
    },
  },
  {
    // Halter con cuello alto y escote drapeado; el pecho y la cintura miden lo mismo
    name: "Blusa halter drapeada XCH–XXG (prenda y cuerpo)",
    category: "tops",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "topHalter",
          measures: ["pecho", "cintura", "largo"],
          rows: [
            { size: "XCH", values: [68, 68, 28] },
            { size: "CH", values: [72, 72, 29] },
            { size: "M", values: [76, 76, 30] },
            { size: "G", values: [82, 82, 31.5] },
            { size: "XG", values: [88, 88, 33] },
            { size: "XXG", values: [94, 94, 34.5] },
          ],
        },
        bodyPart(["XCH", "CH", "M", "G", "XG", "XXG"]),
      ],
    },
  },
  {
    name: "Conjunto top halter de pico y short XXCH–XG",
    category: "sets",
    guide: {
      parts: [
        {
          // El proveedor escribe el largo como "45.3/9.9": al centro / al costado
          label: "Top",
          figure: "kerchiefTop",
          measures: ["pecho", "largo", "costado"],
          rows: [
            { size: "XXCH", values: [65, 45.3, 9.9] },
            { size: "XCH", values: [69, 46.3, 10.2] },
            { size: "CH", values: [73, 47.3, 10.5] },
            { size: "M", values: [77, 48.3, 10.8] },
            { size: "G", values: [81, 49.3, 11.1] },
            { size: "XG", values: [85, 50.3, 11.4] },
          ],
        },
        {
          label: "Short",
          figure: "short",
          measures: ["cintura", "largo", "entrepierna"],
          rows: [
            { size: "XXCH", values: [[62, 88], 25.2, 5.8] },
            { size: "XCH", values: [[66, 92], 25.6, 5.8] },
            { size: "CH", values: [[70, 96], 26, 5.8] },
            { size: "M", values: [[74, 100], 26.4, 5.8] },
            { size: "G", values: [[80, 106], 27, 5.8] },
            { size: "XG", values: [[86, 112], 27.6, 5.8] },
          ],
        },
      ],
    },
  },
  {
    name: "Camisa sin mangas CH–XG (prenda y cuerpo)",
    category: "tops",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "vestShirt",
          measures: ["hombro", "pecho", "largo"],
          rows: [
            { size: "CH", values: [47, 88, 53.5] },
            { size: "M", values: [48, 92, 54.5] },
            { size: "G", values: [49, 98, 56] },
            { size: "XG", values: [50, 104, 57.5] },
          ],
        },
        {
          // La tabla del cuerpo de esta marca no es la común (BODY_ROWS)
          label: "Tu cuerpo",
          figure: "body",
          measures: ["altura", "pecho", "cintura", "cadera"],
          rows: [
            { size: "CH", values: [[165, 170], [88, 92], [64, 68], [97, 101]] },
            { size: "M", values: [[165, 170], [92, 96], [68, 72], [101, 105]] },
            { size: "G", values: [[170, 175], [96, 102], [72, 78], [105, 111]] },
            { size: "XG", values: [[170, 175], [102, 108], [78, 84], [111, 117]] },
          ],
        },
      ],
    },
  },
  {
    // Top halter con olán de malla, braguita y falda corta de malla
    name: "Conjunto de bikini con falda XCH–G",
    category: "sets",
    guide: {
      parts: [
        {
          label: "Top",
          figure: "peplumTop",
          measures: ["pecho", "largo"],
          rows: [
            { size: "XCH", values: [84, 46.75] },
            { size: "CH", values: [88, 48] },
            { size: "M", values: [93, 49.25] },
            { size: "G", values: [98, 50.5] },
          ],
        },
        {
          label: "Braguita",
          figure: "bikiniBottom",
          measures: ["cintura", "largo"],
          rows: [
            { size: "XCH", values: [62, 22.5] },
            { size: "CH", values: [66, 23.5] },
            { size: "M", values: [71, 24.5] },
            { size: "G", values: [76, 25.5] },
          ],
        },
        {
          label: "Falda",
          figure: "miniSkirt",
          measures: ["cintura", "largo"],
          rows: [
            { size: "XCH", values: [63, 28.5] },
            { size: "CH", values: [67, 29.5] },
            { size: "M", values: [72, 30.5] },
            { size: "G", values: [77, 31.5] },
          ],
        },
      ],
    },
  },
  {
    name: "Conjunto top de un hombro y short CH–XG (prenda y cuerpo)",
    category: "sets",
    guide: {
      parts: [
        {
          label: "Top",
          figure: "asymTop",
          measures: ["pecho", "largo"],
          rows: [
            { size: "CH", values: [80, 57] },
            { size: "M", values: [84, 58] },
            { size: "G", values: [90, 59.5] },
            { size: "XG", values: [96, 61] },
          ],
        },
        {
          label: "Short",
          figure: "short",
          measures: ["cintura", "cadera", "largo", "entrepierna"],
          rows: [
            { size: "CH", values: [64, 85.5, 29.5, 5] },
            { size: "M", values: [68, 89.5, 29.9, 5] },
            { size: "G", values: [74, 95.5, 30.5, 5] },
            { size: "XG", values: [80, 101.5, 31.1, 5] },
          ],
        },
        bodyPart(["CH", "M", "G", "XG"]),
      ],
    },
  },
  {
    // Halter de cuello alto con abertura al frente y olanes de gasa
    name: "Blusa halter con olanes XCH–G (prenda y cuerpo)",
    category: "tops",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "topHalter",
          measures: ["pecho", "largo"],
          rows: [
            { size: "XCH", values: [84, 52] },
            { size: "CH", values: [88, 53] },
            { size: "M", values: [92, 54] },
            { size: "G", values: [98, 55.5] },
          ],
        },
        bodyPart(["XCH", "CH", "M", "G"]),
      ],
    },
  },
  {
    // Mismo estilo que "Blusa de un hombro XCH–XG" (con capa), de otro proveedor
    name: "Blusa de un hombro XXCH–XG",
    category: "tops",
    guide: single(
      "oneShoulder",
      ["pecho", "cintura", "largo"],
      [
        { size: "XXCH", values: [[66, 86], 56, 22.8] },
        { size: "XCH", values: [[70, 90], 60, 23.4] },
        { size: "CH", values: [[74, 94], 64, 24] },
        { size: "M", values: [[78, 98], 68, 24.6] },
        { size: "G", values: [[84, 104], 74, 25.3] },
        { size: "XG", values: [[90, 110], 80, 26] },
      ],
    ),
  },
  {
    name: "Vestido halter en V XCH–XG (prenda y cuerpo)",
    category: "dresses",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "dressHalterV",
          measures: ["pecho", "cadera", "largo"],
          rows: [
            { size: "XCH", values: [59, 64, 57] },
            { size: "CH", values: [63, 68, 58] },
            { size: "M", values: [67, 72, 59] },
            { size: "G", values: [73, 78, 60.5] },
            { size: "XG", values: [79, 84, 62] },
          ],
        },
        bodyPart(["XCH", "CH", "M", "G", "XG"]),
      ],
    },
  },
  {
    name: "Conjunto top halter con abertura y short XXCH–XG",
    category: "sets",
    guide: {
      parts: [
        {
          // El proveedor escribe el largo como "55.8/6.0": largo / costado
          label: "Top",
          figure: "splitHalterTop",
          measures: ["pecho", "cintura", "largo", "costado"],
          rows: [
            { size: "XXCH", values: [75, 58, 55.8, 6] },
            { size: "XCH", values: [79, 62, 56.4, 6] },
            { size: "CH", values: [83, 66, 57, 6] },
            { size: "M", values: [87, 70, 57.6, 6] },
            { size: "G", values: [93, 76, 58.3, 6] },
            { size: "XG", values: [99, 82, 59, 6] },
          ],
        },
        {
          label: "Short",
          figure: "short",
          measures: ["cintura", "cadera", "largo", "entrepierna", "muslo"],
          rows: [
            { size: "XXCH", values: [[57, 92], 79, 31.1, 5.5, 48.7] },
            { size: "XCH", values: [[60, 96], 83, 31.5, 5.5, 51.1] },
            { size: "CH", values: [[63, 100], 87, 31.9, 5.5, 53.5] },
            { size: "M", values: [[66, 104], 91, 32.3, 5.5, 55.9] },
            { size: "G", values: [[71, 110], 97, 32.9, 5.5, 59.7] },
            { size: "XG", values: [[76, 116], 103, 33.5, 5.5, 63.5] },
          ],
        },
      ],
    },
  },
  {
    name: "Top de un hombro con manga CH–XG (prenda y cuerpo)",
    category: "tops",
    guide: {
      parts: [
        {
          label: "Prenda",
          figure: "oneSleeveTop",
          measures: ["pecho", "largo", "manga", "puno"],
          rows: [
            { size: "CH", values: [98, 42, 39, 42] },
            { size: "M", values: [102, 43, 39.8, 43.4] },
            { size: "G", values: [108, 44, 40.8, 45.6] },
            { size: "XG", values: [114, 45, 41.8, 47.8] },
          ],
        },
        bodyPart(["CH", "M", "G", "XG"]),
      ],
    },
  },
];

/** Equivalencias de tallas de letra (en la tienda se venden como XXCH, XCH, CH, M, G, XG). */
const EQUIVALENT: Record<string, string> = {
  xxch: "XXS",
  xxs: "XXCH",
  xch: "XS",
  xs: "XCH",
  ch: "S",
  s: "CH",
  g: "L",
  l: "G",
  xg: "XL",
  xl: "XG",
  xxg: "XXL",
  xxl: "XXG",
};

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Su equivalente para mostrar debajo en la tabla (CH → S), si tiene. */
export function sizeEquivalent(size: string): string | undefined {
  return EQUIVALENT[normalize(size)];
}

/** ¿Son la misma talla? Acepta equivalentes y la forma "CH (S)". */
export function sameSize(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const names = (s: string) => {
    const n = normalize(s);
    const m = n.match(/^(\S+)\s*\((\S+)\)$/);
    const base = m ? [m[1], m[2]] : [n];
    return base.flatMap((x) => [x, normalize(EQUIVALENT[x] ?? "")]).filter(Boolean);
  };
  const na = names(a);
  return names(b).some((x) => na.includes(x));
}

function parsePart(raw: unknown): GuidePart | null {
  if (!raw || typeof raw !== "object") return null;
  const g = raw as Partial<GuidePart>;
  if (!g.figure || !(g.figure in FIGURES) || !Array.isArray(g.measures) || !Array.isArray(g.rows)) return null;
  const measures = g.measures.filter((m): m is Measure => typeof m === "string" && m in MEASURES);
  if (measures.length === 0 || measures.length !== g.measures.length) return null;
  const rows = g.rows
    .filter((r) => r && typeof r.size === "string" && Array.isArray(r.values))
    .map((r) => ({
      size: r.size,
      values: measures.map((_, i) => (isValue(r.values[i]) ? r.values[i] : null)),
    }))
    // Una talla sin ninguna medida no aporta nada a la tabla
    .filter((r) => r.values.some((v) => v != null));
  if (rows.length === 0) return null;
  return { label: typeof g.label === "string" ? g.label : "", figure: g.figure, measures, rows };
}

/**
 * Lee la guía que viene de la BD; si no tiene la forma esperada, null (no se muestra).
 * Acepta las guías de una sola parte guardadas antes de las partes ({figure, measures, rows}).
 */
export function parseGuide(raw: unknown): SizeGuide | null {
  if (!raw || typeof raw !== "object") return null;
  const list = Array.isArray((raw as { parts?: unknown }).parts) ? (raw as { parts: unknown[] }).parts : [raw];
  const parts = list.map(parsePart).filter((p): p is GuidePart => p != null);
  return parts.length > 0 ? { parts } : null;
}

/**
 * Lo que cada categoría con plantillas usa en el admin: tipo de prenda de una guía nueva
 * y sus botones rápidos de talla: `sizes` si los trae, si no las tallas de sus plantillas
 * más `extra`. Ninguna usa ya los de siempre (XS–XL): la tienda vende con tallas en español.
 */
const CATEGORIES: Record<CategoryKey, { figure: Figure; sizes?: string[]; extra?: string[] }> = {
  pants: { figure: "pants" },
  // Faldas: MX, 25–31 y XXCH–XG de sus plantillas
  skirts: { figure: "skirt", extra: ["Unitalla"] },
  sets: { figure: "top" },
  // Vestidos: todas las tallas de letra (no solo las de su plantilla, que llega a G) y Unitalla
  dresses: { figure: "dress", sizes: ["XXCH", "XCH", "CH", "M", "G", "XG", "Unitalla"] },
  // Blusas y tops: hasta XXG (una de sus plantillas la trae)
  tops: { figure: "top", sizes: ["XXCH", "XCH", "CH", "M", "G", "XG", "XXG", "Unitalla"] },
  // Accesorios para lencería (almohadillas, copas): talla de copa. Sin plantillas de guía.
  lingerie: { figure: "top", sizes: ["A", "B", "C", "D", "Unitalla"] },
};

function categoryKey(categoryName: string | null | undefined): CategoryKey | null {
  const name = normalize(categoryName ?? "");
  if (name.includes("lenceria")) return "lingerie";
  if (name.includes("pantalon")) return "pants";
  if (name.includes("falda")) return "skirts";
  if (name.includes("conjunto")) return "sets";
  if (name.includes("vestido")) return "dresses";
  if (name.includes("blusa") || name.includes("top")) return "tops";
  return null;
}

/** Tipo de prenda que le corresponde a una categoría (para una guía nueva). */
export function figureFor(categoryName: string | null | undefined): Figure {
  const key = categoryKey(categoryName);
  return key ? CATEGORIES[key].figure : "pants";
}

/** Botones rápidos de talla del admin: los de las plantillas de la categoría (sin repetir) y, si aplica, los de siempre. */
export function quickSizesFor(categoryName: string | null | undefined, defaults: string[]): string[] {
  const key = categoryKey(categoryName);
  if (!key) return defaults;
  const own = CATEGORIES[key].sizes;
  const sizes = own ?? TEMPLATES.filter((t) => t.category === key).flatMap((t) => t.guide.parts.flatMap((p) => p.rows.map((r) => r.size)));
  return [...new Set([...sizes, ...(CATEGORIES[key].extra ?? [])])];
}
