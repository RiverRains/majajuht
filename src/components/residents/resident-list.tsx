"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { deleteResident } from "@/lib/actions/residents";
import ResidentForm from "@/components/residents/resident-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import type { Database } from "@/lib/types/database";

type Resident = Database["public"]["Tables"]["residents"]["Row"] & {
  apartments?: { id: string; number: string; area_m2: number; floor: number | null } | null;
};
type Apartment = Pick<Database["public"]["Tables"]["apartments"]["Row"], "id" | "number">;

interface ResidentListProps {
  residents: Resident[];
  apartments: Apartment[];
  locale: string;
}

export default function ResidentList({ residents, apartments, locale }: ResidentListProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const filtered = query.trim()
    ? residents.filter((r) =>
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.phone?.includes(query) ||
        r.email?.toLowerCase().includes(query.toLowerCase()) ||
        r.apartments?.number.includes(query)
      )
    : residents;

  const handleDelete = (id: string) => {
    if (!confirm(t("Kas kustutada elanik?", "Удалить жильца?"))) return;
    setDeletingId(id);
    startTransition(async () => {
      await deleteResident(id);
      setDeletingId(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Otsi nime, telefoni, e-posti...", "Поиск по имени, тел., email...")}
            className="pl-9"
          />
        </div>
        <ResidentForm
          locale={locale}
          apartments={apartments}
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t("Lisa elanik", "Добавить жильца")}
            </Button>
          }
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          {query ? t("Tulemusi ei leitud", "Результатов не найдено") : t("Elanikke pole veel lisatud", "Жильцов пока нет")}
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Nimi", "Имя")}</TableHead>
                <TableHead>{t("Korter", "Квартира")}</TableHead>
                <TableHead>{t("Telefon", "Телефон")}</TableHead>
                <TableHead>{t("Staatus", "Статус")}</TableHead>
                <TableHead>{t("Roll", "Роль")}</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((resident) => (
                <TableRow key={resident.id} className="group">
                  <TableCell>
                    <Link
                      href={`/${locale}/residents/${resident.id}`}
                      className="font-medium hover:underline"
                    >
                      {resident.name}
                    </Link>
                    {resident.email && (
                      <div className="text-xs text-muted-foreground">{resident.email}</div>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {resident.apartments
                      ? `${t("Korter", "Кв.")} ${resident.apartments.number}`
                      : "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {resident.phone || "—"}
                  </TableCell>
                  <TableCell>
                    {resident.payment_status === "debtor" ? (
                      <Badge variant="destructive">
                        {resident.months_behind > 0
                          ? `${resident.months_behind} ${t("kuud", "мес.")}`
                          : t("Võlglane", "Должник")}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">{t("Tasutud", "Оплачено")}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {resident.is_owner ? t("Omanik", "Собств.") : t("Üürnik", "Арендат.")}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ResidentForm
                        locale={locale}
                        apartments={apartments}
                        resident={resident}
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
                        onClick={() => handleDelete(resident.id)}
                        disabled={deletingId === resident.id || isPending}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        {t(`${filtered.length} elanik${filtered.length === 1 ? "" : "ku"}`, `${filtered.length} жильц${filtered.length === 1 ? "ец" : "ов"}`)}
      </p>
    </div>
  );
}
