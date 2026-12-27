const root = document.querySelector("[data-location-menu]");
if (root) {
  const spanish = document.documentElement.lang.startsWith("es");
  const filters = root.querySelector('template[data-filters]');
  filters.replaceWith(filters.content);
  const buttons = [...root.querySelectorAll("[data-menu-filter]")];
  const items = [...root.querySelectorAll(".menu-item")];
  const status = root.querySelector(".menu-filter-status");
  const applyFilters = () => {
    const selected = buttons.find(button => button.getAttribute("aria-pressed") === "true")?.dataset.menuFilter;
    let visible = 0;
    items.forEach(item => {
      item.hidden = Boolean(selected !== "all" && !item.dataset.flags.includes(selected));
      if (!item.hidden) visible++;
    });
    root.querySelectorAll(".menu-section").forEach(section => {
      section.hidden = !section.querySelector(".menu-item:not([hidden])");
    });
    root.querySelectorAll(".menu-sheet").forEach(sheet => {
      sheet.hidden = !sheet.querySelector(".menu-item:not([hidden])");
    });
    status.textContent = selected !== "all"
      ? (visible ? (spanish ? `Mostrando ${visible} ${visible === 1 ? "opción" : "opciones"}.` : `Showing ${visible} ${visible === 1 ? "item" : "items"}.`) : (spanish ? "No hay opciones que coincidan con estos filtros." : "No items match these filters."))
      : (spanish ? "Mostrando todo el menú." : "Showing the full menu.");
  };
  buttons.forEach(button => button.addEventListener("click", () => {
    buttons.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
    applyFilters();
  }));
  applyFilters();
}
