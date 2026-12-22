import { useEffect } from "react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { loadGoogleFonts } from "@/lib/googleFonts";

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
    if (theme.font_footer) {
      root.style.setProperty("--font-footer", `"${theme.font_footer}", system-ui, sans-serif`);
      root.setAttribute("data-footer-font", "");
    } else {
      root.removeAttribute("data-footer-font");
    }
    loadGoogleFonts("stmp-theme-fonts", theme.font_weights);
  }, [theme]);

  return children;
}
