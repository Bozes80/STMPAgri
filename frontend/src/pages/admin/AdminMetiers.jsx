import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Loader2, Type } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import CrudManager from "@/components/admin/CrudManager";
import FontPicker from "@/components/admin/FontPicker";
import api, { formatApiError } from "@/lib/api";
import { resolveImageUrl } from "@/lib/media";

function SectionSettings() {
  const qc = useQueryClient();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data } = useQuery({
    queryKey: ["metiers"],
    queryFn: async () => (await api.get("/metiers")).data,
  });
  const { data: fonts = [] } = useQuery({
    queryKey: ["font-catalog"],
    queryFn: async () => (await api.get("/fonts")).data,
    staleTime: Infinity,
  });

  useEffect(() => { if (data?.settings) setForm(data.settings); }, [data]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await api.patch("/admin/metiers-settings", form);
      toast.success("Rubrique « Nos métiers » mise à jour.");
      qc.invalidateQueries({ queryKey: ["metiers"] });
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally { setSaving(false); }
  };

  if (!form) return null;

  return (
    <Card className="p-5 border-border mb-8" data-testid="admin-metiers-settings">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-heading font-semibold text-lg flex items-center gap-2">
            <Type className="h-5 w-5 text-[#0E7A3A]" /> Titre, textes et polices de la rubrique
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Affichés sur la page d'accueil. Les polices s'appliquent aussi aux pages de chaque métier.
          </p>
        </div>
        <Button onClick={save} disabled={saving} className="bg-[#0E7A3A] hover:bg-[#0b632f] text-white"
          data-testid="admin-metiers-settings-save">
          {saving ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Save className="h-4 w-4 mr-1.5" />}
          Enregistrer
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="metiers-eyebrow">Sur-titre</Label>
          <Input id="metiers-eyebrow" className="mt-1.5" value={form.eyebrow}
            onChange={(e) => set("eyebrow", e.target.value)} data-testid="admin-metiers-eyebrow" />
        </div>
        <div>
          <Label htmlFor="metiers-title">Titre</Label>
          <Input id="metiers-title" className="mt-1.5" value={form.title}
            onChange={(e) => set("title", e.target.value)} data-testid="admin-metiers-title" />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="metiers-subtitle">Texte d'introduction</Label>
          <Textarea id="metiers-subtitle" rows={2} className="mt-1.5" value={form.subtitle}
            onChange={(e) => set("subtitle", e.target.value)} data-testid="admin-metiers-subtitle" />
        </div>
        <FontPicker fonts={fonts} allowDefault
          label="Police des titres"
          description="Titre de la rubrique et titres des métiers"
          value={form.font_headings}
          onChange={(v) => set("font_headings", v)}
          testid="admin-metiers-font-headings"
        />
        <FontPicker fonts={fonts} allowDefault
          label="Police des textes"
          description="Descriptions et paragraphes des métiers"
          value={form.font_body}
          onChange={(v) => set("font_body", v)}
          testid="admin-metiers-font-body"
        />
      </div>
    </Card>
  );
}

export default function AdminMetiers() {
  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => (await api.get("/admin/categories")).data,
  });
  const catOptions = [
    { value: "none", label: "Aucune" },
    ...categories.map((c) => ({ value: c.value, label: c.name })),
  ];

  return (
    <div data-testid="admin-metiers-page">
      <SectionSettings />
      <CrudManager
        testid="admin-metiers"
        title="Nos métiers"
        description="Chaque métier a une carte sur la page d'accueil et sa propre page."
        queryKey={["admin-metiers"]}
        listUrl="/admin/metiers"
        mutateUrl="/admin/metiers"
        hideable
        extraQueryKeys={[["metiers"]]}
        emptyItem={{
          title: "", key: "", text: "", tagline: "", intro: "", features: "",
          image: "", icon: "", related_category: "none", order: 0,
        }}
        fields={[
          { name: "title", label: "Titre", type: "text" },
          { name: "text", label: "Texte court (carte de la page d'accueil)", type: "textarea", rows: 2 },
          { name: "tagline", label: "Sous-titre de la page du métier", type: "text" },
          { name: "intro", label: "Présentation (un paragraphe par ligne)", type: "textarea", rows: 6 },
          { name: "features", label: "Prestations", type: "list", placeholder: "Une prestation par ligne" },
          { name: "image", label: "Image d'en-tête de la page", type: "image" },
          { name: "icon", label: "Icône (optionnel — sinon pictogramme par défaut)", type: "image" },
          { name: "related_category", label: "Catégorie de produits liée (bouton « Voir les… »)", type: "select", options: catOptions },
          { name: "key", label: "Adresse de la page (laisser vide pour la générer depuis le titre)", type: "text", placeholder: "ex : import-export" },
          { name: "order", label: "Ordre d'affichage", type: "number" },
        ]}
        columns={[
          { header: "Image", render: (m) => m.image
            ? <img src={resolveImageUrl(m.image)} alt="" className="h-11 w-16 rounded-md object-cover" />
            : <span className="text-muted-foreground">—</span> },
          { header: "Titre", render: (m) => <span className="font-medium">{m.title}</span> },
          { header: "Page", render: (m) => <span className="text-xs font-mono text-muted-foreground">/metiers/{m.key}</span> },
          { header: "Texte court", render: (m) => <span className="text-sm text-muted-foreground line-clamp-1">{m.text || "—"}</span> },
        ]}
      />
    </div>
  );
}
