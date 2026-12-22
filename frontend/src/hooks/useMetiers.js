import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { loadGoogleFonts } from "@/lib/googleFonts";

/**
 * Charge « Nos métiers » (/api/metiers) : réglages de la rubrique + liste des métiers visibles.
 * `fontStyle` est à poser sur le conteneur de la rubrique pour appliquer ses polices dédiées.
 */
export function useMetiers() {
  const { data, isLoading } = useQuery({
    queryKey: ["metiers"],
    queryFn: async () => (await api.get("/metiers")).data,
    staleTime: 60 * 1000,
  });
  const settings = data?.settings || {};

  useEffect(() => {
    loadGoogleFonts("stmp-metiers-fonts", settings.font_weights);
  }, [settings.font_weights]);

  const fontStyle = {
    ...(settings.font_headings ? { "--font-heading": `"${settings.font_headings}", system-ui, serif` } : {}),
    ...(settings.font_body ? { fontFamily: `"${settings.font_body}", system-ui, sans-serif` } : {}),
  };

  return { settings, items: data?.items || [], fontStyle, isLoading };
}
