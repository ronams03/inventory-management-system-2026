"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Search,
  RefreshCw,
  MoreHorizontal,
  Loader2,
  Package,
  Boxes,
  AlertTriangle,
  TrendingDown,
  X,
  Minus,
  Plus,
  SlidersHorizontal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Product, ProductStatus } from "@/lib/types";

function statusBadgeClass(status: ProductStatus) {
  switch (status) {
    case "ACTIVE":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-0";
    case "LOW_STOCK":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-0";
    case "OUT_OF_STOCK":
      return "bg-red-500/15 text-red-600 dark:text-red-400 border-0";
    default:
      return "bg-muted text-muted-foreground border-0";
  }
}

function stockHealthPct(p: Product) {
  const target = Math.max(1, p.reorderLevel) * 2;
  return Math.min(100, Math.round((p.quantity / target) * 100));
}

function healthColor(p: Product) {
  if (p.quantity <= 0) return "bg-red-500";
  if (p.quantity <= p.reorderLevel) return "bg-red-500";
  if (p.quantity <= p.reorderLevel * 1.5) return "bg-amber-500";
  return "bg-emerald-500";
}

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "LOW_STOCK", label: "Low Stock" },
  { value: "OUT_OF_STOCK", label: "Out of Stock" },
  { value: "INACTIVE", label: "Inactive" },
];

export default function InventoryView() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [lowOnly, setLowOnly] = React.useState(false);
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  const [adjustTarget, setAdjustTarget] = React.useState<Product | null>(null);
  const [adjustQty, setAdjustQty] = React.useState("0");
  const [adjusting, setAdjusting] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchProducts = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      const res = await fetch(`/api/products?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch");
      const data = (await res.json()) as Product[];
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Filter low/out only client-side (API doesn't support combined)
  const visibleProducts = React.useMemo(() => {
    if (!lowOnly) return products;
    return products.filter(
      (p) => p.status === "LOW_STOCK" || p.status === "OUT_OF_STOCK"
    );
  }, [products, lowOnly]);

  // Summary stats
  const stats = React.useMemo(() => {
    const totalUnits = products.reduce((sum, p) => sum + (p.quantity || 0), 0);
    const totalSkus = products.length;
    const lowOrOut = products.filter(
      (p) => p.status === "LOW_STOCK" || p.status === "OUT_OF_STOCK"
    ).length;
    return { totalUnits, totalSkus, lowOrOut };
  }, [products]);

  function openAdjust(p: Product) {
    setAdjustTarget(p);
    setAdjustQty(String(p.quantity ?? 0));
  }

  function stepAdjust(delta: number) {
    const v = Number(adjustQty) || 0;
    setAdjustQty(String(Math.max(0, v + delta)));
  }

  async function submitAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!adjustTarget) return;
    const newQty = Number(adjustQty);
    if (Number.isNaN(newQty) || newQty < 0) {
      toast.error("Quantity must be a non-negative number");
      return;
    }
    setAdjusting(true);
    try {
      const res = await fetch(`/api/products/${adjustTarget.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQty }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to update stock");
      }
      toast.success("Stock updated", {
        description: `${adjustTarget.name}: ${adjustTarget.quantity} → ${newQty} ${adjustTarget.unit}`,
      });
      setAdjustTarget(null);
      fetchProducts();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Update failed";
      toast.error(msg);
    } finally {
      setAdjusting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor stock levels across your warehouses and adjust quantities.
          </p>
        </div>
        <Button variant="outline" onClick={fetchProducts} className="gap-2">
          <RefreshCw className="size-4" />
          Refresh
        </Button>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm p-5 card-glow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Total Units
              </p>
              <p className="text-2xl font-semibold mt-1 tabular-nums">
                {stats.totalUnits.toLocaleString()}
              </p>
            </div>
            <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Boxes className="size-5" />
            </div>
          </div>
        </Card>
        <Card className="border-0 shadow-sm p-5 card-glow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Total SKUs
              </p>
              <p className="text-2xl font-semibold mt-1 tabular-nums">
                {stats.totalSkus.toLocaleString()}
              </p>
            </div>
            <div className="size-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Package className="size-5" />
            </div>
          </div>
        </Card>
        <Card className="border-0 shadow-sm p-5 card-glow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Low / Out of Stock
              </p>
              <p className="text-2xl font-semibold mt-1 tabular-nums">
                {stats.lowOrOut.toLocaleString()}
              </p>
            </div>
            <div className="size-10 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <AlertTriangle className="size-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Toolbar */}
      <Card className="border-0 shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search by name or SKU…"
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 h-9 px-3 rounded-md border bg-background">
            <TrendingDown className="size-4 text-amber-500" />
            <Label htmlFor="low-only" className="text-sm cursor-pointer">
              Low stock only
            </Label>
            <Switch
              id="low-only"
              checked={lowOnly}
              onCheckedChange={setLowOnly}
            />
          </div>
          <Button variant="outline" size="icon" onClick={fetchProducts} title="Refresh">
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
                <TableHead className="min-w-[200px] pl-4">Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead className="text-right">In Stock</TableHead>
                <TableHead className="text-right">Reorder Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="min-w-[160px]">Stock Health</TableHead>
                <TableHead className="w-[80px] pr-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-9 rounded-md" />
                        <div className="space-y-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-2 w-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : visibleProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-16">
                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                      <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                        <Package className="size-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">No inventory items</p>
                        <p className="text-sm text-muted-foreground">
                          {lowOnly
                            ? "No low or out-of-stock items found."
                            : "Try adjusting your search or filter."}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                visibleProducts.map((p) => {
                  const pct = stockHealthPct(p);
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-3">
                          <div className="size-9 rounded-md bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                            {initials(p.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium truncate max-w-[220px]">
                              {p.name}
                            </div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {p.sku}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {p.category ? (
                          <Badge variant="secondary" className="border-0 font-normal">
                            <span
                              className="size-1.5 rounded-full mr-1"
                              style={{
                                backgroundColor: p.category.color ?? "#94a3b8",
                              }}
                            />
                            {p.category.name}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {p.warehouse?.name ?? (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-medium">{p.quantity}</span>
                        <span className="text-xs text-muted-foreground ml-1">
                          {p.unit}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                        {p.reorderLevel}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusBadgeClass(p.status)}>
                          {p.status.replace("_", " ").toLowerCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-[140px]">
                          <div className="relative h-2 flex-1 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`absolute inset-y-0 left-0 rounded-full ${healthColor(
                                p
                              )}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground tabular-nums w-9 text-right">
                            {pct}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => openAdjust(p)}
                          >
                            <SlidersHorizontal className="size-3.5" />
                            Adjust
                          </Button>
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
                              <DropdownMenuItem onClick={() => openAdjust(p)}>
                                <SlidersHorizontal className="size-4" />
                                Adjust stock
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {!loading && visibleProducts.length > 0 && (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Boxes className="size-3.5" />
          Showing {visibleProducts.length} of {products.length} item
          {products.length === 1 ? "" : "s"}
        </div>
      )}

      {/* Adjust Stock Modal */}
      <Dialog
        open={!!adjustTarget}
        onOpenChange={(o) => !o && setAdjustTarget(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust stock</DialogTitle>
            <DialogDescription>
              {adjustTarget?.name}{" "}
              <span className="font-mono text-xs">
                ({adjustTarget?.sku})
              </span>
            </DialogDescription>
          </DialogHeader>
          {adjustTarget && (
            <form onSubmit={submitAdjust} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border bg-muted/40 p-3 text-center">
                  <p className="text-xs text-muted-foreground">Current</p>
                  <p className="text-lg font-semibold tabular-nums mt-0.5">
                    {adjustTarget.quantity}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {adjustTarget.unit}
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3 text-center">
                  <p className="text-xs text-muted-foreground">Reorder</p>
                  <p className="text-lg font-semibold tabular-nums mt-0.5">
                    {adjustTarget.reorderLevel}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    threshold
                  </p>
                </div>
                <div className="rounded-lg border bg-primary/5 p-3 text-center">
                  <p className="text-xs text-muted-foreground">New</p>
                  <p className="text-lg font-semibold tabular-nums mt-0.5 text-primary">
                    {Number(adjustQty) || 0}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {adjustTarget.unit}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="qty">New quantity</Label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => stepAdjust(-1)}
                    disabled={adjusting}
                  >
                    <Minus className="size-4" />
                  </Button>
                  <Input
                    id="qty"
                    type="number"
                    min="0"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(e.target.value)}
                    className="text-center font-medium tabular-nums"
                    disabled={adjusting}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => stepAdjust(1)}
                    disabled={adjusting}
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>
                <div className="flex gap-1.5 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => stepAdjust(-10)}
                    disabled={adjusting}
                  >
                    −10
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => stepAdjust(-5)}
                    disabled={adjusting}
                  >
                    −5
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => stepAdjust(5)}
                    disabled={adjusting}
                  >
                    +5
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => stepAdjust(10)}
                    disabled={adjusting}
                  >
                    +10
                  </Button>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAdjustTarget(null)}
                  disabled={adjusting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={adjusting} className="gap-2">
                  {adjusting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <SlidersHorizontal className="size-4" />
                  )}
                  Save stock
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
