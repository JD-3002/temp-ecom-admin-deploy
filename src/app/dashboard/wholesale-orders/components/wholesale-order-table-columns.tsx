import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useUpdateWholesaleOrderStatus } from "@/lib/api/wholesale-orders/wholesale-orders";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const statusVariants: Record<
  IWholesaleOrder["status"],
  { label: string; className: string }
> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
  confirmed: { label: "Confirmed", className: "bg-blue-100 text-blue-800" },
  processing: {
    label: "Processing",
    className: "bg-yellow-100 text-yellow-800",
  },
  shipped: { label: "Shipped", className: "bg-purple-100 text-purple-800" },
  delivered: { label: "Delivered", className: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelled", className: "bg-red-100 text-red-800" },
  refunded: { label: "Refunded", className: "bg-slate-100 text-slate-800" },
  approved: { label: "Approved", className: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", className: "bg-rose-100 text-rose-800" },
};

const statusUpdateOptions: Array<{
  value: IWholesaleOrder["status"];
  label: string;
}> = [
  { value: "approved", label: "Approved" },
  { value: "processing", label: "Processing" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

export interface IWholesaleAddress {
  city: string;
  email: string;
  phone: string;
  state: string;
  address: string;
  country: string;
  zipCode: string;
  lastName: string;
  firstName: string;
}

export interface IWholesaleOrderItem {
  id: string;
  requestId: string;
  productId: string;
  productName: string;
  wholesalePrice: number;
  unitsPerCarton: number;
  productImages: string[];
  requestedBoxes: number;
  boxQuantity: string;
  unitsPerBox: number;
  boxPrice: number;
  boxDiscountPrice: number;
  effectivePricePerBox: number;
  totalUnits: number;
  total: number;
}

export interface IWholesaleOrder {
  id: string;
  userId: string;
  requestNumber: string;
  subtotal: number;

  tax: number;
  shipping: number;
  total: number;
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "refunded"
    | "approved"
    | "rejected";
  shippingAddress: IWholesaleAddress;
  billingAddress: IWholesaleAddress;
  notes?: string | null;
  adminNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstname?: string;
    lastname?: string;
    fullname?: string;
    username?: string;
    email?: string;
    phone?: string;
    avatar?: string;
  };
  items: IWholesaleOrderItem[];
}

const getCustomerName = (order: IWholesaleOrder) => {
  if (order.user?.fullname) return order.user.fullname;
  if (order.user?.firstname || order.user?.lastname) {
    return `${order.user.firstname ?? ""} ${order.user.lastname ?? ""}`.trim();
  }
  const shipping = order.shippingAddress;
  return `${shipping.firstName} ${shipping.lastName}`.trim();
};

const CustomerCell = ({ order }: { order: IWholesaleOrder }) => {
  const name = getCustomerName(order) || "Unknown Customer";
  return (
    <div className="flex flex-col">
      <span className="font-medium">{name}</span>
      <span className="text-muted-foreground text-xs">
        {order.user?.email || order.shippingAddress.email}
      </span>
      <span className="text-muted-foreground text-xs">
        {order.user?.phone || order.shippingAddress.phone}
      </span>
    </div>
  );
};

const ItemsCell = ({ items }: { items: IWholesaleOrderItem[] }) => {
  if (!items.length)
    return <span className="text-muted-foreground text-sm">No items</span>;
  const firstItem = items[0];
  const extraCount = items.length - 1;

  return (
    <div className="space-y-1">
      <p className="font-medium">{firstItem.productName}</p>
      <p className="text-muted-foreground text-xs">
        {firstItem.requestedBoxes} boxes | {firstItem.totalUnits} units
      </p>
      {extraCount > 0 && (
        <p className="text-muted-foreground text-xs">
          +{extraCount} more {extraCount === 1 ? "item" : "items"}
        </p>
      )}
    </div>
  );
};

const AddressCell = ({ address }: { address: IWholesaleAddress }) => {
  return (
    <div className="text-xs">
      <p className="font-medium">{address.address}</p>
      <p className="text-muted-foreground">
        {address.city}, {address.state} {address.zipCode}
      </p>
      <p className="text-muted-foreground">{address.country}</p>
    </div>
  );
};

const OrderDetailsDialog = ({ order }: { order: IWholesaleOrder }) => {
  const [open, setOpen] = useState(false);

  const totals = useMemo(
    () => ({
      subtotal: currencyFormatter.format(order.subtotal),
      tax: currencyFormatter.format(order.tax),
      shipping: currencyFormatter.format(order.shipping),
      total: currencyFormatter.format(order.total),
      createdAt: dateFormatter.format(new Date(order.createdAt)),
      updatedAt: dateFormatter.format(new Date(order.updatedAt)),
    }),
    [order],
  );
  const itemStats = useMemo(() => {
    const { totalBoxes, totalUnits } = order.items.reduce(
      (acc, item) => {
        acc.totalBoxes += item.requestedBoxes ?? 0;
        acc.totalUnits += item.totalUnits ?? 0;
        return acc;
      },
      { totalBoxes: 0, totalUnits: 0 },
    );
    return {
      totalBoxes,
      totalUnits,
      itemCount: order.items.length,
    };
  }, [order.items]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          View details
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[min(1200px,calc(100%-1.5rem))] max-w-7xl sm:max-w-7xl">
        <DialogHeader className="pb-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <DialogTitle>
                Wholesale request #{order.requestNumber}
              </DialogTitle>
              <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                <Badge className={statusVariants[order.status]?.className}>
                  {statusVariants[order.status]?.label ?? order.status}
                </Badge>
                <span>Placed {totals.createdAt}</span>
                <span className="hidden sm:inline">|</span>
                <span>Updated {totals.updatedAt}</span>
              </div>
            </div>
            <div className="bg-muted/50 rounded-xl border px-4 py-3 text-right">
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Order total
              </p>
              <p className="text-2xl font-semibold">{totals.total}</p>
              <p className="text-muted-foreground text-xs">
                Subtotal {totals.subtotal} | Shipping {totals.shipping}
              </p>
            </div>
          </div>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="space-y-8 pb-4">
            <section className="grid gap-3 sm:grid-cols-3">
              <div className="bg-muted/40 rounded-xl border p-3">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Items
                </p>
                <p className="text-lg font-semibold">{itemStats.itemCount}</p>
                <p className="text-muted-foreground text-xs">
                  Unique products in request
                </p>
              </div>
              <div className="bg-muted/40 rounded-xl border p-3">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Boxes requested
                </p>
                <p className="text-lg font-semibold">{itemStats.totalBoxes}</p>
                <p className="text-muted-foreground text-xs">
                  Across all line items
                </p>
              </div>
              <div className="bg-muted/40 rounded-xl border p-3">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Units total
                </p>
                <p className="text-lg font-semibold">{itemStats.totalUnits}</p>
                <p className="text-muted-foreground text-xs">
                  Sum of all cartons
                </p>
              </div>
            </section>
            <section className="grid gap-4 lg:grid-cols-3">
              <div className="bg-background rounded-xl border p-4 shadow-sm">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Customer
                </p>
                <div className="space-y-1 text-sm">
                  <p className="text-base font-semibold">
                    {getCustomerName(order)}
                  </p>
                  <p className="text-muted-foreground">
                    {order.user?.email || order.shippingAddress.email}
                  </p>
                  <p className="text-muted-foreground">
                    {order.user?.phone || order.shippingAddress.phone}
                  </p>
                </div>
              </div>
              <div className="bg-background rounded-xl border p-4 shadow-sm">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Payment breakdown
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium">{totals.subtotal}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Tax</span>
                    <span className="font-medium">{totals.tax}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Shipping</span>
                    <span className="font-medium">{totals.shipping}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between text-base font-semibold">
                    <span>Total</span>
                    <span>{totals.total}</span>
                  </div>
                </div>
              </div>
              <div className="bg-background rounded-xl border p-4 shadow-sm">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Request Info
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Request ID</span>
                    <span className="font-semibold">{order.requestNumber}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Status</span>
                    <Badge className={statusVariants[order.status]?.className}>
                      {statusVariants[order.status]?.label ?? order.status}
                    </Badge>
                  </div>
                  <div className="text-muted-foreground flex items-center justify-between">
                    <span>Created</span>
                    <span>{totals.createdAt}</span>
                  </div>
                  <div className="text-muted-foreground flex items-center justify-between">
                    <span>Updated</span>
                    <span>{totals.updatedAt}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
              <div className="bg-muted/30 rounded-xl border p-4">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Shipping address
                </p>
                <div className="text-sm">
                  <p className="font-semibold">
                    {order.shippingAddress.firstName}{" "}
                    {order.shippingAddress.lastName}
                  </p>
                  <p>{order.shippingAddress.address}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.zipCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  <p className="text-muted-foreground">
                    {order.shippingAddress.email}
                  </p>
                  <p className="text-muted-foreground">
                    {order.shippingAddress.phone}
                  </p>
                </div>
              </div>
              <div className="bg-muted/30 rounded-xl border p-4">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Billing address
                </p>
                <div className="text-sm">
                  <p className="font-semibold">
                    {order.billingAddress.firstName}{" "}
                    {order.billingAddress.lastName}
                  </p>
                  <p>{order.billingAddress.address}</p>
                  <p>
                    {order.billingAddress.city}, {order.billingAddress.state}{" "}
                    {order.billingAddress.zipCode}
                  </p>
                  <p>{order.billingAddress.country}</p>
                  <p className="text-muted-foreground">
                    {order.billingAddress.email}
                  </p>
                  <p className="text-muted-foreground">
                    {order.billingAddress.phone}
                  </p>
                </div>
              </div>
            </section>

            {(order.notes || order.adminNotes) && (
              <section className="grid gap-4 lg:grid-cols-2">
                {order.notes && (
                  <div className="bg-background rounded-xl border p-4 shadow-sm">
                    <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      Customer notes
                    </p>
                    <p className="text-sm">{order.notes}</p>
                  </div>
                )}
                {order.adminNotes && (
                  <div className="bg-background rounded-xl border p-4 shadow-sm">
                    <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      Admin notes
                    </p>
                    <p className="text-sm">{order.adminNotes}</p>
                  </div>
                )}
              </section>
            )}

            <section className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-muted-foreground text-sm font-medium">
                  Items ({order.items.length})
                </p>
                <p className="text-muted-foreground text-xs">
                  Requested quantities with pricing breakdown
                </p>
              </div>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-background/70 rounded-xl border p-4 text-sm shadow-sm"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start">
                      <div className="bg-muted flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border">
                        {item.productImages?.[0] ? (
                          <img
                            src={item.productImages[0]}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            No image
                          </span>
                        )}
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="leading-tight font-semibold">
                              {item.productName}
                            </p>
                            <p className="text-muted-foreground text-xs">
                              Product ID: {item.productId}
                            </p>
                          </div>
                          <Badge variant="outline">
                            <div className="text-sm">
                              {" "}
                              x{item.requestedBoxes} cartons
                            </div>
                          </Badge>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          <p>
                            Wholesale price:{" "}
                            <span className="font-semibold">
                              {currencyFormatter.format(item.wholesalePrice)}
                            </span>
                          </p>
                          <p>
                            Units per carton:{" "}
                            <span className="font-semibold">
                              {item.unitsPerCarton}
                            </span>
                          </p>
                          <p>
                            Units total:{" "}
                            <span className="font-semibold">
                              {item.totalUnits}
                            </span>
                          </p>

                          <p>
                            Line total:{" "}
                            <span className="font-semibold">
                              {currencyFormatter.format(item.total)}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

const UpdateStatusAction = ({ order }: { order: IWholesaleOrder }) => {
  const [open, setOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<
    IWholesaleOrder["status"]
  >(order.status);
  const [notes, setNotes] = useState(order.adminNotes ?? "");
  const { mutateAsync: updateStatus, isPending } =
    useUpdateWholesaleOrderStatus();

  const handleSubmit = async () => {
    try {
      await updateStatus({
        id: order.id,
        data: {
          status: selectedStatus,
          adminNotes: notes || undefined,
        },
      });
      toast.success("Wholesale order status updated");
      setOpen(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update status";
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Update status
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update status</DialogTitle>
          <DialogDescription>Request #{order.requestNumber}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <Select
              value={selectedStatus}
              onValueChange={(value) =>
                setSelectedStatus(value as IWholesaleOrder["status"])
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {statusUpdateOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Notes</label>
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add any admin notes"
              rows={4}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Updating..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const WholesaleOrderTableColumns: ColumnDef<IWholesaleOrder>[] = [
  {
    accessorKey: "requestNumber",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Request #" />
    ),
    cell: ({ row }) => {
      const order = row.original;
      return (
        <div className="space-y-1">
          <p className="font-semibold">{order.requestNumber}</p>
        </div>
      );
    },
    size: 220,
  },
  {
    accessorKey: "user",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Customer" />
    ),
    cell: ({ row }) => <CustomerCell order={row.original} />,
    size: 220,
  },
  {
    accessorKey: "items",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Items" />
    ),
    cell: ({ row }) => <ItemsCell items={row.original.items} />,
    size: 260,
  },
  {
    accessorKey: "shippingAddress",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Shipping" />
    ),
    cell: ({ row }) => <AddressCell address={row.original.shippingAddress} />,
    size: 220,
  },
  {
    accessorKey: "total",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Totals" />
    ),
    cell: ({ row }) => {
      const order = row.original;
      return (
        <div className="text-xs">
          <p>Subtotal: {currencyFormatter.format(order.subtotal)}</p>
          <p>Tax: {currencyFormatter.format(order.tax)}</p>
          <p className="text-base font-semibold">
            {currencyFormatter.format(order.total)}
          </p>
        </div>
      );
    },
    size: 180,
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue("status") as IWholesaleOrder["status"];
      const variant = statusVariants[status] ?? statusVariants["pending"];
      return <Badge className={variant.className}>{variant.label}</Badge>;
    },
    filterFn: (row, id, value) =>
      Array.isArray(value) && value.includes(row.getValue(id)),
    size: 150,
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {dateFormatter.format(new Date(row.original.createdAt))}
      </span>
    ),
    size: 150,
  },
  {
    id: "actions",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Actions" />
    ),
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-2">
        <OrderDetailsDialog order={row.original} />
        <UpdateStatusAction order={row.original} />
      </div>
    ),
    enableSorting: false,
    size: 160,
  },
];
