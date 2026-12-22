import { Ship, Sprout, ShieldCheck, Truck, Factory, Store, Briefcase } from "lucide-react";
import { resolveImageUrl } from "@/lib/media";

const ICONS = {
  "import-export": Ship, intrants: Sprout, phyto: ShieldCheck,
  transport: Truck, agro: Factory, commerce: Store,
};

/** Icône d'un métier : image choisie dans le back-office, sinon pictogramme par défaut. */
export default function MetierIcon({ metier, className = "h-7 w-7" }) {
  if (metier?.icon) {
    return <img src={resolveImageUrl(metier.icon)} alt="" className={`${className} object-contain`} />;
  }
  const Icon = ICONS[metier?.key] || Briefcase;
  return <Icon className={className} />;
}
