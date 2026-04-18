"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { deleteLinkedItem } from "@/lib/actions/linked-items";
import LinkedItemForm from "@/components/linked-items/linked-item-form";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { LinkedItemWithRelations, LinkedItemType } from "@/lib/queries/linked-items";
import type { Database } from "@/lib/types/database";

type Resident = Pick<Database["public"]["Tables"]["residents"]["Row"], "id" | "name">;
type Apartment = Pick<Database["public"]["Tables"]["apartments"]["Row"], "id" | "number">;

interface LinkedItemsClientProps {
  items: LinkedItemWithRelations[];
  itemType: LinkedItemType;
  residents: Resident[];
  apartments: Apartment[];
  locale: string;
}

export default function LinkedItemsClient({ items, itemType, residents, apartments, locale }: LinkedItemsClientProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const handleDelete = (id: string) => {
    if (!confirm(t("Kustutada kirje?", "Удалить запись?"))) return;
    setDeletingId(id);
    startTransition(async () => {
      await deleteLinkedItem(id);
      setDeletingId(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <LinkedItemForm
          locale={locale}
          itemType={itemType}
          residents={residents}
          apartments={apartments}
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t("Lisa", "Добавить")}
            </Button>
          }
        />
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          {t("Kirjeid pole veel", "Записей пока нет")}
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Tähis", "Идентификатор")}</TableHead>
                <TableHead>{t("Korter", "Квартира")}</TableHead>
                <TableHead>{t("Elanik", "Житель")}</TableHead>
                <TableHead>{t("Märkused", "Заметки")}</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const resident = item.residents as { id: string; name: string } | null;
                const apartment = item.apartments as { id: string; number: string } | null;
                return (
                  <TableRow key={item.id} className="group">
                    <TableCell className="font-medium">{item.identifier}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {apartment ? (
                        <Link href={`/${locale}/apartments/${apartment.id}`} className="hover:underline">
                          {t(`Korter ${apartment.number}`, `Кв. ${apartment.number}`)}
                        </Link>
                      ) : "—"}
                    </TableCell>
                    <TableCell>
                      {resident ? (
                        <Link href={`/${locale}/residents/${resident.id}`} className="hover:underline text-sm">
                          {resident.name}
                        </Link>
                      ) : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{item.notes ?? "—"}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <LinkedItemForm
                          locale={locale}
                          itemType={itemType}
                          residents={residents}
                          apartments={apartments}
                          item={item}
                          trigger={
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                          }
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id || isPending}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
