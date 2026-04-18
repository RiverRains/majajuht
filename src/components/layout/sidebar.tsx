"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Users,
  Building2,
  Car,
  Settings,
  LayoutDashboard,
  Key,
  ParkingCircle,
  Package,
  RadioTower,
} from "lucide-react";

interface SidebarProps {
  locale: string;
  activeOrgId: string;
}

export default function Sidebar({ locale }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { href: `/${locale}/`, label: locale === "ru" ? "Обзор" : "Ülevaade", icon: LayoutDashboard, exact: true },
    { href: `/${locale}/residents`, label: locale === "ru" ? "Жильцы" : "Elanikud", icon: Users },
    { href: `/${locale}/apartments`, label: locale === "ru" ? "Квартиры" : "Korterid", icon: Building2 },
    { href: `/${locale}/vehicles`, label: locale === "ru" ? "Транспорт" : "Sõidukid", icon: Car },
  ];

  const linkedItems = [
    { href: `/${locale}/linked/storage_room`, label: locale === "ru" ? "Кладовые" : "Panipaigad", icon: Package },
    { href: `/${locale}/linked/parking_spot`, label: locale === "ru" ? "Парковки" : "Parkimiskohad", icon: ParkingCircle },
    { href: `/${locale}/linked/electronic_key`, label: locale === "ru" ? "Э. ключи" : "E-võtmed", icon: Key },
    { href: `/${locale}/linked/gate_remote`, label: locale === "ru" ? "Пульты" : "Puldid", icon: RadioTower },
  ];

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href || pathname === href.replace(/\/$/, "");
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-56 shrink-0 border-r bg-card flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-4 border-b">
        <span className="font-bold text-lg tracking-tight">Majajuht</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive(item.href, item.exact)
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        ))}

        <div className="pt-3 pb-1">
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {locale === "ru" ? "Связанные" : "Seotud"}
          </p>
        </div>

        {linkedItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive(item.href)
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t px-2 py-2">
        <Link
          href={`/${locale}/settings`}
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            isActive(`/${locale}/settings`)
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {locale === "ru" ? "Настройки" : "Seaded"}
        </Link>
      </div>
    </aside>
  );
}
