"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { deleteVehicle } from "@/lib/actions/vehicles";
import VehicleForm from "@/components/vehicles/vehicle-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import type { VehicleWithResident } from "@/lib/queries/vehicles";
import type { Database } from "@/lib/types/database";

type Resident = Pick<Database["public"]["Tables"]["residents"]["Row"], "id" | "name">;

interface VehiclesClientProps {
  vehicles: VehicleWithResident[];
  residents: Resident[];
  locale: string;
}

export default function VehiclesClient({ vehicles, residents, locale }: VehiclesClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const filtered = query.trim()
    ? vehicles.filter((v) =>
        v.plate_number.toLowerCase().includes(query.toLowerCase()) ||
        v.make?.toLowerCase().includes(query.toLowerCase()) ||
        (v.residents as { name: string } | null)?.name.toLowerCase().includes(query.toLowerCase())
      )
    : vehicles;

  const handleDelete = (id: string) => {
    if (!confirm(t("Kustutada sõiduk?", "Удалить транспорт?"))) return;
    setDeletingId(id);
    startTransition(async () => {
      await deleteVehicle(id);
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
            placeholder={t("Otsi numbrimärgi järgi...", "Поиск по номеру...")}
            className="pl-9"
          />
        </div>
        <VehicleForm
          locale={locale}
          residents={residents}
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t("Lisa sõiduk", "Добавить")}
            </Button>
          }
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          {query ? t("Tulemusi ei leitud", "Результатов не найдено") : t("Sõidukeid pole", "Транспорта нет")}
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Numbrimärk", "Гос. номер")}</TableHead>
                <TableHead>{t("Mark", "Марка")}</TableHead>
                <TableHead>{t("Värvus", "Цвет")}</TableHead>
                <TableHead>{t("Elanik", "Житель")}</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((v) => {
                const owner = v.residents as { id: string; name: string } | null;
                return (
                  <TableRow key={v.id} className="group">
                    <TableCell>
                      <span className="font-mono font-medium bg-muted px-2 py-0.5 rounded text-sm">
                        {v.plate_number}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{v.make || "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{v.color || "—"}</TableCell>
                    <TableCell>
                      {owner ? (
                        <Link href={`/${locale}/residents/${owner.id}`} className="text-sm hover:underline">
                          {owner.name}
                        </Link>
                      ) : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <VehicleForm
                          locale={locale}
                          residents={residents}
                          vehicle={v}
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
                          onClick={() => handleDelete(v.id)}
                          disabled={deletingId === v.id || isPending}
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
