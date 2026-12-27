const catsEl = document.getElementById("cats");
const catalogueEl = document.getElementById("catalogue");
const valuesEl = document.getElementById("valeurs");

const WHATSAPP = "22390232222";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function whatsappLink(item) {
  const text = item
    ? `Bonjour Natural Bioty, je souhaite réserver : ${item.name} (${item.priceLabel}).`
    : "Bonjour Natural Bioty, je souhaite prendre rendez-vous.";
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
}

function card(item) {
  const includes = (item.includes || [])
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("");
  const note = item.note ? `<p class="note">${escapeHtml(item.note)}</p>` : "";

  return `
    <article class="card${item.featured ? " featured" : ""}">
      <div class="card-top">
        <p class="kicker">${escapeHtml(item.kicker)}</p>
        ${item.featured ? '<span class="badge">Signature</span>' : ""}
      </div>
      <h3>${escapeHtml(item.name)}</h3>
      <p class="summary">${escapeHtml(item.summary)}</p>
      <ul>${includes}</ul>
      ${note}
      <div class="card-foot">
        <p class="price">${escapeHtml(item.priceLabel)}</p>
        <a class="reserve" href="${whatsappLink(item)}" target="_blank" rel="noopener noreferrer">Réserver</a>
      </div>
    </article>
  `;
}

function render(data) {
  catsEl.innerHTML = data.categories
    .map(
      (cat, index) =>
        `<button class="cat-btn${index === 0 ? " active" : ""}" data-target="${escapeHtml(cat.id)}" type="button">${escapeHtml(cat.name)}</button>`
    )
    .join("");

  catalogueEl.innerHTML = data.categories
    .map((cat) => {
      const tags = (cat.tags || [])
        .map((tag) => `<span>${escapeHtml(tag)}</span>`)
        .join("");
      return `
        <section class="section" id="${escapeHtml(cat.id)}">
          <div class="section-head">
            <p class="eyebrow">${escapeHtml(cat.eyebrow)}</p>
            <h2>${escapeHtml(cat.title)}</h2>
            <p class="section-intro">${escapeHtml(cat.intro)}</p>
            ${tags ? `<div class="tags">${tags}</div>` : ""}
          </div>
          <div class="grid">${cat.items.map(card).join("")}</div>
        </section>
      `;
    })
    .join("");

  valuesEl.innerHTML = `
    <p class="eyebrow">L’esprit du salon</p>
    <h2>Un soin naturel et bienveillant</h2>
    <div class="value-grid">
      ${data.values
        .map(
          (value) => `
            <article>
              <h3>${escapeHtml(value.title)}</h3>
              <p>${escapeHtml(value.text)}</p>
            </article>
          `
        )
        .join("")}
    </div>
  `;

  const defaultLink = whatsappLink();
  document.getElementById("hero-whatsapp").href = defaultLink;
  document.getElementById("dock-whatsapp").href = defaultLink;

  bindNav();
  bindDock();
}

function bindDock() {
  const dock = document.querySelector(".dock");
  const sync = () => {
    dock.classList.toggle("is-visible", window.scrollY > 220);
  };
  sync();
  window.addEventListener("scroll", sync, { passive: true });
}

function bindNav() {
  const buttons = [...catsEl.querySelectorAll(".cat-btn")];
  const sections = [...document.querySelectorAll(".section")];

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.target);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const syncActive = () => {
    const marker = 96;
    let current = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) current = section;
    });
    buttons.forEach((button) => {
      button.classList.toggle("active", button.dataset.target === current.id);
    });
  };

  syncActive();
  window.addEventListener("scroll", syncActive, { passive: true });
}

fetch("data/catalogue.json")
  .then((response) => {
    if (!response.ok) throw new Error("Catalogue introuvable");
    return response.json();
  })
  .then(render)
  .catch(() => {
    catalogueEl.innerHTML = `<p class="error">Le catalogue n’a pas pu être chargé. Appelez le 90 23 22 22.</p>`;
  });
