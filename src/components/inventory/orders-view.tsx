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
  ShoppingCart,
  ArrowRightLeft,
  TrendingUp,
  Receipt,
  AlertTriangle,
  X,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  Order,
  Product,
  Supplier,
  OrderType,
  OrderStatus,
} from "@/lib/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const TYPE_OPTIONS: { value: OrderType; label: string }[] = [
  { value: "PURCHASE", label: "Purchase" },
  { value: "SALE", label: "Sale" },
  { value: "TRANSFER", label: "Transfer" },
];

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function typeBadgeClass(type: OrderType) {
  switch (type) {
    case "PURCHASE":
      return "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-0";
    case "SALE":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-0";
    case "TRANSFER":
      return "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-0";
    default:
      return "bg-muted text-muted-foreground border-0";
  }
}

function statusBadgeClass(status: OrderStatus) {
  switch (status) {
    case "PENDING":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-0";
    case "COMPLETED":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-0";
    case "CANCELLED":
      return "bg-red-500/15 text-red-600 dark:text-red-400 border-0";
    default:
      return "bg-muted text-muted-foreground border-0";
  }
}

function TypeIcon({ type, className }: { type: OrderType; className?: string }) {
  if (type === "PURCHASE") return <ArrowDownToLine className={className} />;
  if (type === "SALE") return <ArrowUpFromLine className={className} />;
  return <ArrowLeftRight className={className} />;
}

function orderNumberPrefix(type: OrderType) {
  return type === "PURCHASE" ? "PO" : type === "SALE" ? "SO" : "TO";
}

interface FormState {
  type: OrderType;
  productId: string;
  supplierId: string;
  quantity: string;
  unitPrice: string;
  note: string;
  status: OrderStatus;
}

const emptyForm: FormState = {
  type: "PURCHASE",
  productId: "",
  supplierId: "",
  quantity: "1",
  unitPrice: "0",
  note: "",
  status: "PENDING",
};

export default function OrdersView() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [suppliers, setSuppliers] = React.useState<Supplier[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("ALL");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Order | null>(null);
  const [form, setForm] = React.useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<Order | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchOrders = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (typeFilter !== "ALL") params.set("type", typeFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      const res = await fetch(`/api/orders?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = (await res.json()) as Order[];
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, typeFilter, statusFilter]);

  React.useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  async function fetchOptions() {
    try {
      const [prodRes, supRes] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/suppliers", { cache: "no-store" }),
      ]);
      if (prodRes.ok) {
        const data = (await prodRes.json()) as Product[];
        setProducts(Array.isArray(data) ? data : []);
      }
      if (supRes.ok) {
        const data = (await supRes.json()) as Supplier[];
        setSuppliers(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch options", err);
    }
  }

  function openCreate() {
    void fetchOptions();
    setEditing(null);
    // orderNumber is generated server-side on POST for new orders.
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(o: Order) {
    void fetchOptions();
    setEditing(o);
    setForm({
      type: o.type,
      productId: o.productId ?? "",
      supplierId: o.supplierId ?? "",
      quantity: String(o.quantity ?? 1),
      unitPrice: String(o.unitPrice ?? 0),
      note: o.note ?? "",
      status: o.status,
    });
    setModalOpen(true);
  }

  // Auto-fill unitPrice based on product + type
  React.useEffect(() => {
    if (!form.productId) return;
    const p = products.find((x) => x.id === form.productId);
    if (!p) return;
    // PURCHASE → use cost; SALE/TRANSFER → use price
    const price =
      form.type === "PURCHASE" ? p.cost ?? 0 : p.price ?? 0;
    setForm((f) => ({ ...f, unitPrice: String(price) }));
  }, [form.productId, form.type, products]);

  // When type changes to SALE, supplier is hidden & not required
  React.useEffect(() => {
    if (form.type === "SALE" && form.supplierId) {
      setForm((f) => ({ ...f, supplierId: "" }));
    }
  }, [form.type]);

  const totalAmount = React.useMemo(() => {
    const qty = Number(form.quantity) || 0;
    const price = Number(form.unitPrice) || 0;
    return qty * price;
  }, [form.quantity, form.unitPrice]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.productId) {
      toast.error("Please select a product");
      return;
    }
    if (form.type !== "SALE" && !form.supplierId) {
      toast.error("Please select a supplier for purchase / transfer orders");
      return;
    }
    if (Number(form.quantity) <= 0) {
      toast.error("Quantity must be greater than 0");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        type: form.type,
        productId: form.productId,
        supplierId: form.type === "SALE" ? null : form.supplierId || null,
        quantity: Number(form.quantity) || 0,
        unitPrice: Number(form.unitPrice) || 0,
        totalAmount,
        note: form.note.trim() || null,
        status: form.status,
        // orderNumber: backend will generate for new orders;
        // existing edits keep the same number.
      };
      const url = editing ? `/api/orders/${editing.id}` : "/api/orders";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to save order");
      }
      toast.success(editing ? "Order updated" : "Order created");
      setModalOpen(false);
      fetchOrders();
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
      const res = await fetch(`/api/orders/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? "Failed to delete order");
      }
      toast.success("Order deleted");
      setDeleteTarget(null);
      fetchOrders();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Delete failed";
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  }

  // Summary strip stats
  const stats = React.useMemo(() => {
    let purchaseTotal = 0;
    let saleTotal = 0;
    let pending = 0;
    orders.forEach((o) => {
      if (o.status === "CANCELLED") return;
      if (o.type === "PURCHASE") purchaseTotal += o.totalAmount;
      else if (o.type === "SALE") saleTotal += o.totalAmount;
      if (o.status === "PENDING") pending++;
    });
    return { purchaseTotal, saleTotal, pending };
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track purchases, sales and stock transfers.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="size-4" />
          New Order
        </Button>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm p-5 card-glow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Purchase Total
              </p>
              <p className="text-2xl font-semibold mt-1 tabular-nums">
                {currency.format(stats.purchaseTotal)}
              </p>
            </div>
            <div className="size-10 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <ArrowDownToLine className="size-5" />
            </div>
          </div>
        </Card>
        <Card className="border-0 shadow-sm p-5 card-glow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Sale Total
              </p>
              <p className="text-2xl font-semibold mt-1 tabular-nums">
                {currency.format(stats.saleTotal)}
              </p>
            </div>
            <div className="size-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ArrowUpFromLine className="size-5" />
            </div>
          </div>
        </Card>
        <Card className="border-0 shadow-sm p-5 card-glow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Pending Orders
              </p>
              <p className="text-2xl font-semibold mt-1 tabular-nums">
                {stats.pending}
              </p>
            </div>
            <div className="size-10 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Receipt className="size-5" />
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
              placeholder="Search by order #…"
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
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All types</SelectItem>
              {TYPE_OPTIONS.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
          <Button variant="outline" size="icon" onClick={fetchOrders} title="Refresh">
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
                <TableHead className="min-w-[140px] pl-4">Order #</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="min-w-[180px]">Product</TableHead>
                <TableHead className="min-w-[160px]">Supplier</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="min-w-[120px]">Date</TableHead>
                <TableHead className="w-[60px] pr-4" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    <TableCell className="pl-4"><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-10 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="py-16">
                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                      <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                        <ShoppingCart className="size-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">No orders found</p>
                        <p className="text-sm text-muted-foreground">
                          Create a new purchase, sale or transfer order.
                        </p>
                      </div>
                      <Button onClick={openCreate} className="gap-2 mt-1">
                        <Plus className="size-4" />
                        New Order
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="pl-4">
                      <span className="font-mono font-semibold text-sm">
                        {o.orderNumber}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={typeBadgeClass(o.type)}>
                        <TypeIcon type={o.type} className="size-3" />
                        <span className="capitalize">
                          {o.type.toLowerCase()}
                        </span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {o.type === "PURCHASE" ? (
                          <TrendingUp className="size-3.5 text-blue-500" />
                        ) : o.type === "SALE" ? (
                          <Receipt className="size-3.5 text-emerald-500" />
                        ) : (
                          <ArrowRightLeft className="size-3.5 text-violet-500" />
                        )}
                        <span className="text-sm truncate max-w-[200px]">
                          {o.product?.name ?? (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {o.type === "SALE" ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        o.supplier?.name ?? (
                          <span className="text-muted-foreground">—</span>
                        )
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium">
                      {o.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm">
                      {currency.format(o.unitPrice)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-semibold">
                      {currency.format(o.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusBadgeClass(o.status)}>
                        <span className="capitalize">
                          {o.status.toLowerCase()}
                        </span>
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {format(new Date(o.createdAt), "MMM d, yyyy")}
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
                          <DropdownMenuItem onClick={() => openEdit(o)}>
                            <Pencil className="size-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeleteTarget(o)}
                          >
                            <Trash2 className="size-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {!loading && orders.length > 0 && (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Receipt className="size-3.5" />
          Showing {orders.length} order{orders.length === 1 ? "" : "s"}
        </div>
      )}

      {/* Create/Edit modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto scrollbar-thin">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit order" : "New order"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? `Update order ${editing.orderNumber}.`
                : "Create a new purchase, sale or transfer order."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {editing ? (
              <div className="rounded-lg border bg-muted/30 px-3 py-2 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Order number
                </span>
                <span className="font-mono font-semibold text-sm">
                  {editing.orderNumber}
                </span>
              </div>
            ) : (
              <div className="rounded-lg border bg-muted/30 px-3 py-2 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Order number
                </span>
                <span className="font-mono text-sm text-muted-foreground">
                  {orderNumberPrefix(form.type)}-••• (auto-generated)
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="o-type">Type</Label>
                <Select
                  value={form.type}
                  onValueChange={(v) =>
                    setForm({ ...form, type: v as OrderType })
                  }
                >
                  <SelectTrigger id="o-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="o-status">Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) =>
                    setForm({ ...form, status: v as OrderStatus })
                  }
                >
                  <SelectTrigger id="o-status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="o-prod">Product</Label>
              <Select
                value={form.productId}
                onValueChange={(v) => setForm({ ...form, productId: v })}
              >
                <SelectTrigger id="o-prod" className="w-full">
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="truncate">{p.name}</span>
                      <span className="text-xs text-muted-foreground font-mono ml-2">
                        {p.sku}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.productId && (
                <p className="text-xs text-muted-foreground">
                  Cost{" "}
                  <span className="font-mono">
                    {currency.format(
                      products.find((x) => x.id === form.productId)?.cost ?? 0
                    )}
                  </span>{" "}
                  · Price{" "}
                  <span className="font-mono">
                    {currency.format(
                      products.find((x) => x.id === form.productId)?.price ?? 0
                    )}
                  </span>
                </p>
              )}
            </div>

            {form.type !== "SALE" && (
              <div className="space-y-1.5">
                <Label htmlFor="o-sup">
                  Supplier{" "}
                  <span className="text-muted-foreground font-normal">
                    (required)
                  </span>
                </Label>
                <Select
                  value={form.supplierId}
                  onValueChange={(v) =>
                    setForm({ ...form, supplierId: v })
                  }
                >
                  <SelectTrigger id="o-sup" className="w-full">
                    <SelectValue placeholder="Select a supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="o-qty">Quantity</Label>
                <Input
                  id="o-qty"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="o-price">Unit price</Label>
                <Input
                  id="o-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.unitPrice}
                  onChange={(e) =>
                    setForm({ ...form, unitPrice: e.target.value })
                  }
                />
              </div>
            </div>

            {/* Total amount read-only */}
            <div className="rounded-lg border bg-primary/5 px-3 py-2.5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total amount</p>
                <p className="text-[10px] text-muted-foreground">
                  auto-calculated
                </p>
              </div>
              <span className="font-semibold tabular-nums text-primary">
                {currency.format(totalAmount)}
              </span>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="o-note">Note (optional)</Label>
              <Textarea
                id="o-note"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Reference, PO notes, etc."
                rows={2}
              />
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
                {editing ? "Save changes" : "Create order"}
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
              Delete order
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete order{" "}
              <span className="font-mono font-medium text-foreground">
                {deleteTarget?.orderNumber}
              </span>
              ? This action cannot be undone.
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
