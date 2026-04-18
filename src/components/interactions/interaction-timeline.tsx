"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteInteraction } from "@/lib/actions/interactions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, Phone, Mail, MessageSquare, FileText, AlertTriangle, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import type { Interaction } from "@/lib/queries/interactions";

const TYPE_CONFIG = {
  call: { icon: Phone, color: "bg-blue-50 border-blue-200", badgeClass: "bg-blue-100 text-blue-800" },
  email: { icon: Mail, color: "bg-violet-50 border-violet-200", badgeClass: "bg-violet-100 text-violet-800" },
  sms: { icon: MessageSquare, color: "bg-emerald-50 border-emerald-200", badgeClass: "bg-emerald-100 text-emerald-800" },
  note: { icon: FileText, color: "bg-yellow-50 border-yellow-200", badgeClass: "bg-yellow-100 text-yellow-800" },
  complaint: { icon: AlertTriangle, color: "bg-red-50 border-red-200", badgeClass: "bg-red-100 text-red-800" },
};

const TYPE_LABELS: Record<string, { et: string; ru: string }> = {
  call: { et: "Kõne", ru: "Звонок" },
  email: { et: "Email", ru: "Email" },
  sms: { et: "SMS", ru: "SMS" },
  note: { et: "Märkus", ru: "Заметка" },
  complaint: { et: "Kaebus", ru: "Жалоба" },
};

interface InteractionTimelineProps {
  interactions: Interaction[];
  locale: string;
}

export default function InteractionTimeline({ interactions, locale }: InteractionTimelineProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const t = (et: string, ru: string) => locale === "ru" ? ru : et;

  const types = [...new Set(interactions.map((i) => i.type))];
  const filtered = filterType ? interactions.filter((i) => i.type === filterType) : interactions;

  const handleDelete = (id: string) => {
    if (!confirm(t("Kustuta kirje?", "Удалить запись?"))) return;
    setDeletingId(id);
    startTransition(async () => {
      await deleteInteraction(id);
      setDeletingId(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-3">
      {types.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterType(null)}
            className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${!filterType ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"}`}
          >
            {t("Kõik", "Все")}
          </button>
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(filterType === type ? null : type)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${filterType === type ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"}`}
            >
              {TYPE_LABELS[type]?.[locale === "ru" ? "ru" : "et"] ?? type}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">
          {t("Suhtlusi pole veel", "Записей пока нет")}
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((interaction) => {
            const config = TYPE_CONFIG[interaction.type];
            const Icon = config.icon;
            const DirectionIcon = interaction.direction === "inbound" ? ArrowDownLeft : ArrowUpRight;

            return (
              <div
                key={interaction.id}
                className={`group relative rounded-lg border p-3 ${config.color}`}
              >
                <div className="flex items-start gap-2">
                  <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                    <Icon className="h-3.5 w-3.5" />
                    <DirectionIcon className="h-3 w-3 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${config.badgeClass}`}>
                        {TYPE_LABELS[interaction.type]?.[locale === "ru" ? "ru" : "et"] ?? interaction.type}
                      </span>
                      {interaction.subject && (
                        <span className="text-sm font-medium truncate">{interaction.subject}</span>
                      )}
                    </div>
                    {interaction.body && (
                      <p className="text-sm mt-1 text-foreground/80 whitespace-pre-wrap break-words">
                        {interaction.body}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1.5">
                      {new Date(interaction.created_at).toLocaleString(locale === "ru" ? "ru-RU" : "et-EE")}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(interaction.id)}
                    disabled={deletingId === interaction.id || isPending}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
