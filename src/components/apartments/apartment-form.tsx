"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createApartment, updateApartment } from "@/lib/actions/apartments";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Database } from "@/lib/types/database";

type Apartment = Database["public"]["Tables"]["apartments"]["Row"];

interface ApartmentFormProps {
  locale: string;
  apartment?: Apartment;
  trigger: React.ReactNode;
}

export default function ApartmentForm({ locale, apartment, trigger }: ApartmentFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        if (apartment) {
          await updateApartment(apartment.id, formData);
        } else {
          await createApartment(formData);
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
            {apartment ? t("Muuda korterit", "Редактировать квартиру") : t("Lisa korter", "Добавить квартиру")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="number">{t("Number *", "Номер *")}</Label>
              <Input id="number" name="number" required defaultValue={apartment?.number} autoFocus placeholder="1" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="area_m2">{t("Pind (m²)", "Площадь (м²)")}</Label>
              <Input id="area_m2" name="area_m2" type="number" step="0.01" min="0" defaultValue={apartment?.area_m2} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="floor">{t("Korrus", "Этаж")}</Label>
              <Input id="floor" name="floor" type="number" min="0" defaultValue={apartment?.floor ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="entrance">{t("Sissekäik", "Подъезд")}</Label>
              <Input id="entrance" name="entrance" defaultValue={apartment?.entrance ?? ""} placeholder="A" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rooms">{t("Tube", "Комнат")}</Label>
              <Input id="rooms" name="rooms" type="number" min="0" defaultValue={apartment?.rooms ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ownership_share_pct">{t("Osa (%)", "Доля (%)")}</Label>
              <Input id="ownership_share_pct" name="ownership_share_pct" type="number" step="0.0001" min="0" max="100" defaultValue={apartment?.ownership_share_pct} />
            </div>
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
