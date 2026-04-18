"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Users, Building2, Car, Package } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchAll } from "@/lib/queries/search";

interface SearchResult {
  type: "resident" | "apartment" | "vehicle" | "linked_item";
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

interface GlobalSearchProps {
  locale: string;
  activeOrgId: string;
}

const TYPE_ICONS = {
  resident: Users,
  apartment: Building2,
  vehicle: Car,
  linked_item: Package,
};

const TYPE_LABELS: Record<string, Record<string, string>> = {
  resident: { et: "Elanik", ru: "Житель" },
  apartment: { et: "Korter", ru: "Квартира" },
  vehicle: { et: "Sõiduk", ru: "Транспорт" },
  linked_item: { et: "Seotud", ru: "Связанное" },
};

export default function GlobalSearch({ locale, activeOrgId }: GlobalSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.trim().length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const data = await searchAll(query.trim(), activeOrgId);
        setResults(data);
        setOpen(true);
      });
    }, 250);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, activeOrgId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (href: string) => {
    setQuery("");
    setResults([]);
    setOpen(false);
    router.push(`/${locale}${href}`);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={locale === "ru" ? "Поиск жильцов, квартир, автомобилей..." : "Otsi elanikke, kortereid, sõidukeid..."}
          className="pl-9 h-9 text-sm"
          onFocus={() => results.length > 0 && setOpen(true)}
        />
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-popover border rounded-md shadow-md max-h-80 overflow-y-auto">
          {results.map((result) => {
            const Icon = TYPE_ICONS[result.type];
            return (
              <button
                key={`${result.type}-${result.id}`}
                className="w-full flex items-start gap-3 px-3 py-2.5 text-left hover:bg-muted transition-colors"
                onClick={() => handleSelect(result.href)}
              >
                <Icon className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{result.title}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {TYPE_LABELS[result.type]?.[locale] ?? result.type} · {result.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {open && query.length >= 2 && results.length === 0 && !isPending && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-popover border rounded-md shadow-md px-3 py-4 text-center text-sm text-muted-foreground">
          {locale === "ru" ? "Ничего не найдено" : "Tulemusi ei leitud"}
        </div>
      )}
    </div>
  );
}
