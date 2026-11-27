"use client";

import { MoreHorizontal, ShieldCheck, UserMinus, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { useSession } from "@/components/auth/session-provider";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { SearchInput } from "@/components/shared/search-input";
import { RoleBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDeactivateUser, useUsers } from "@/hooks/queries/use-account";
import { useBranches } from "@/hooks/queries/use-catalog";
import { useUrlState } from "@/hooks/use-url-state";
import { ROLE_LABEL } from "@/lib/auth/constants";
import { formatDate, initials } from "@/lib/format";
import type { Role, User } from "@/types/api";
import { RoleDialog } from "./role-dialog";

const KEYS = ["search", "role", "branchId", "sortOrder", "limit"] as const;
const ROLES: Role[] = ["SUPER_ADMIN", "BRANCH_MANAGER", "FIELD_SR"];

export function UsersView() {
  const session = useSession();
  const { values, page, set, reset, isPending } = useUrlState(KEYS);
  const limit = Number(values.limit ?? 10) || 10;
  const role = ROLES.includes(values.role as Role) ? values.role : undefined;
  const query = useUsers({ page, limit, search: values.search, role, branchId: values.branchId, sortOrder: values.sortOrder === "asc" ? "asc" : "desc" });
  const branches = useBranches();
  const deactivate = useDeactivateUser();
  const [editing, setEditing] = useState<User | null>(null);
  const [removing, setRemoving] = useState<User | null>(null);
  const onSearch = useCallback((v: string) => set({ search: v }), [set]);

  const columns: Column<User>[] = [
    {
      key: "user",
      header: "Person",
      cell: (u) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-9">
            {u.imageUrl && <AvatarImage src={u.imageUrl} alt="" />}
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">{initials(u.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">{u.name}{u.id === session.userId && <span className="ml-1.5 text-xs font-normal text-muted-foreground">(you)</span>}</p>
            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
          </div>
        </div>
      ),
    },
    { key: "role", header: "Role", cell: (u) => <RoleBadge role={u.role} /> },
    { key: "branch", header: "Branch", hideBelow: "md", cell: (u) => <span className="text-muted-foreground">{u.branch ? `${u.branch.name} (${u.branch.code})` : "Head office"}</span> },
    { key: "phone", header: "Phone", hideBelow: "lg", cell: (u) => <span className="text-muted-foreground">{u.phone || "—"}</span> },
    { key: "joined", header: "Joined", hideBelow: "xl", cell: (u) => <span className="text-muted-foreground">{formatDate(u.createdAt)}</span> },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (u) =>
        u.id === session.userId ? null : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button size="icon-xs" variant="ghost" aria-label={`Manage ${u.name}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setEditing(u)}><ShieldCheck /> Change role or branch</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setRemoving(u)}><UserMinus /> Deactivate</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(u) => u.id}
        isLoading={query.isLoading}
        isFetching={query.isFetching || isPending}
        error={query.error}
        onRetry={() => query.refetch()}
        meta={query.data?.meta}
        onPageChange={(p) => set({ page: p })}
        onLimitChange={(l) => set({ limit: l })}
        noun="people"
        toolbar={
          <>
            <SearchInput value={values.search} onChange={onSearch} placeholder="Name or email" pending={isPending} />
            <Select value={role ?? "all"} onValueChange={(v) => set({ role: v === "all" ? null : v })}>
              <SelectTrigger className="h-9 w-full sm:w-44" aria-label="Role"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={values.branchId ?? "all"} onValueChange={(v) => set({ branchId: v === "all" ? null : v })}>
              <SelectTrigger className="h-9 w-full sm:w-52" aria-label="Branch"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All branches</SelectItem>
                {branches.data?.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button asChild className="h-9 sm:ml-auto"><Link href="/staff/register"><UserPlus /> Register staff</Link></Button>
          </>
        }
        empty={{
          icon: Users,
          title: "No one matches",
          description: "Try another name, or clear the role and branch filters.",
          action: <Button variant="outline" onClick={reset}>Clear filters</Button>,
        }}
      />
      <RoleDialog user={editing} onOpenChange={(o) => !o && setEditing(null)} />
      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Deactivate ${removing?.name}?`}
        description="They are signed out everywhere immediately and can no longer sign in. Their orders and audit history are kept. The last super admin cannot be deactivated."
        confirmLabel="Deactivate"
        destructive
        pending={deactivate.isPending}
        onConfirm={() => removing && deactivate.mutate(removing.id, { onSettled: () => setRemoving(null) })}
      />
    </>
  );
}
