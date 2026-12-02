// Piezas compartidas de las publicaciones:
// - data-garment="dress" dibuja una prenda (mismos trazos que la guía de tallas de la tienda).
// - data-icon="chat" dibuja un ícono de línea.
// - data-param="nombre" toma su texto de ?nombre=… en la URL (si viene).
// - data-photo="foto" pone la foto de ?foto=ruta/a/la/foto.jpg en ese hueco.
// - data-list="tallas" convierte ?tallas=CH,M,G en una fila de etiquetas.

const GARMENTS = {
  pants: { viewBox: "30 4 140 246", body: "M50 36 L40 244 L93 244 L100 118 L107 244 L160 244 L150 36 Z", band: true, fly: true },
  shorts: { viewBox: "30 16 140 166", body: "M50 36 L38 170 L94 176 L100 118 L106 176 L162 170 L150 36 Z", band: true, fly: true },
  skirt: { viewBox: "28 16 144 196", body: "M50 36 L34 196 Q100 210 166 196 L150 36 Z", band: true },
  top: { viewBox: "22 18 166 164", body: "M88 24 Q105 38 122 24 L144 30 L182 92 L166 100 L146 68 L146 176 L64 176 L64 68 L44 100 L28 92 L66 30 Z" },
  tubeTop: {
    viewBox: "50 18 108 188",
    body: "M60 30 Q82 22 105 36 Q128 22 150 30 L146 100 Q144 104 146 110 L152 200 L58 200 L64 110 Q66 104 64 100 Z",
    details: "M62 40 Q83 32 105 46 Q127 32 148 40",
  },
  topHalter: {
    viewBox: "54 2 102 196",
    body: "M92 8 H118 V24 Q122 46 140 66 L150 186 Q105 196 60 186 L70 66 Q88 46 92 24 Z",
    details: "M92 24 H118 M100 25 Q98 50 94 80 M110 25 Q112 50 116 80",
  },
  dress: {
    viewBox: "32 8 146 212",
    body: "M78 14 L90 14 Q105 34 120 14 L132 14 L136 48 Q140 70 134 92 L172 206 Q105 220 38 206 L76 92 Q70 70 74 48 Z",
    details: "M76 92 H134",
  },
  dressSleeves: {
    viewBox: "34 18 142 198",
    body: "M88 24 Q105 38 122 24 L144 30 L170 140 L158 144 L144 70 Q142 90 138 100 Q146 150 146 206 Q105 214 64 206 Q64 150 72 100 Q68 90 66 70 L52 144 L40 140 L66 30 Z",
  },
  dressHalter: {
    viewBox: "34 2 142 210",
    body: "M92 8 H118 V22 Q122 44 140 62 Q138 82 132 100 L130 116 L170 194 Q105 210 40 194 L80 116 L78 100 Q72 82 70 62 Q88 44 92 22 Z",
    details: "M92 22 H118 M100 23 Q98 44 95 66 M110 23 Q112 44 115 66 M78 100 H132 M80 116 H130",
  },
  body: {
    viewBox: "20 4 80 240",
    body: "M54 36 L54 44 Q38 46 34 56 L27 112 L33 114 L39 72 Q44 90 46 104 Q34 124 36 144 Q40 190 47 238 L56 238 L59 160 L61 160 L64 238 L73 238 Q80 190 84 144 Q86 124 74 104 Q76 90 81 72 L87 114 L93 112 L86 56 Q82 46 66 44 L66 36 Z",
    details: "M73 22 A13 13 0 1 0 47 22 A13 13 0 1 0 73 22",
  },
};

// Íconos de línea en un cuadro de 48 (mismo estilo que la hoja de cuidados)
const ICONS = {
  // Bolsa de compras con la etiqueta
  bag: `<path class="icon-line icon-fill" d="M9 16h30l-2.5 26a2 2 0 0 1-2 1.8H13.5a2 2 0 0 1-2-1.8z"/>
        <path class="icon-line" d="M17 20v-6a7 7 0 0 1 14 0v6"/>
        <path class="icon-accent" fill-rule="evenodd" d="M21.5 25h5l3 3v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9z M25.1 28.4a1.1 1.1 0 1 0-2.2 0 1.1 1.1 0 1 0 2.2 0z"/>`,
  // Billete
  cash: `<rect class="icon-line icon-fill" x="5" y="13" width="38" height="22" rx="3"/>
         <circle class="icon-line" cx="24" cy="24" r="5"/>
         <path class="icon-line" d="M11 19v.01M37 29v.01"/>`,
  // Globo de chat
  chat: `<path class="icon-line icon-fill" d="M8 11h32a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H20l-8 7v-7H8a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3z"/>
         <path class="icon-line" d="M15 20h18M15 26h11"/>`,
  // Casa (entrega a domicilio)
  home: `<path class="icon-line icon-fill" d="M7 22 24 8l17 14v19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/>
         <path class="icon-line" d="M19 43V30h10v13"/>`,
  // Anillo con destellos
  ring: `<circle class="icon-line" cx="22" cy="31" r="11"/>
         <circle class="icon-line" cx="22" cy="31" r="8"/>
         <path class="icon-line icon-fill" d="M18 15.5 20 12h4l2 3.5-4 4.5z"/>
         <path class="icon-line" d="M18 15.5h8"/>
         <path class="icon-accent" d="M38 5c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6z"/>
         <path class="icon-accent" d="M40.5 22c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z"/>`,
  // Caja de regalo
  gift: `<rect class="icon-line icon-fill" x="8" y="20" width="32" height="22" rx="2"/>
         <rect class="icon-line icon-fill" x="5" y="14" width="38" height="7" rx="2"/>
         <path class="icon-line" d="M24 14v28"/>
         <path class="icon-line" d="M24 14c-3-6-11-8-11-3 0 3 6 3 11 3zM24 14c3-6 11-8 11-3 0 3-6 3-11 3z"/>`,
  // Destello suelto
  sparkle: `<path class="icon-accent" d="M24 4c1.4 10 5 13.6 15 15-10 1.4-13.6 5-15 15-1.4-10-5-13.6-15-15 10-1.4 13.6-5 15-15z"/>`,
};

const params = new URLSearchParams(location.search);

for (const el of document.querySelectorAll("[data-garment]")) {
  const g = GARMENTS[el.dataset.garment];
  if (!g) continue;
  el.innerHTML = `<svg viewBox="${g.viewBox}" aria-hidden="true">
    <path class="garment-body" d="${g.body}"/>
    ${g.band ? '<rect class="garment-body" x="50" y="22" width="100" height="14" rx="2"/>' : ""}
    ${g.details ? `<path class="garment-line" d="${g.details}"/>` : ""}
    ${g.fly ? '<path class="garment-line" d="M100 36 V96" stroke-dasharray="6 6"/>' : ""}
  </svg>`;
}

for (const el of document.querySelectorAll("[data-icon]")) {
  const icon = ICONS[el.dataset.icon];
  if (icon) el.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${icon}</svg>`;
}

for (const el of document.querySelectorAll("[data-param]")) {
  const value = params.get(el.dataset.param);
  if (value !== null) el.textContent = value;
}

for (const el of document.querySelectorAll("[data-list]")) {
  const value = params.get(el.dataset.list) ?? el.dataset.default ?? "";
  el.innerHTML = "";
  for (const item of value.split(",").map((s) => s.trim()).filter(Boolean)) {
    const chip = document.createElement("span");
    chip.textContent = item;
    el.append(chip);
  }
}

for (const el of document.querySelectorAll("[data-photo]")) {
  const src = params.get(el.dataset.photo);
  if (!src) continue;
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  el.prepend(img);
  el.classList.add("has-photo");
}
