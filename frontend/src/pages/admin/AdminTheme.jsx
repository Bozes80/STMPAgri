import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Wand2, Save, Loader2, RotateCcw, ExternalLink, Type, Palette as PaletteIcon } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import api, { formatApiError } from "@/lib/api";

const DEFAULT_THEME = {
  primary_color: "#0E7A3A",
  secondary_color: "#F2D400",
  background_color: "#F7F8F5",
  font_menu: "Manrope",
  font_headings: "Outfit",
  font_body: "Manrope",
};

const FONT_OPTIONS = [
  { value: "Outfit",            hint: "Moderne, géométrique — parfait pour les titres" },
  { value: "Manrope",           hint: "Sans-serif lisible — idéal pour le corps" },
  { value: "Inter",             hint: "Classique tech — polyvalent" },
  { value: "Playfair Display",  hint: "Serif éditorial — élégant pour les titres" },
  { value: "Space Grotesk",     hint: "Grotesque contemporain" },
  { value: "DM Sans",           hint: "Neutre & minimaliste" },
  { value: "Fraunces",          hint: "Serif expressif — pour un ton chaleureux" },
];

function ColorField({ label, value, onChange, testid, description }) {
  return (
    <div>
      <Label>{label}</Label>
      {description && <p className="text-[11px] text-muted-foreground mb-1.5">{description}</p>}
      <div className="flex items-center gap-2">
        <input
          type="color" value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-14 rounded-md border border-border cursor-pointer p-1 bg-background"
          data-testid={`${testid}-swatch`}
        />
        <Input
          value={value || ""} onChange={(e) => onChange(e.target.value)}
          placeholder="#000000"
          className="font-mono text-sm"
          data-testid={`${testid}-hex`}
        />
      </div>
    </div>
  );
}

function FontField({ label, value, onChange, testid, description }) {
  return (
    <div>
      <Label>{label}</Label>
      {description && <p className="text-[11px] text-muted-foreground mb-1.5">{description}</p>}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger data-testid={testid}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FONT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              <span style={{ fontFamily: `"${o.value}", system-ui, sans-serif` }} className="font-medium">{o.value}</span>
              <span className="text-muted-foreground ml-2 text-xs">— {o.hint}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div
        className="mt-2 p-3 rounded-md border border-border bg-muted/30 text-sm"
        style={{ fontFamily: `"${value}", system-ui, sans-serif` }}
        data-testid={`${testid}-preview`}
      >
        Aperçu : STMP Agri — Nourrir nos terres, ensemble.
      </div>
    </div>
  );
}

export default function AdminTheme() {
  const qc = useQueryClient();
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-site-settings"],
    queryFn: async () => (await api.get("/site-settings")).data,
  });

  useEffect(() => {
    if (data?.theme) setTheme({ ...DEFAULT_THEME, ...data.theme });
  }, [data]);

  const save = async () => {
    setSaving(true);
    try {
      await api.patch("/admin/site-settings", { theme });
      toast.success("Personnalisation visuelle appliquée sur tout le site.");
      qc.invalidateQueries({ queryKey: ["admin-site-settings"] });
      qc.invalidateQueries({ queryKey: ["public-site-settings"] });
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally { setSaving(false); }
  };

  const resetDefaults = async () => {
    setResetting(true);
    try {
      await api.patch("/admin/site-settings", { theme: DEFAULT_THEME });
      setTheme(DEFAULT_THEME);
      toast.success("Thème réinitialisé aux valeurs par défaut.");
      qc.invalidateQueries({ queryKey: ["admin-site-settings"] });
      qc.invalidateQueries({ queryKey: ["public-site-settings"] });
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally { setResetting(false); }
  };

  if (isLoading) {
    return <div className="py-16 text-center"><Loader2 className="h-6 w-6 animate-spin inline-block text-[#0E7A3A]" /></div>;
  }

  return (
    <div data-testid="admin-theme-page" className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
            <Wand2 className="h-6 w-6 text-[#0E7A3A]" /> Personnalisation visuelle
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Réglages globaux du site : couleurs et typographies. Modifications appliquées instantanément.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={resetDefaults} disabled={resetting} data-testid="admin-theme-reset">
            {resetting ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <RotateCcw className="h-4 w-4 mr-1.5" />}
            Réinitialiser
          </Button>
          <Button variant="outline" asChild data-testid="admin-theme-preview">
            <Link to="/" target="_blank"><ExternalLink className="h-4 w-4 mr-1.5" /> Voir le site</Link>
          </Button>
          <Button onClick={save} disabled={saving} className="bg-[#0E7A3A] hover:bg-[#0b632f] text-white"
            data-testid="admin-theme-save">
            {saving ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Save className="h-4 w-4 mr-1.5" />}
            Enregistrer
          </Button>
        </div>
      </div>

      {/* COULEURS */}
      <Card className="p-5 border-border" data-testid="admin-theme-colors-card">
        <h2 className="font-heading font-semibold text-lg flex items-center gap-2 mb-1">
          <PaletteIcon className="h-5 w-5 text-[#0E7A3A]" /> Couleurs principales
        </h2>
        <p className="text-xs text-muted-foreground mb-4">
          La couleur primaire est utilisée pour les boutons principaux, liens actifs, titres et éléments clés.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <ColorField
            label="Couleur primaire"
            description="Menu, boutons, titres, liens actifs"
            value={theme.primary_color}
            onChange={(v) => setTheme({ ...theme, primary_color: v })}
            testid="admin-theme-primary"
          />
          <ColorField
            label="Couleur secondaire"
            description="CTA jaunes, accents"
            value={theme.secondary_color}
            onChange={(v) => setTheme({ ...theme, secondary_color: v })}
            testid="admin-theme-secondary"
          />
          <ColorField
            label="Couleur de fond"
            description="Arrière-plan général des pages"
            value={theme.background_color}
            onChange={(v) => setTheme({ ...theme, background_color: v })}
            testid="admin-theme-bg"
          />
        </div>
      </Card>

      {/* TYPOGRAPHIE */}
      <Card className="p-5 border-border" data-testid="admin-theme-fonts-card">
        <h2 className="font-heading font-semibold text-lg flex items-center gap-2 mb-1">
          <Type className="h-5 w-5 text-[#0E7A3A]" /> Typographie
        </h2>
        <p className="text-xs text-muted-foreground mb-4">
          Sélectionnez une police pour chaque zone parmi une bibliothèque professionnelle (chargée automatiquement depuis Google Fonts).
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <FontField
            label="Police du menu"
            description="Barre de navigation, liens header"
            value={theme.font_menu}
            onChange={(v) => setTheme({ ...theme, font_menu: v })}
            testid="admin-theme-font-menu"
          />
          <FontField
            label="Police des titres"
            description="H1, H2, H3, éléments phares"
            value={theme.font_headings}
            onChange={(v) => setTheme({ ...theme, font_headings: v })}
            testid="admin-theme-font-headings"
          />
          <FontField
            label="Police du corps de texte"
            description="Paragraphes, descriptions, boutons"
            value={theme.font_body}
            onChange={(v) => setTheme({ ...theme, font_body: v })}
            testid="admin-theme-font-body"
          />
        </div>
      </Card>
    </div>
  );
}
