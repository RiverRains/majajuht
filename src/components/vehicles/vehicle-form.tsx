"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createVehicle, updateVehicle } from "@/lib/actions/vehicles";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Database } from "@/lib/types/database";

type Vehicle = Database["public"]["Tables"]["vehicles"]["Row"];
type Resident = Pick<Database["public"]["Tables"]["residents"]["Row"], "id" | "name">;

interface VehicleFormProps {
  locale: string;
  residents: Resident[];
  vehicle?: Vehicle;
  trigger: React.ReactNode;
}

export default function VehicleForm({ locale, residents, vehicle, trigger }: VehicleFormProps) {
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
        if (vehicle) {
          await updateVehicle(vehicle.id, formData);
        } else {
          await createVehicle(formData);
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
            {vehicle ? t("Muuda sõidukit", "Редактировать сõiduk") : t("Lisa sõiduk", "Добавить транспорт")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="plate_number">{t("Numbrimärk *", "Гос. номер *")}</Label>
            <Input id="plate_number" name="plate_number" required defaultValue={vehicle?.plate_number} placeholder="123ABC" autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="make">{t("Mark", "Марка")}</Label>
              <Input id="make" name="make" defaultValue={vehicle?.make} placeholder="Toyota" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="color">{t("Värvus", "Цвет")}</Label>
              <Input id="color" name="color" defaultValue={vehicle?.color} placeholder={t("hall", "серый")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="resident_id">{t("Elanik *", "Житель *")}</Label>
            <select
              id="resident_id"
              name="resident_id"
              required
              defaultValue={vehicle?.resident_id ?? ""}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">{t("— vali elanik —", "— выбрать жильца —")}</option>
              {residents.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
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
