"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface LoginFormProps {
  locale: string;
}

export default function LoginForm({ locale }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/${locale}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSent(true);
      setLoading(false);
    }
  };

  const labels =
    locale === "ru"
      ? {
          title: "Majajuht",
          description: "Введите email — мы отправим вам ссылку для входа.",
          emailLabel: "Электронная почта",
          emailPlaceholder: "esimees@email.ee",
          button: "Отправить ссылку для входа",
          loading: "Отправка...",
          sentTitle: "Проверьте почту!",
          sentDescription:
            "Мы отправили вам ссылку для входа. Проверьте свой почтовый ящик.",
          backToLogin: "Вернуться",
        }
      : {
          title: "Majajuht",
          description: "Sisesta e-post — saadame sulle sisselogimislingi.",
          emailLabel: "E-posti aadress",
          emailPlaceholder: "esimees@email.ee",
          button: "Saada sisselogimislink",
          loading: "Saadan...",
          sentTitle: "Kontrolli oma e-posti!",
          sentDescription:
            "Saatsime sulle sisselogimislingi. Kontrolli oma postkasti.",
          backToLogin: "Tagasi",
        };

  if (sent) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl mb-2">✉️</div>
          <CardTitle>{labels.sentTitle}</CardTitle>
          <CardDescription>{labels.sentDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setSent(false)}
          >
            {labels.backToLogin}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">{labels.title}</CardTitle>
        <CardDescription>{labels.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{labels.emailLabel}</Label>
            <Input
              id="email"
              type="email"
              placeholder={labels.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? labels.loading : labels.button}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
