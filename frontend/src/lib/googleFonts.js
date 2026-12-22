/** Charge (ou met à jour) une feuille Google Fonts identifiée par `id`. `fonts` = { "Nom": "400;700" }. */
export function loadGoogleFonts(id, fonts) {
  const names = Object.keys(fonts || {});
  if (names.length === 0) return;
  const href = "https://fonts.googleapis.com/css2?"
    + names.map((n) => `family=${n.trim().replace(/\s+/g, "+")}:wght@${fonts[n]}`).join("&")
    + "&display=swap";
  let link = document.getElementById(id);
  if (!link) {
    link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.getAttribute("href") !== href) link.setAttribute("href", href);
}
