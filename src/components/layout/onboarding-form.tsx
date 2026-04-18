"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createOrg } from "@/lib/actions/orgs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2 } from "lucide-react";

interface OnboardingFormProps {
  locale: string;
}

export default function OnboardingForm({ locale }: OnboardingFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        await createOrg(formData);
        router.push(`/${locale}/residents`);
        router.refresh();
      } catch {
        setError(t("Viga KÜ loomisel. Proovige uuesti.", "Ошибка при создании КТ. Попробуйте снова."));
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Building2 className="h-4 w-4" />
          {t("Uus korteriühistu", "Новый КТ")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{t("KÜ nimi *", "Название КТ *")}</Label>
            <Input
              id="name"
              name="name"
              required
              minLength={2}
              placeholder={t("Tamme 5 KÜ", "Тамме 5 КТ")}
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">{t("Aadress", "Адрес")}</Label>
            <Input id="address" name="address" placeholder={t("Tamme tn 5", "ул. Тамме, 5")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="city">{t("Linn", "Город")}</Label>
              <Input id="city" name="city" placeholder={t("Tallinn", "Таллин")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg_code">{t("Reg. number", "Рег. номер")}</Label>
              <Input id="reg_code" name="reg_code" placeholder="80123456" />
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending
              ? t("Loob...", "Создание...")
              : t("Loo KÜ", "Создать КТ")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
