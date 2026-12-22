import { useEffect, useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import { loadGoogleFonts } from "@/lib/googleFonts";

const MAX_RESULTS = 60;
const CATEGORY_FR = {
  "Sans Serif": "Sans empattement", "Serif": "Avec empattement", "Display": "Titrage",
  "Handwriting": "Manuscrite", "Monospace": "Chasse fixe",
};

/** Sélecteur de police avec recherche dans tout le catalogue Google Fonts + aperçu. */
export default function FontPicker({ fonts, label, description, value, onChange, testid, allowDefault = false }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q ? fonts.filter((f) => f.name.toLowerCase().includes(q)) : fonts;
    return list.slice(0, MAX_RESULTS);
  }, [fonts, search]);

  // Charge la police choisie pour l'aperçu
  useEffect(() => {
    const f = fonts.find((x) => x.name === value);
    if (f) loadGoogleFonts(`${testid}-preview-font`, { [f.name]: f.weights });
  }, [fonts, value, testid]);

  const pick = (name) => { onChange(name); setOpen(false); setSearch(""); };

  return (
    <div>
      <Label>{label}</Label>
      {description && <p className="text-[11px] text-muted-foreground mb-1.5">{description}</p>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" role="combobox" aria-expanded={open}
            className="w-full justify-between font-normal" data-testid={testid}>
            {value || "Par défaut (polices du site)"}
            <ChevronsUpDown className="h-4 w-4 opacity-50 shrink-0" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-[var(--radix-popover-trigger-width)] min-w-[280px]" align="start">
          <Command shouldFilter={false}>
            <CommandInput placeholder="Rechercher une police…" value={search} onValueChange={setSearch}
              data-testid={`${testid}-search`} />
            <CommandList>
              <CommandEmpty>Aucune police trouvée.</CommandEmpty>
              <CommandGroup>
                {allowDefault && !search && (
                  <CommandItem value="__default" onSelect={() => pick("")} data-testid={`${testid}-option-default`}>
                    <Check className={`h-4 w-4 mr-2 ${value ? "opacity-0" : "opacity-100"}`} />
                    Par défaut (polices du site)
                  </CommandItem>
                )}
                {results.map((f) => (
                  <CommandItem key={f.name} value={f.name} onSelect={() => pick(f.name)}
                    data-testid={`${testid}-option-${f.name.toLowerCase().replace(/\s+/g, "-")}`}>
                    <Check className={`h-4 w-4 mr-2 ${value === f.name ? "opacity-100" : "opacity-0"}`} />
                    <span className="font-medium">{f.name}</span>
                    <span className="text-muted-foreground ml-2 text-xs">{CATEGORY_FR[f.category] || f.category}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
              {results.length === MAX_RESULTS && (
                <p className="px-3 py-2 text-[11px] text-muted-foreground border-t border-border">
                  {MAX_RESULTS} premières polices affichées — tapez un nom pour chercher parmi les {fonts.length}.
                </p>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <div
        className="mt-2 p-3 rounded-md border border-border bg-muted/30 text-sm"
        style={value ? { fontFamily: `"${value}", system-ui, sans-serif` } : undefined}
        data-testid={`${testid}-preview`}
      >
        Aperçu : STMP Agri — Nourrir nos terres, ensemble.
      </div>
    </div>
  );
}
