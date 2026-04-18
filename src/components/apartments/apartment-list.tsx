"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { deleteApartment } from "@/lib/actions/apartments";
import ApartmentForm from "@/components/apartments/apartment-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import type { ApartmentWithResidents } from "@/lib/queries/apartments";

interface ApartmentListProps {
  apartments: ApartmentWithResidents[];
  locale: string;
}

export default function ApartmentList({ apartments, locale }: ApartmentListProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const filtered = query.trim()
    ? apartments.filter((a) => a.number.includes(query) || a.entrance?.toLowerCase().includes(query.toLowerCase()))
    : apartments;

  const handleDelete = (id: string, residentCount: number) => {
    if (residentCount > 0) {
      alert(t("Ei saa kustutada — korteriga on seotud elanikud", "Нельзя удалить — с квартирой связаны жильцы"));
      return;
    }
    if (!confirm(t("Kas kustutada korter?", "Удалить квартиру?"))) return;
    setDeletingId(id);
    startTransition(async () => {
      await deleteApartment(id);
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
            placeholder={t("Otsi numbri järgi...", "Поиск по номеру...")}
            className="pl-9"
          />
        </div>
        <ApartmentForm
          locale={locale}
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t("Lisa korter", "Добавить квартиру")}
            </Button>
          }
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          {query ? t("Tulemusi ei leitud", "Результатов не найдено") : t("Kortereid pole veel lisatud", "Квартир пока нет")}
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Number", "Номер")}</TableHead>
                <TableHead>{t("Pind", "Площадь")}</TableHead>
                <TableHead>{t("Korrus", "Этаж")}</TableHead>
                <TableHead>{t("Sissekäik", "Подъезд")}</TableHead>
                <TableHead>{t("Tube", "Комнат")}</TableHead>
                <TableHead>{t("Elanikud", "Жильцы")}</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((apt) => {
                const residentCount = apt.residents?.length ?? 0;
                const hasDebtor = apt.residents?.some((r) => r.payment_status === "debtor");
                return (
                  <TableRow key={apt.id} className="group">
                    <TableCell>
                      <Link href={`/${locale}/apartments/${apt.id}`} className="font-medium hover:underline">
                        {apt.number}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{apt.area_m2 ? `${apt.area_m2}m²` : "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{apt.floor ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{apt.entrance ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{apt.rooms ?? "—"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm text-muted-foreground">{residentCount}</span>
                        {hasDebtor && <Badge variant="destructive" className="text-xs">{t("Võlg", "Долг")}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ApartmentForm
                          locale={locale}
                          apartment={apt}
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
                          onClick={() => handleDelete(apt.id, residentCount)}
                          disabled={deletingId === apt.id || isPending}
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

      <p className="text-xs text-muted-foreground">
        {t(`${filtered.length} korterit`, `${filtered.length} квартир`)}
      </p>
    </div>
  );
}
