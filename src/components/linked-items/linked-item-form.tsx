"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createLinkedItem, updateLinkedItem } from "@/lib/actions/linked-items";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Database } from "@/lib/types/database";
import type { LinkedItemType } from "@/lib/queries/linked-items";

type LinkedItem = Database["public"]["Tables"]["linked_items"]["Row"];
type Resident = Pick<Database["public"]["Tables"]["residents"]["Row"], "id" | "name">;
type Apartment = Pick<Database["public"]["Tables"]["apartments"]["Row"], "id" | "number">;

interface LinkedItemFormProps {
  locale: string;
  itemType: LinkedItemType;
  residents: Resident[];
  apartments: Apartment[];
  item?: LinkedItem;
  trigger: React.ReactNode;
}

const TYPE_LABELS: Record<LinkedItemType, { et: string; ru: string }> = {
  storage_room: { et: "Panipaik", ru: "Кладовая" },
  parking_spot: { et: "Parkimiskoht", ru: "Парковочное место" },
  electronic_key: { et: "E-võti", ru: "Электронный ключ" },
  gate_remote: { et: "Väravapult", ru: "Пульт ворот" },
};

export default function LinkedItemForm({ locale, itemType, residents, apartments, item, trigger }: LinkedItemFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;
  const typeLabel = TYPE_LABELS[itemType]?.[locale === "ru" ? "ru" : "et"] ?? itemType;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("type", itemType);
    startTransition(async () => {
      try {
        if (item) {
          await updateLinkedItem(item.id, formData);
        } else {
          await createLinkedItem(formData);
        }
        setOpen(false);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : t("Viga salvestamisel", "Ошибка сохранения"));
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {item ? `${t("Muuda", "Редактировать")}: ${typeLabel}` : `${t("Lisa", "Добавить")}: ${typeLabel}`}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="identifier">{t("Tähis *", "Идентификатор *")}</Label>
            <Input
              id="identifier"
              name="identifier"
              required
              defaultValue={item?.identifier}
              placeholder={itemType === "parking_spot" ? "P-12" : itemType === "storage_room" ? "K-3" : itemType === "electronic_key" ? "K001" : "R-1"}
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apartment_id">{t("Korter", "Квартира")}</Label>
            <select
              id="apartment_id"
              name="apartment_id"
              defaultValue={item?.apartment_id ?? ""}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">{t("— vali korter —", "— выбрать квартиру —")}</option>
              {apartments.map((a) => (
                <option key={a.id} value={a.id}>{t(`Korter ${a.number}`, `Кв. ${a.number}`)}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="resident_id">{t("Elanik", "Житель")}</Label>
            <select
              id="resident_id"
              name="resident_id"
              defaultValue={item?.resident_id ?? ""}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">{t("— vali elanik —", "— выбрать жильца —")}</option>
              {residents.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">{t("Märkused", "Заметки")}</Label>
            <Input id="notes" name="notes" defaultValue={item?.notes ?? ""} placeholder={t("Valikuline", "Необязательно")} />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <DialogClose render={<Button type="button" variant="outline" />}>
              {t("Tühista", "Отмена")}
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? t("Salvestan...", "Сохранение...") : t("Salvesta", "Сохранить")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
