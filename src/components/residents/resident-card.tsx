"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateResidentNotes } from "@/lib/actions/residents";
import ResidentForm from "@/components/residents/resident-form";
import InteractionTimeline from "@/components/interactions/interaction-timeline";
import InteractionForm from "@/components/interactions/interaction-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Phone, Mail, MessageSquare, Building2, Car, Package,
  ParkingCircle, Key, RadioTower, ChevronLeft, Pencil, Check, X
} from "lucide-react";
import type { Interaction } from "@/lib/queries/interactions";
import type { Database } from "@/lib/types/database";

type Resident = Database["public"]["Tables"]["residents"]["Row"] & {
  apartments?: {
    id: string; number: string; area_m2: number; floor: number | null;
    entrance: string | null; rooms: number | null; ownership_share_pct: number;
  } | null;
  vehicles?: Database["public"]["Tables"]["vehicles"]["Row"][];
  linked_items?: Database["public"]["Tables"]["linked_items"]["Row"][];
};
type Apartment = Pick<Database["public"]["Tables"]["apartments"]["Row"], "id" | "number">;

const LINKED_ICONS = {
  storage_room: Package,
  parking_spot: ParkingCircle,
  electronic_key: Key,
  gate_remote: RadioTower,
};

const LINKED_LABELS: Record<string, { et: string; ru: string }> = {
  storage_room: { et: "Panipaik", ru: "Кладовая" },
  parking_spot: { et: "Parkimiskoht", ru: "Парковка" },
  electronic_key: { et: "E-võti", ru: "Э-ключ" },
  gate_remote: { et: "Pult", ru: "Пульт" },
};

interface ResidentCardProps {
  resident: Resident;
  interactions: Interaction[];
  apartments: Apartment[];
  locale: string;
}

export default function ResidentCard({ resident, interactions, apartments, locale }: ResidentCardProps) {
  const router = useRouter();
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState(resident.private_notes ?? "");
  const [isPending, startTransition] = useTransition();

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const saveNotes = () => {
    startTransition(async () => {
      await updateResidentNotes(resident.id, notes);
      setEditingNotes(false);
      router.refresh();
    });
  };

  const apt = resident.apartments;
  const vehicles = resident.vehicles ?? [];
  const linkedItems = resident.linked_items ?? [];

  return (
    <div className="space-y-4">
      {/* Back + Header */}
      <div className="flex items-start gap-4">
        <Link href={`/${locale}/residents`} className="mt-1">
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground h-8">
            <ChevronLeft className="h-4 w-4" />
            {t("Tagasi", "Назад")}
          </Button>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight">{resident.name}</h1>
            {apt && (
              <span className="text-muted-foreground text-sm">
                {t(`Korter ${apt.number}`, `Кв. ${apt.number}`)}
                {apt.area_m2 && ` · ${apt.area_m2}m²`}
                {apt.floor && ` · ${apt.floor}. ${t("korrus", "этаж")}`}
              </span>
            )}
            {resident.payment_status === "debtor" && (
              <Badge variant="destructive">
                {resident.months_behind > 0
                  ? `${resident.months_behind} ${t("kuud võlgu", "мес. долга")}`
                  : t("Võlglane", "Должник")}
              </Badge>
            )}
            <Badge variant={resident.is_owner ? "secondary" : "outline"}>
              {resident.is_owner ? t("Omanik", "Собственник") : t("Üürnik", "Арендатор")}
            </Badge>
          </div>
        </div>

        <ResidentForm
          locale={locale}
          apartments={apartments}
          resident={resident}
          trigger={
            <Button variant="outline" size="sm" className="gap-2 shrink-0">
              <Pencil className="h-3.5 w-3.5" />
              {t("Muuda", "Редактировать")}
            </Button>
          }
        />
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left column */}
        <div className="space-y-4">
          {/* Contact info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">{t("Kontaktandmed", "Контакты")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {resident.phone ? (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <a href={`tel:${resident.phone}`} className="hover:underline">{resident.phone}</a>
                  {resident.preferred_contact === "phone" && (
                    <span className="text-xs text-muted-foreground">{t("(eelistatud)", "(предпочт.)")}</span>
                  )}
                </div>
              ) : null}
              {resident.email ? (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <a href={`mailto:${resident.email}`} className="hover:underline truncate">{resident.email}</a>
                  {resident.preferred_contact === "email" && (
                    <span className="text-xs text-muted-foreground">{t("(eelistatud)", "(предпочт.)")}</span>
                  )}
                </div>
              ) : null}
              {!resident.phone && !resident.email && (
                <p className="text-sm text-muted-foreground">{t("Kontaktandmed puuduvad", "Контактов нет")}</p>
              )}

              <div className="flex gap-2 pt-2">
                {resident.phone && (
                  <a href={`tel:${resident.phone}`}>
                    <Button variant="outline" size="sm" className="gap-1.5 h-7">
                      <Phone className="h-3.5 w-3.5" />
                      {t("Helista", "Позвонить")}
                    </Button>
                  </a>
                )}
                {resident.email && (
                  <a href={`mailto:${resident.email}`}>
                    <Button variant="outline" size="sm" className="gap-1.5 h-7">
                      <Mail className="h-3.5 w-3.5" />
                      {t("Kirjuta", "Написать")}
                    </Button>
                  </a>
                )}
                {resident.phone && (
                  <a href={`sms:${resident.phone}`}>
                    <Button variant="outline" size="sm" className="gap-1.5 h-7">
                      <MessageSquare className="h-3.5 w-3.5" />
                      SMS
                    </Button>
                  </a>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Vehicles */}
          {vehicles.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Car className="h-4 w-4" />
                  {t("Sõidukid", "Транспорт")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {vehicles.map((v) => (
                    <div key={v.id} className="flex items-center gap-2 text-sm">
                      <span className="font-mono font-medium bg-muted px-1.5 py-0.5 rounded text-xs">
                        {v.plate_number}
                      </span>
                      <span className="text-muted-foreground">{[v.make, v.color].filter(Boolean).join(", ")}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Linked items */}
          {linkedItems.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  {t("Seotud", "Связанное")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {linkedItems.map((item) => {
                    const Icon = LINKED_ICONS[item.type] ?? Package;
                    return (
                      <div key={item.id} className="flex items-center gap-2 text-sm">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="text-muted-foreground">
                          {LINKED_LABELS[item.type]?.[locale === "ru" ? "ru" : "et"] ?? item.type}
                        </span>
                        <span className="font-medium">{item.identifier}</span>
                        {item.notes && <span className="text-muted-foreground text-xs">({item.notes})</span>}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Private notes */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">{t("Eramärkmed", "Личные заметки")}</CardTitle>
                {!editingNotes ? (
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setEditingNotes(true)}>
                    <Pencil className="h-3 w-3" />
                  </Button>
                ) : (
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-emerald-600" onClick={saveNotes} disabled={isPending}>
                      <Check className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground" onClick={() => { setNotes(resident.private_notes ?? ""); setEditingNotes(false); }}>
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {editingNotes ? (
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  placeholder={t("Märkmed ainult juhatusele...", "Заметки только для правления...")}
                  className="text-sm"
                  autoFocus
                />
              ) : (
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {notes || t("Märkmed puuduvad", "Заметок нет")}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column — interaction timeline */}
        <div>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">
                  {t("Suhtlusajalugu", "История взаимодействий")}
                  {interactions.length > 0 && (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">({interactions.length})</span>
                  )}
                </CardTitle>
                <InteractionForm residentId={resident.id} locale={locale} />
              </div>
            </CardHeader>
            <CardContent>
              <InteractionTimeline interactions={interactions} locale={locale} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
