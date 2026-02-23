const DATA_URL = "./pokedex.json";

// Mapa Tipo -> icono (en ./imgs)
// (Se usa encodeURI por espacios/paréntesis)
const TYPE_ICON = {
  Rock: "./imgs/tipo (1).jpeg",
  Steel: "./imgs/tipo (2).jpeg",
  Water: "./imgs/tipo (3).jpeg",
  Bug: "./imgs/tipo (4).jpeg",
  Dark: "./imgs/tipo (5).jpeg",
  Dragon: "./imgs/tipo (6).jpeg",
  Electric: "./imgs/tipo (7).jpeg",
  Fairy: "./imgs/tipo (8).jpeg",
  Fighting: "./imgs/tipo (9).jpeg",
  Flying: "./imgs/tipo (10).jpeg",
  Ghost: "./imgs/tipo (11).jpeg",
  Grass: "./imgs/tipo (12).jpeg",
  Psychic: "./imgs/tipo (13).jpeg",
  Ice: "./imgs/tipo (14).jpeg",
  Normal: "./imgs/tipo (15).jpeg",
  Poison: "./imgs/tipo (16).jpeg",
  Ground: "./imgs/tipo (17).jpeg",
  Fire: "./imgs/tipo (18).jpeg",
};

const iconSrc = (path) => encodeURI(path);

// DOM
const cardsRow = document.getElementById("cardsRow");
const filterInput = document.getElementById("filterInput");
const emptyState = document.getElementById("emptyState");

// Modal Bootstrap
const modalEl = document.getElementById("pokemonModal");
const modalTitle = document.getElementById("modalTitle");
const modalContent = document.getElementById("modalContent");
const bsModal = new bootstrap.Modal(modalEl);

let pokemons = [];
let filtered = [];

init();

async function init() {
  const res = await fetch(DATA_URL);
  const data = await res.json();

  pokemons = data;
  filtered = pokemons;

  renderCards(filtered);
  setupFilter();
}

function setupFilter() {

  filterInput.addEventListener("keyup", () => {
    const q = filterInput.value.trim().toLowerCase();

    filtered = pokemons.filter((p) =>
      String(p.name?.english ?? "").toLowerCase().includes(q)
    );

    renderCards(filtered);
  });
}

function renderCards(list) {
  cardsRow.innerHTML = "";

  if (!list.length) {
    emptyState.classList.remove("d-none");
    emptyState.textContent = "Sin resultados.";
    return;
  }
  emptyState.classList.add("d-none");

  for (const p of list) {
    const col = document.createElement("div");
    col.className = "col-12 col-sm-6 col-md-4 col-lg-3";

    const card = document.createElement("div");
    card.className = "card poke-card h-100 shadow-sm";
    card.setAttribute("role", "button");
    card.title = "Ver detalle";

    const body = document.createElement("div");
    body.className = "card-body";

    // Imagen (thumbnail)
    const imgWrap = document.createElement("div");
    imgWrap.className = "poke-img-wrap mb-2";

    const img = document.createElement("img");
    img.className = "poke-img";
    img.loading = "lazy";
    img.src = p.image?.thumbnail || p.image?.sprite || p.image?.hires || "";
    img.alt = p.name?.english ?? "Pokemon";
    img.onerror = () => (img.style.display = "none");

    imgWrap.appendChild(img);

    // Nombre
    const h5 = document.createElement("h5");
    h5.className = "card-title mb-1";
    h5.textContent = p.name?.english ?? "Sin nombre";

    // ID
    const idP = document.createElement("p");
    idP.className = "text-muted small mb-2";
    idP.textContent = `#${p.id ?? "?"}`;

    // Especie
    const speciesP = document.createElement("p");
    speciesP.className = "mb-1";
    speciesP.innerHTML = `<b>Especie:</b> ${escapeHtml(p.species ?? "N/A")}`;

    // Descripción corta
    const descP = document.createElement("p");
    descP.className = "small mb-2";
    const desc = String(p.description ?? "N/A");
    descP.textContent = desc.length > 90 ? desc.slice(0, 90) + "..." : desc;

    // Tipos (iconos)
    const typesDiv = document.createElement("div");
    typesDiv.className = "d-flex flex-wrap gap-2 align-items-center";

    (p.type ?? []).forEach((t) => {
      const src = TYPE_ICON[t];

      if (!src) {
        const badge = document.createElement("span");
        badge.className = "badge text-bg-secondary";
        badge.textContent = t;
        typesDiv.appendChild(badge);
        return;
      }

      const icon = document.createElement("img");
      icon.className = "type-icon";
      icon.src = iconSrc(src);
      icon.alt = t;
      icon.title = t;
      typesDiv.appendChild(icon);
    });

    // Ensamblar card
    body.appendChild(imgWrap);
    body.appendChild(h5);
    body.appendChild(idP);
    body.appendChild(speciesP);
    body.appendChild(descP);
    body.appendChild(typesDiv);

    card.appendChild(body);
    col.appendChild(card);
    cardsRow.appendChild(col);

    // Evento click para abrir detalle
    card.addEventListener("click", () => openDetail(p));
  }
}

function openDetail(p) {
  const name = p.name?.english ?? "Pokemon";
  const imgUrl = p.image?.hires || p.image?.sprite || p.image?.thumbnail || "";
  const height = p.profile?.height ?? "N/A";
  const weight = p.profile?.weight ?? "N/A";

  const typeIconsHtml = (p.type ?? [])
    .map((t) => {
      const src = TYPE_ICON[t];
      if (!src) return `<span class="badge text-bg-secondary me-1">${escapeHtml(t)}</span>`;
      return `<img class="type-icon me-1" src="${iconSrc(src)}" alt="${escapeHtml(t)}" title="${escapeHtml(t)}">`;
    })
    .join("");

  modalTitle.textContent = `${name} (#${p.id ?? "?"})`;

  modalContent.innerHTML = `
    <div class="row g-3 align-items-center">
      <div class="col-md-5">
        <div class="poke-img-wrap">
          <img class="poke-img" src="${imgUrl}" alt="${escapeHtml(name)}"
               onerror="this.style.display='none'">
        </div>
      </div>

      <div class="col-md-7">
        <div class="mb-2"><b>Tipos:</b> ${typeIconsHtml}</div>

        <ul class="list-group mb-3">
          <li class="list-group-item"><b>Especie:</b> ${escapeHtml(p.species ?? "N/A")}</li>
          <li class="list-group-item"><b>Altura:</b> ${escapeHtml(String(height))}</li>
          <li class="list-group-item"><b>Peso:</b> ${escapeHtml(String(weight))}</li>
        </ul>

        <div>
          <p class="mb-1"><b>Descripción:</b></p>
          <p class="mb-0 text-muted">${escapeHtml(p.description ?? "N/A")}</p>
        </div>
      </div>
    </div>
  `;

  bsModal.show();
}

function showError(msg) {
  emptyState.classList.remove("d-none");
  emptyState.textContent = msg;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}