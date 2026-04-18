"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createInteraction } from "@/lib/actions/interactions";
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
import { Plus } from "lucide-react";

interface InteractionFormProps {
  residentId: string;
  locale: string;
}

export default function InteractionForm({ residentId, locale }: InteractionFormProps) {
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
        await createInteraction(residentId, formData);
        setOpen(false);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : t("Viga salvestamisel", "Ошибка сохранения"));
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            {t("Lisa suhtlus", "Добавить")}
          </Button>
        }
      />
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("Lisa suhtlus", "Добавить запись")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="type">{t("Tüüp", "Тип")}</Label>
              <select
                id="type"
                name="type"
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="note">{t("Märkus", "Заметка")}</option>
                <option value="call">{t("Kõne", "Звонок")}</option>
                <option value="sms">SMS</option>
                <option value="email">Email</option>
                <option value="complaint">{t("Kaebus", "Жалоба")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="direction">{t("Suund", "Направление")}</Label>
              <select
                id="direction"
                name="direction"
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="outbound">{t("Väljaminev", "Исходящий")}</option>
                <option value="inbound">{t("Sissetulev", "Входящий")}</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="subject">{t("Teema", "Тема")}</Label>
            <Input id="subject" name="subject" placeholder={t("Valikuline teema", "Необязательно")} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="body">{t("Sisu", "Содержание")}</Label>
            <Textarea id="body" name="body" rows={4} placeholder={t("Kirjelda suhtlust...", "Описание...")} />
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
