"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createResident, updateResident } from "@/lib/actions/residents";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Database } from "@/lib/types/database";

type Apartment = Pick<Database["public"]["Tables"]["apartments"]["Row"], "id" | "number">;
type Resident = Database["public"]["Tables"]["residents"]["Row"];

interface ResidentFormProps {
  locale: string;
  apartments: Apartment[];
  resident?: Resident;
  trigger: React.ReactNode;
  onSuccess?: () => void;
}

export default function ResidentForm({ locale, apartments, resident, trigger, onSuccess }: ResidentFormProps) {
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
        if (resident) {
          await updateResident(resident.id, formData);
        } else {
          await createResident(formData);
        }
        setOpen(false);
        router.refresh();
        onSuccess?.();
      } catch (err) {
        setError(err instanceof Error ? err.message : t("Viga salvestamisel", "Ошибка сохранения"));
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {resident ? t("Muuda elanikku", "Редактировать жильца") : t("Lisa elanik", "Добавить жильца")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="name">{t("Nimi *", "Имя *")}</Label>
              <Input id="name" name="name" required defaultValue={resident?.name} autoFocus />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">{t("Telefon", "Телефон")}</Label>
              <Input id="phone" name="phone" type="tel" defaultValue={resident?.phone} placeholder="+372 5..." />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">{t("E-mail", "E-mail")}</Label>
              <Input id="email" name="email" type="email" defaultValue={resident?.email} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="apartment_id">{t("Korter", "Квартира")}</Label>
              <select
                id="apartment_id"
                name="apartment_id"
                defaultValue={resident?.apartment_id ?? ""}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">{t("— vali —", "— выбрать —")}</option>
                {apartments.map((apt) => (
                  <option key={apt.id} value={apt.id}>{t(`Korter ${apt.number}`, `Кв. ${apt.number}`)}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="preferred_contact">{t("Kontakt", "Контакт")}</Label>
              <select
                id="preferred_contact"
                name="preferred_contact"
                defaultValue={resident?.preferred_contact ?? "phone"}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="phone">{t("Telefon", "Телефон")}</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="is_owner">{t("Roll", "Роль")}</Label>
              <select
                id="is_owner"
                name="is_owner"
                defaultValue={resident?.is_owner !== false ? "true" : "false"}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="true">{t("Omanik", "Собственник")}</option>
                <option value="false">{t("Üürnik", "Арендатор")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payment_status">{t("Maksestaatus", "Статус оплаты")}</Label>
              <select
                id="payment_status"
                name="payment_status"
                defaultValue={resident?.payment_status ?? "paid"}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="paid">{t("Tasutud", "Оплачено")}</option>
                <option value="debtor">{t("Võlglane", "Должник")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="months_behind">{t("Võlgnevus (kuud)", "Долг (мес.)")}</Label>
              <Input
                id="months_behind"
                name="months_behind"
                type="number"
                min={0}
                defaultValue={resident?.months_behind ?? 0}
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="private_notes">{t("Eramärkmed", "Личные заметки")}</Label>
              <Textarea
                id="private_notes"
                name="private_notes"
                rows={3}
                defaultValue={resident?.private_notes}
                placeholder={t("Ainult juhatuse jaoks...", "Только для правления...")}
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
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
