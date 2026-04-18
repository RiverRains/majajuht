"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { switchOrg } from "@/lib/actions/orgs";
import type { Organization } from "@/lib/types/database";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown, LogOut, Building2 } from "lucide-react";
import GlobalSearch from "@/components/search/global-search";

interface HeaderProps {
  orgs: Organization[];
  activeOrg: Organization;
  locale: string;
}

export default function Header({ orgs, activeOrg, locale }: HeaderProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const handleSwitchOrg = (orgId: string) => {
    startTransition(async () => {
      await switchOrg(orgId);
      router.refresh();
    });
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push(`/${locale}/login`);
  };

  return (
    <header className="flex items-center gap-3 px-6 py-3 border-b bg-card shrink-0">
      {/* KÜ selector */}
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 max-w-[220px] h-9 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium shadow-xs hover:bg-accent hover:text-accent-foreground transition-colors">
          <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{activeOrg.name}</span>
          <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground ml-auto" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          {orgs.map((org) => (
            <DropdownMenuItem
              key={org.id}
              onClick={() => handleSwitchOrg(org.id)}
              className={org.id === activeOrg.id ? "font-semibold" : ""}
            >
              <Building2 className="h-4 w-4 mr-2 text-muted-foreground" />
              {org.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => router.push(`/${locale}/onboarding`)}
            className="text-muted-foreground"
          >
            + {locale === "ru" ? "Добавить КТ" : "Lisa KÜ"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Global search */}
      <div className="flex-1 max-w-xl">
        <GlobalSearch locale={locale} activeOrgId={activeOrg.id} />
      </div>

      <div className="ml-auto">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="text-muted-foreground gap-2"
        >
          <LogOut className="h-4 w-4" />
          {locale === "ru" ? "Выйти" : "Logi välja"}
        </Button>
      </div>
    </header>
  );
}
