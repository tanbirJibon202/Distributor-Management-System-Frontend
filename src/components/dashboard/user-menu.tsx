"use client";

import { LogOut, UserCircle } from "lucide-react";
import Link from "next/link";
import { useSession } from "@/components/auth/session-provider";
import { RoleBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useLogout, useMe } from "@/hooks/queries/use-account";
import { initials } from "@/lib/format";

export function UserMenu() {
  const session = useSession();
  const { data: me, isLoading } = useMe();
  const logout = useLogout();
  const name = me?.name ?? session.email.split("@")[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2.5 px-1.5 sm:px-2" aria-label="Account menu">
          <Avatar className="size-8">
            {me?.imageUrl && <AvatarImage src={me.imageUrl} alt="" />}
            <AvatarFallback className="bg-primary/12 text-xs font-semibold text-primary">{initials(name)}</AvatarFallback>
          </Avatar>
          <span className="hidden min-w-0 flex-col items-start leading-tight md:flex">
            {isLoading ? <Skeleton className="h-3.5 w-24" /> : <span className="max-w-36 truncate text-sm font-medium">{name}</span>}
            <span className="max-w-36 truncate text-xs text-muted-foreground">{me?.branch?.name ?? (session.role === "SUPER_ADMIN" ? "Head office" : "")}</span>
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-1.5 py-2">
          <span className="truncate font-medium">{name}</span>
          <span className="truncate text-xs font-normal text-muted-foreground">{session.email}</span>
          <RoleBadge role={session.role} className="mt-0.5" />
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile"><UserCircle /> Profile & settings</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={logout.isPending} onSelect={() => logout.mutate()}>
          <LogOut /> {logout.isPending ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
