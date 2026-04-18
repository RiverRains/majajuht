"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveOrgSettings, updateOrgDetails } from "@/lib/actions/settings";
import type { Database } from "@/lib/types/database";

type Org = Database["public"]["Tables"]["organizations"]["Row"];
type OrgSettings = Database["public"]["Tables"]["org_settings"]["Row"];

const LIST_TYPES = [
  { key: "storage_room", et: "Panipaigad", ru: "Кладовые" },
  { key: "parking_spot", et: "Parkimiskohad", ru: "Парковки" },
  { key: "electronic_key", et: "E-võtmed", ru: "Электронные ключи" },
  { key: "gate_remote", et: "Väravapuldid", ru: "Пульты ворот" },
];

interface SettingsClientProps {
  org: Org;
  settings: OrgSettings | null;
  locale: string;
}

export default function SettingsClient({ org, settings, locale }: SettingsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const enabledTypes: string[] = settings?.enabled_list_types ?? LIST_TYPES.map((t) => t.key);

  const [checked, setChecked] = useState<Record<string, boolean>>(
    Object.fromEntries(LIST_TYPES.map((lt) => [lt.key, enabledTypes.includes(lt.key)]))
  );

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const handleSaveListTypes = () => {
    setError(null);
    setSuccess(false);
    const enabled = Object.entries(checked).filter(([, v]) => v).map(([k]) => k);
    startTransition(async () => {
      try {
        await saveOrgSettings(org.id, enabled);
        setSuccess(true);
        router.refresh();
        setTimeout(() => setSuccess(false), 2000);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("Viga salvestamisel", "Ошибка сохранения"));
      }
    });
  };

  const handleSaveOrg = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        await updateOrgDetails(org.id, formData);
        setSuccess(true);
        router.refresh();
        setTimeout(() => setSuccess(false), 2000);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("Viga salvestamisel", "Ошибка сохранения"));
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Org details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("KÜ andmed", "Данные КТ")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveOrg} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">{t("Nimi *", "Название *")}</Label>
              <Input id="name" name="name" required defaultValue={org.name} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">{t("Aadress", "Адрес")}</Label>
              <Input id="address" name="address" defaultValue={org.address ?? ""} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="city">{t("Linn", "Город")}</Label>
                <Input id="city" name="city" defaultValue={org.city ?? ""} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg_code">{t("Reg. number", "Рег. номер")}</Label>
                <Input id="reg_code" name="reg_code" defaultValue={org.reg_code ?? ""} />
              </div>
            </div>
            <Button type="submit" disabled={isPending} size="sm">
              {t("Salvesta", "Сохранить")}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* List types */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("Aktiivsed loendid", "Активные списки")}</CardTitle>
          <CardDescription className="text-sm">
            {t("Vali, millised loendid kuvatakse külgribas", "Выберите, какие списки отображаются в меню")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {LIST_TYPES.map((lt) => (
              <label key={lt.key} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked[lt.key] ?? false}
                  onChange={(e) => setChecked((prev) => ({ ...prev, [lt.key]: e.target.checked }))}
                  className="h-4 w-4 rounded border-input"
                />
                <span className="text-sm">{locale === "ru" ? lt.ru : lt.et}</span>
              </label>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button onClick={handleSaveListTypes} disabled={isPending} size="sm">
              {t("Salvesta", "Сохранить")}
            </Button>
            {success && <span className="text-sm text-emerald-600">{t("Salvestatud!", "Сохранено!")}</span>}
          </div>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
