import { useEffect } from "react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

// Polices Google Fonts autorisées + leurs poids
const FONT_HREFS = {
  "Outfit":            "family=Outfit:wght@400;500;600;700;800",
  "Manrope":           "family=Manrope:wght@400;500;600;700",
  "Inter":             "family=Inter:wght@400;500;600;700",
  "Playfair Display":  "family=Playfair+Display:wght@400;600;700;800",
  "Space Grotesk":     "family=Space+Grotesk:wght@400;500;600;700",
  "DM Sans":           "family=DM+Sans:wght@400;500;600;700",
  "Fraunces":          "family=Fraunces:wght@400;600;700;800",
};

function ensureGoogleFontLoaded(fonts) {
  const wanted = [...new Set(fonts.filter((f) => f && FONT_HREFS[f]))];
  if (wanted.length === 0) return;
  const id = "stmp-theme-fonts";
  const href = "https://fonts.googleapis.com/css2?" + wanted.map((f) => FONT_HREFS[f]).join("&") + "&display=swap";
  let link = document.getElementById(id);
  if (!link) {
    link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.href !== href) link.href = href;
}

/**
 * Injecte le thème (CSS variables + Google Fonts + overrides ciblés) dans <head>.
 * S'auto-actualise dès que le hook useSiteSettings retourne de nouvelles valeurs.
 */
export default function ThemeProvider({ children }) {
  const { settings } = useSiteSettings();
  const theme = settings?.theme;

  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    root.style.setProperty("--stmp-primary", theme.primary_color);
    root.style.setProperty("--stmp-secondary", theme.secondary_color);
    root.style.setProperty("--stmp-page-bg", theme.background_color);
    root.style.setProperty("--font-menu", `"${theme.font_menu}", system-ui, sans-serif`);
    root.style.setProperty("--font-heading", `"${theme.font_headings}", system-ui, serif`);
    root.style.setProperty("--font-body", `"${theme.font_body}", system-ui, sans-serif`);
    ensureGoogleFontLoaded([theme.font_menu, theme.font_headings, theme.font_body]);
  }, [theme]);

  return children;
}
