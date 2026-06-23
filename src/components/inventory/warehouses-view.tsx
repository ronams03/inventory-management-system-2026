"use client";

import * as React from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Plus,
  Search,
  RefreshCw,
  MoreHorizontal,
  Pencil,
  Trash2,
  Loader2,
  Warehouse as WarehouseIcon,
  MapPin,
  AlertTriangle,
  X,
  Package,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Warehouse } from "@/lib/types";

interface FormState {
  name: string;
  location: string;
  capacity: string;
}

const emptyForm: FormState = {
  name: "",
  location: "",
  capacity: "1000",
};

export default function WarehousesView() {
  const [warehouses, setWarehouses] = React.useState<Warehouse[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Warehouse | null>(null);
  const [form, setForm] = React.useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<Warehouse | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchWarehouses = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/warehouses", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch warehouses");
      const data = (await res.json()) as Warehouse[];
      setWarehouses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load warehouses");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  const filtered = React.useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return warehouses;
    return warehouses.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        (w.location ?? "").toLowerCase().includes(q)
    );
  }, [warehouses, debouncedSearch]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(w: Warehouse) {
    setEditing(w);
    setForm({
      name: w.name,
      location: w.location ?? "",
      capacity: String(w.capacity ?? 0),
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        location: form.location.trim() || null,
        capacity: Number(form.capacity) || 0,
      };
      const url = editing
        ? `/api/warehouses/${editing.id}`
        : "/api/warehouses";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to save warehouse");
      }
      toast.success(editing ? "Warehouse updated" : "Warehouse created");
      setModalOpen(false);
      fetchWarehouses();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/warehouses/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to delete warehouse");
      }
      toast.success("Warehouse deleted");
      setDeleteTarget(null);
      fetchWarehouses();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Delete failed";
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  }

  function utilPct(stored: number, capacity: number) {
    if (!capacity || capacity <= 0) return 0;
    return Math.min(100, Math.round((stored / capacity) * 100));
  }

  function utilColor(pct: number) {
    if (pct >= 85) return "bg-red-500";
    if (pct >= 60) return "bg-amber-500";
    return "bg-emerald-500";
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Warehouses</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your storage locations and track utilization.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="size-4" />
          Add Warehouse
        </Button>
      </div>

      {/* Toolbar */}
      <Card className="border-0 shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search by name or location…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <Button variant="outline" size="icon" onClick={fetchWarehouses} title="Refresh">
            <RefreshCw className="size-4" />
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm p-0 overflow-hidden">
        <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
          <Table>
            <TableHeader className="sticky top-0 bg-card z-10">
              <TableRow>
                <TableHead className="min-w-[200px] pl-4">Warehouse</TableHead>
                <TableHead className="min-w-[200px]">Location</TableHead>
                <TableHead className="text-right">Capacity</TableHead>
                <TableHead className="text-right">Products Stored</TableHead>
                <TableHead className="min-w-[180px]">Utilization</TableHead>
                <TableHead className="min-w-[120px]">Since</TableHead>
                <TableHead className="w-[60px] pr-4" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-9 rounded-md" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-2 w-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-16">
                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                      <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                        <WarehouseIcon className="size-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">No warehouses found</p>
                        <p className="text-sm text-muted-foreground">
                          Add your first warehouse location.
                        </p>
                      </div>
                      <Button onClick={openCreate} className="gap-2 mt-1">
                        <Plus className="size-4" />
                        Add Warehouse
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((w) => {
                  const stored = w._count?.products ?? 0;
                  const pct = utilPct(stored, w.capacity);
                  return (
                    <TableRow key={w.id}>
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-3">
                          <div className="size-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <WarehouseIcon className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium truncate max-w-[220px]">
                              {w.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              ID: {w.id.slice(-6)}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {w.location ? (
                          <div className="flex items-start gap-2 text-sm">
                            <MapPin className="size-3.5 text-muted-foreground mt-0.5 shrink-0" />
                            <span className="text-muted-foreground line-clamp-1 max-w-[240px]">
                              {w.location}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="font-medium tabular-nums">
                          {w.capacity.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          units
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Package className="size-3.5 text-muted-foreground" />
                          <span className="font-medium tabular-nums">
                            {stored}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          product{stored === 1 ? "" : "s"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-[140px]">
                          <div className="relative h-2 flex-1 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`absolute inset-y-0 left-0 rounded-full ${utilColor(
                                pct
                              )}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground tabular-nums w-9 text-right">
                            {pct}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(w.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="pr-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                            >
                              <MoreHorizontal className="size-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                        </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEdit(w)}>
                              <Pencil className="size-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleteTarget(w)}
                            >
                              <Trash2 className="size-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {!loading && filtered.length > 0 && (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <WarehouseIcon className="size-3.5" />
          Showing {filtered.length} warehouse{filtered.length === 1 ? "" : "s"}
        </div>
      )}

      {/* Create/Edit modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit warehouse" : "New warehouse"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Update warehouse details."
                : "Add a new storage location."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="w-name">Name</Label>
              <Input
                id="w-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Central Distribution"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="w-loc">Location</Label>
              <Input
                id="w-loc"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                placeholder="City, country"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="w-cap">Capacity (units)</Label>
              <Input
                id="w-cap"
                type="number"
                min="0"
                value={form.capacity}
                onChange={(e) =>
                  setForm({ ...form, capacity: e.target.value })
                }
              />
              <p className="text-xs text-muted-foreground">
                Total storage capacity in product units.
              </p>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="gap-2">
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Plus className="size-4" />
                )}
                {editing ? "Save changes" : "Create warehouse"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-destructive" />
              Delete warehouse
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.name}
              </span>
              ?{" "}
              {(deleteTarget?._count?.products ?? 0) > 0 && (
                <>
                  It currently stores{" "}
                  <span className="font-medium">
                    {deleteTarget?._count?.products}
                  </span>{" "}
                  product
                  {(deleteTarget?._count?.products ?? 0) === 1 ? "" : "s"}.{" "}
                  Products will be unassigned but not deleted.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90 gap-2"
            >
              {deleting && <Loader2 className="size-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
