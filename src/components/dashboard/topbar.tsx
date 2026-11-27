"use client";

import { Menu } from "lucide-react";
import { useSession } from "@/components/auth/session-provider";
import { LogoMark } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ROLE_LABEL } from "@/lib/auth/constants";
import { useUiStore } from "@/stores/ui-store";
import { SidebarNav } from "./sidebar";
import { UserMenu } from "./user-menu";

export function Topbar() {
  const { role } = useSession();
  const open = useUiStore((s) => s.mobileNavOpen);
  const setOpen = useUiStore((s) => s.setMobileNav);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" onClick={() => setOpen(true)}>
        <Menu />
      </Button>
      <div className="flex items-center gap-2 lg:hidden">
        <LogoMark className="size-7" />
        <span className="font-heading font-extrabold">DMS</span>
      </div>
      <p className="hidden text-sm text-muted-foreground lg:block">
        Signed in as <span className="font-medium text-foreground">{ROLE_LABEL[role]}</span>
      </p>
      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <UserMenu />
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[290px] bg-sidebar p-0">
          <SheetHeader className="h-16 flex-row items-center gap-2.5 border-b px-4">
            <LogoMark />
            <div>
              <SheetTitle className="font-heading font-extrabold">DMS</SheetTitle>
              <SheetDescription className="text-xs">{ROLE_LABEL[role]} workspace</SheetDescription>
            </div>
          </SheetHeader>
          <div className="overflow-y-auto px-3 py-5">
            <SidebarNav onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
