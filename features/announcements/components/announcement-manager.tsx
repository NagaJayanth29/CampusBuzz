"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  createAnnouncementAction,
  deleteAnnouncementAction,
  updateAnnouncementAction,
} from "@/actions/announcements";
import { Badge } from "@/components/ui/badge";
import { PriorityBadge, getPriorityStyles } from "@/components/shared/priority-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { announcementSchema, type AnnouncementInput } from "@/lib/validations";
import { cn, formatDate } from "@/lib/utils";
import type { Announcement } from "@/types";

export function AnnouncementManager({
  announcements,
}: {
  announcements: Announcement[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [pending, setPending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AnnouncementInput>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: "",
      content: "",
      priority: "normal",
      is_published: true,
    },
  });

  const priority = watch("priority");
  const isPublished = watch("is_published");

  const openCreate = () => {
    setEditing(null);
    reset({
      title: "",
      content: "",
      priority: "normal",
      is_published: true,
    });
    setOpen(true);
  };

  const openEdit = (item: Announcement) => {
    setEditing(item);
    reset({
      title: item.title,
      content: item.content,
      priority: item.priority,
      is_published: item.is_published,
    });
    setOpen(true);
  };

  const onSubmit = async (values: AnnouncementInput) => {
    setPending(true);
    const result = editing
      ? await updateAnnouncementAction(editing.id, values)
      : await createAnnouncementAction(values);
    setPending(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(editing ? "Announcement updated" : "Announcement created");
    setOpen(false);
    router.refresh();
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this announcement?")) return;
    const result = await deleteAnnouncementAction(id);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Announcement deleted");
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New announcement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit announcement" : "Create announcement"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input {...register("title")} />
                {errors.title && (
                  <p className="text-xs text-danger">{errors.title.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Content</Label>
                <Textarea rows={5} {...register("content")} />
                {errors.content && (
                  <p className="text-xs text-danger">{errors.content.message}</p>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={priority}
                    onValueChange={(v) =>
                      setValue("priority", v as AnnouncementInput["priority"])
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low — soft gray</SelectItem>
                      <SelectItem value="normal">Normal — violet</SelectItem>
                      <SelectItem value="high">High — rose alert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Published</Label>
                  <Select
                    value={isPublished ? "yes" : "no"}
                    onValueChange={(v) => setValue("is_published", v === "yes")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Published</SelectItem>
                      <SelectItem value="no">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" disabled={pending} className="w-full">
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {announcements.map((item) => {
          const style = getPriorityStyles(item.priority);
          return (
          <div
            key={item.id}
            className={cn(
              "flex flex-col gap-3 rounded-xl border border-border border-l-4 bg-card p-4 sm:flex-row sm:items-start sm:justify-between",
              style.bar
            )}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{item.title}</p>
                <Badge variant={item.is_published ? "success" : "secondary"}>
                  {item.is_published ? "Published" : "Draft"}
                </Badge>
                <PriorityBadge priority={item.priority} />
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {item.content}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {formatDate(item.created_at)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(item.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          );
        })}
        {announcements.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No announcements yet.
          </p>
        )}
      </div>
    </div>
  );
}
