import { Badge } from "@/components/ui/badge";
import CrudManager from "@/components/admin/CrudManager";
import { resolveImageUrl } from "@/lib/media";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export default function AdminProducts() {
  // Liste admin : inclut les catégories masquées pour garder leur libellé.
  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => (await api.get("/admin/categories")).data,
  });
  const options = categories.map((c) => ({ value: c.value, label: c.is_active === false ? `${c.name} (masquée)` : c.name }));
  const catLabel = (v) => options.find((o) => o.value === v)?.label || v;
  const defaultCat = options[0]?.value || "engrais";

  return (
    <CrudManager
      testid="admin-products"
      title="Produits"
      description="Gérez votre catalogue d'intrants et d'équipements agricoles."
      queryKey={["admin-products"]}
      listUrl="/admin/products"
      hideable
      extraQueryKeys={[["products"]]}
      mutateUrl="/admin/products"
      emptyItem={{
        name: "", category: defaultCat, subcategory: "", description: "",
        characteristics: "", applications: "", image: "", featured: false, order: 0,
      }}
      fields={[
        { name: "name", label: "Nom du produit", type: "text" },
        { name: "category", label: "Catégorie", type: "select", options },
        { name: "subcategory", label: "Sous-catégorie (optionnel)", type: "text" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "characteristics", label: "Caractéristiques techniques", type: "list", placeholder: "Une caractéristique par ligne" },
        { name: "applications", label: "Domaines d'application", type: "list", placeholder: "Une application par ligne" },
        { name: "image", label: "Image du produit", type: "image" },
        { name: "featured", label: "Produit mis en avant", type: "checkbox", hint: "Afficher sur la page d'accueil" },
        { name: "order", label: "Ordre d'affichage", type: "number" },
      ]}
      columns={[
        { header: "Image", render: (p) => <img src={resolveImageUrl(p.image)} alt="" className="h-11 w-11 rounded-md object-cover" /> },
        { header: "Nom", render: (p) => <span className="font-medium">{p.name}</span> },
        { header: "Catégorie", render: (p) => <Badge variant="secondary">{catLabel(p.category)}</Badge> },
        { header: "Vedette", render: (p) => (p.featured ? <Badge className="bg-[#F2D400] text-[#1F2937] hover:bg-[#F2D400]">Oui</Badge> : <span className="text-muted-foreground">—</span>) },
      ]}
    />
  );
}
