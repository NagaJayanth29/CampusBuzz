"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateUserRoleAction } from "@/actions/profile";
import { Pagination } from "@/components/shared/pagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePagination } from "@/hooks/use-pagination";
import { formatDate } from "@/lib/utils";
import type { Profile } from "@/types";

const PAGE_SIZE = 10;

export function UsersTable({ users }: { users: Profile[] }) {
  const router = useRouter();
  const { page, totalPages, totalItems, pageItems, pageSize, setPage } =
    usePagination(users, PAGE_SIZE);

  const toggleRole = async (user: Profile) => {
    const next = user.role === "admin" ? "student" : "admin";
    if (
      !confirm(
        `Change ${user.full_name} to ${next}? They will gain or lose admin access.`
      )
    ) {
      return;
    }
    const result = await updateUserRoleAction(user.id, next);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(`Role updated to ${next}`);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Department</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((user) => {
              const initials = user.full_name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              return (
                <tr
                  key={user.id}
                  className="border-b border-border last:border-0"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.avatar_url ?? undefined} />
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{user.full_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {user.department || "—"}
                    {user.year ? ` · ${user.year}` : ""}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(user.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={user.role === "admin" ? "default" : "secondary"}
                    >
                      {user.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleRole(user)}
                    >
                      Make {user.role === "admin" ? "student" : "admin"}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {users.length === 0 && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No users found.
          </div>
        )}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}
