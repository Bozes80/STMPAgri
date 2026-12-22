import {
  DndContext, PointerSensor, closestCorners, useDroppable, useSensor, useSensors,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import SortableMenuItem from "@/components/admin/SortableMenuItem";
import { splitFooterColumns } from "@/lib/footerColumns";

function Column({ col, rows, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${col}` });
  return (
    <div
      ref={setNodeRef}
      data-testid={`menu-footer-column-${col}`}
      className={`min-w-0 rounded-lg border border-dashed p-3 min-h-[120px] transition-colors ${isOver ? "border-[#0E7A3A] bg-[#0E7A3A]/5" : "border-border"}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
        Colonne {col} <span className="font-normal normal-case">· {rows.length} élément{rows.length > 1 ? "s" : ""}</span>
      </p>
      <SortableContext items={rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-1.5">
          {children}
          {rows.length === 0 && (
            <p className="py-6 text-center text-xs text-muted-foreground">Glissez un élément ici.</p>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

/** Éditeur du menu pied de page : 2 colonnes, glisser-déposer + afficher/masquer. */
export default function FooterColumnsBoard({ items, onChange, onEdit, onDelete, onToggle }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const cols = splitFooterColumns(items);

  const commit = (c1, c2) => onChange([
    ...c1.map((it, i) => ({ ...it, column: 1, order: i })),
    ...c2.map((it, i) => ({ ...it, column: 2, order: i })),
  ]);

  const move = (id, targetCol, overId) => {
    const all = [...cols[0], ...cols[1]];
    const item = all.find((i) => i.id === id);
    if (!item) return;
    const next = cols.map((c) => c.filter((i) => i.id !== id));
    const target = next[targetCol - 1];
    const idx = overId ? target.findIndex((i) => i.id === overId) : -1;
    target.splice(idx < 0 ? target.length : idx, 0, item);
    commit(next[0], next[1]);
  };

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const overStr = String(over.id);
    if (overStr.startsWith("col-")) return move(active.id, Number(overStr.slice(4)));
    const targetCol = cols[0].some((i) => i.id === over.id) ? 1 : 2;
    const sourceCol = cols[0].some((i) => i.id === active.id) ? 1 : 2;
    if (sourceCol === targetCol) {
      // Même colonne : en descendant, on se place après l'élément survolé
      const list = cols[targetCol - 1];
      const from = list.findIndex((i) => i.id === active.id);
      const to = list.findIndex((i) => i.id === over.id);
      const reordered = list.slice();
      reordered.splice(to, 0, reordered.splice(from, 1)[0]);
      return targetCol === 1 ? commit(reordered, cols[1]) : commit(cols[0], reordered);
    }
    move(active.id, targetCol, over.id);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={onDragEnd}>
      <div className="grid gap-4 md:grid-cols-2" data-testid="menu-footer-items">
        {[1, 2].map((col) => (
          <Column key={col} col={col} rows={cols[col - 1]}>
            {cols[col - 1].map((item) => (
              <SortableMenuItem
                key={item.id}
                item={item}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggle={onToggle}
                onMoveColumn={() => move(item.id, col === 1 ? 2 : 1)}
                moveLabel={`Déplacer vers la colonne ${col === 1 ? 2 : 1}`}
                moveShort={`Col. ${col === 1 ? 2 : 1}`}
                moveDirection={col === 1 ? "right" : "left"}
              />
            ))}
          </Column>
        ))}
      </div>
    </DndContext>
  );
}
