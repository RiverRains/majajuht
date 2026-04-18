import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import OnboardingForm from "@/components/layout/onboarding-form";

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">
            {locale === "ru" ? "Добро пожаловать в Majajuht" : "Tere tulemast Majajuhti"}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {locale === "ru"
              ? "Создайте свой первый КТ, чтобы начать работу"
              : "Looge oma esimene KÜ, et alustada"}
          </p>
        </div>
        <OnboardingForm locale={locale} />
      </div>
    </div>
  );
}
