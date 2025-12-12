import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { Icon } from "@/components/elements/icon";
import { useGetUser } from "@/lib/api/users/user";
import { useEditOrderStatus } from "@/lib/api/orders/orders";

// Interface definitions (same as before)
export interface IAddress {
  address: string;
  city: string;
  country: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  state: string;
  zipCode: string;
}

export interface IOrderItem {
  id: string;
  productId: string;
  productName: string;
  productImages: string[];
  price: string;
  discountedPrice: string;
  quantity: number;
  total: string;
  orderId: string;
  createdAt: string;
}

export interface IOrder {
  id: string;
  userId: string;
  orderNumber: string;
  paymentMethod: string;
  paymentStatus: "pending" | "completed" | "failed" | "refunded" | "cancelled";
  transactionId: string;
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "refunded";
  subtotal: string;
  tax: string;
  shipping: string;
  total: string;
  items: IOrderItem[];
  billingAddress: IAddress;
  shippingAddress: IAddress;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

//  User Cell Component that fetches user data dynamically
const UserCell = ({ userId }: { userId: string }) => {
  const { data: userData, isLoading, error } = useGetUser(userId);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="space-y-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    );
  }

  if (error || !userData?.data) {
    return (
      <div className="flex items-center gap-2">
        <div className="bg-muted flex h-8 w-8 items-center justify-center rounded-full">
          <Icon name="User" className="text-muted-foreground h-4 w-4" />
        </div>
        <div>
          <div className="text-muted-foreground text-sm font-medium">
            Unknown User
          </div>
          <div className="text-muted-foreground max-w-[100px] truncate text-xs">
            {userId}
          </div>
        </div>
      </div>
    );
  }

  const user = userData.data;
  const fullName = `${user.firstname || ""} ${user.lastname || ""}`.trim();
  const displayName = fullName || user.username || "Unknown User";

  return (
    <div className="flex items-center gap-2">
      {/* User Avatar */}
      <div className="relative">
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={displayName}
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-sm font-semibold text-white">
            {user.firstname?.[0]?.toUpperCase() ||
              user.username?.[0]?.toUpperCase() ||
              "U"}
          </div>
        )}
      </div>

      {/* User Info */}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{displayName}</div>
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground max-w-[120px] truncate text-xs">
            {user.email}
          </span>
        </div>
      </div>
    </div>
  );
};

const OrderItemsModal = ({ order }: { order: IOrder }) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="hover:bg-accent h-auto p-2 font-normal"
        >
          <div className="flex items-center gap-2">
            <Icon name="Package" className="h-4 w-4" />
            <div className="text-left">
              <div className="text-sm font-medium">
                {order.items.length}{" "}
                {order.items.length === 1 ? "Item" : "Items"}
              </div>
              <div className="text-muted-foreground text-xs">View Details</div>
            </div>
          </div>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[80vh] !max-w-6xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon name="Package" className="h-5 w-5" />
            Order Items
          </DialogTitle>
          <DialogDescription>
            {order.items.length} item(s) in Order #{order.orderNumber}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {order.items.map((item, index) => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Product Image */}
                  <div className="flex-shrink-0">
                    {item.productImages && item.productImages.length > 0 ? (
                      <img
                        src={item.productImages[0]}
                        alt={item.productName}
                        className="h-24 w-24 rounded-lg border object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder-product.png";
                        }}
                      />
                    ) : (
                      <div className="bg-muted flex h-24 w-24 items-center justify-center rounded-lg border">
                        <Icon
                          name="Image"
                          className="text-muted-foreground h-8 w-8"
                        />
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 space-y-2">
                    <div>
                      <h4 className="text-base font-semibold">
                        {item.productName}
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Product ID: {item.productId}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      <div>
                        <label className="text-muted-foreground text-xs font-medium">
                          Quantity
                        </label>
                        <div className="font-medium">×{item.quantity}</div>
                      </div>

                      <div>
                        <label className="text-muted-foreground text-xs font-medium">
                          Unit Price
                        </label>
                        <div className="font-medium">
                          ${parseFloat(item.price).toFixed(2)}
                        </div>
                      </div>

                      {item.discountedPrice &&
                        parseFloat(item.discountedPrice) <
                          parseFloat(item.price) && (
                          <div>
                            <label className="text-muted-foreground text-xs font-medium">
                              Discounted Price
                            </label>
                            <div className="font-medium text-green-600">
                              ${parseFloat(item.discountedPrice).toFixed(2)}
                            </div>
                          </div>
                        )}

                      <div>
                        <label className="text-muted-foreground text-xs font-medium">
                          Item Total
                        </label>
                        <div className="text-lg font-semibold">
                          ${parseFloat(item.total).toFixed(2)}
                        </div>
                      </div>
                    </div>

                    {/* Discount Badge */}
                    {item.discountedPrice &&
                      parseFloat(item.discountedPrice) <
                        parseFloat(item.price) && (
                        <Badge
                          variant="secondary"
                          className="bg-green-100 text-green-700"
                        >
                          <Icon name="Tag" className="mr-1 h-3 w-3" />
                          Save $
                          {(
                            parseFloat(item.price) -
                            parseFloat(item.discountedPrice)
                          ).toFixed(2)}
                        </Badge>
                      )}

                    {/* Additional Images */}
                    {item.productImages && item.productImages.length > 1 && (
                      <div className="flex gap-2">
                        {item.productImages.slice(1, 4).map((img, imgIndex) => (
                          <img
                            key={imgIndex}
                            src={img}
                            alt={`${item.productName} ${imgIndex + 2}`}
                            className="h-12 w-12 rounded border object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ))}
                        {item.productImages.length > 4 && (
                          <div className="bg-muted flex h-12 w-12 items-center justify-center rounded border text-xs font-medium">
                            +{item.productImages.length - 4}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Order Summary */}
          <Card className="bg-muted/50">
            <CardContent className="space-y-2 p-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">
                  ${parseFloat(order.subtotal).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span className="font-medium">
                  ${parseFloat(order.tax).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">
                  {parseFloat(order.shipping) === 0
                    ? "FREE"
                    : `$${parseFloat(order.shipping).toFixed(2)}`}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-lg">
                  ${parseFloat(order.total).toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Notes Section */}
          {order.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Icon name="FileText" className="h-4 w-4" />
                  Order Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{order.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

//   Payment Modal - Only Payment Info
const PaymentModal = ({ order }: { order: IOrder }) => {
  const [open, setOpen] = useState(false);

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500";
      case "pending":
        return "bg-yellow-500";
      case "failed":
      case "cancelled":
        return "bg-red-500";
      case "refunded":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  const getPaymentMethodDisplay = (method: string) => {
    switch (method) {
      case "credit_card":
        return "Credit Card";
      case "debit_card":
        return "Debit Card";
      case "paypal":
        return "PayPal";
      case "bank_transfer":
        return "Bank Transfer";
      default:
        return method
          .replace(/_/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase());
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="hover:bg-accent h-auto p-2 font-normal"
        >
          <div className="flex items-center gap-2">
            <Icon name="CreditCard" className="h-4 w-4" />
            <div className="text-left">
              <div className="text-sm font-medium">
                {getPaymentMethodDisplay(order.paymentMethod)}
              </div>
              <div className="text-muted-foreground text-xs">
                {order.paymentStatus}
              </div>
            </div>
          </div>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon name="CreditCard" className="h-5 w-5" />
            Payment Details
          </DialogTitle>
          <DialogDescription>
            Payment information for Order #{order.orderNumber}
          </DialogDescription>
        </DialogHeader>

        <Card>
          <CardContent className="space-y-4 pt-6">
            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Payment Method
              </label>
              <div className="mt-1 flex items-center gap-2">
                <Icon name="CreditCard" className="h-4 w-4" />
                <span className="font-medium">
                  {getPaymentMethodDisplay(order.paymentMethod)}
                </span>
              </div>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Payment Status
              </label>
              <div className="mt-1">
                <Badge className={getPaymentStatusColor(order.paymentStatus)}>
                  {order.paymentStatus.charAt(0).toUpperCase() +
                    order.paymentStatus.slice(1)}
                </Badge>
              </div>
            </div>

            <div>
              <label className="text-muted-foreground text-sm font-medium">
                Transaction ID
              </label>
              <div className="bg-muted mt-1 rounded-md p-2 font-mono text-sm break-all">
                {order.transactionId}
              </div>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};

// 🔥 NEW: Separate Address Modal (same as before)
const AddressModal = ({ order }: { order: IOrder }) => {
  const [open, setOpen] = useState(false);

  const formatAddress = (address: IAddress) => {
    return {
      fullName: `${address.firstName} ${address.lastName}`,
      fullAddress: `${address.address}, ${address.city}, ${address.state} ${address.zipCode}, ${address.country}`,
      contactInfo: `${address.email} | ${address.phone}`,
    };
  };

  const billingFormatted = formatAddress(order.billingAddress);
  const shippingFormatted = formatAddress(order.shippingAddress);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="hover:bg-accent h-auto p-2 font-normal"
        >
          <div className="flex items-center gap-2">
            <Icon name="MapPin" className="h-4 w-4" />
            <div className="text-left">
              <div className="text-sm font-medium">View Address</div>
              <div className="text-muted-foreground text-xs">
                Billing & Shipping
              </div>
            </div>
          </div>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon name="MapPin" className="h-5 w-5" />
            Address Information
          </DialogTitle>
          <DialogDescription>
            Billing and shipping addresses for Order #{order.orderNumber}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Billing Address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Icon name="FileText" className="h-4 w-4" />
                Billing Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Full Name
                </label>
                <div className="font-medium">{billingFormatted.fullName}</div>
              </div>

              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Address
                </label>
                <div className="text-sm">{order.billingAddress.address}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    City
                  </label>
                  <div className="text-sm">{order.billingAddress.city}</div>
                </div>
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    State
                  </label>
                  <div className="text-sm">{order.billingAddress.state}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    ZIP Code
                  </label>
                  <div className="text-sm">{order.billingAddress.zipCode}</div>
                </div>
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    Country
                  </label>
                  <div className="text-sm">{order.billingAddress.country}</div>
                </div>
              </div>

              <Separator />

              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Email
                </label>
                <div className="text-sm">{order.billingAddress.email}</div>
              </div>

              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Phone
                </label>
                <div className="text-sm">{order.billingAddress.phone}</div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Icon name="Truck" className="h-4 w-4" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Full Name
                </label>
                <div className="font-medium">{shippingFormatted.fullName}</div>
              </div>

              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Address
                </label>
                <div className="text-sm">{order.shippingAddress.address}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    City
                  </label>
                  <div className="text-sm">{order.shippingAddress.city}</div>
                </div>
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    State
                  </label>
                  <div className="text-sm">{order.shippingAddress.state}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    ZIP Code
                  </label>
                  <div className="text-sm">{order.shippingAddress.zipCode}</div>
                </div>
                <div>
                  <label className="text-muted-foreground text-sm font-medium">
                    Country
                  </label>
                  <div className="text-sm">{order.shippingAddress.country}</div>
                </div>
              </div>

              <Separator />

              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Email
                </label>
                <div className="text-sm">{order.shippingAddress.email}</div>
              </div>

              <div>
                <label className="text-muted-foreground text-sm font-medium">
                  Phone
                </label>
                <div className="text-sm">{order.shippingAddress.phone}</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Same Address Indicator */}
        {JSON.stringify(order.billingAddress) ===
          JSON.stringify(order.shippingAddress) && (
          <div className="bg-muted flex items-center justify-center gap-2 rounded-lg p-3">
            <Icon name="Check" className="h-4 w-4 text-green-500" />
            <span className="text-muted-foreground text-sm">
              Billing and shipping addresses are identical
            </span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

// Add this new Status Edit Modal Component
const OrderStatusModal = ({
  order,
  onStatusUpdate,
}: {
  order: IOrder;
  onStatusUpdate: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(order.status);
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { mutateAsync: updateOrderStatus } = useEditOrderStatus();

  const statusOptions = [
    {
      value: "pending",
      label: "Pending",
      description: "Order created, awaiting payment",
      icon: "Clock" as const,
      color: "bg-orange-500",
      textColor: "text-orange-700",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
    },
    {
      value: "confirmed",
      label: "Confirmed",
      description: "Payment successful, order confirmed",
      icon: "CircleCheckBig" as const,
      color: "bg-blue-500",
      textColor: "text-blue-700",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
    },
    {
      value: "processing",
      label: "Processing",
      description: "Order being prepared",
      icon: "Package" as const,
      color: "bg-yellow-500",
      textColor: "text-yellow-700",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
    },
    {
      value: "shipped",
      label: "Shipped",
      description: "Order dispatched",
      icon: "Truck" as const,
      color: "bg-purple-500",
      textColor: "text-purple-700",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
    },
    {
      value: "delivered",
      label: "Delivered",
      description: "Order completed",
      icon: "PackageOpen" as const,
      color: "bg-green-500",
      textColor: "text-green-700",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
    },
    {
      value: "cancelled",
      label: "Cancelled",
      description: "Order cancelled",
      icon: "CircleX" as const,
      color: "bg-red-500",
      textColor: "text-red-700",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
    },
    {
      value: "refunded",
      label: "Refunded",
      description: "Order refunded",
      icon: "RefreshCw" as const,
      color: "bg-indigo-500",
      textColor: "text-indigo-700",
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-200",
    },
  ];

  const currentStatusInfo = statusOptions.find(
    (opt) => opt.value === order.status,
  );

  const selectedStatusInfo = statusOptions.find(
    (opt) => opt.value === selectedStatus,
  );

  const handleUpdateStatus = async () => {
    if (selectedStatus === order.status) {
      setOpen(false);
      return;
    }

    setIsLoading(true);
    try {
      await updateOrderStatus({
        orderId: order.id,
        data: {
          status: selectedStatus,
          ...(notes && { notes }),
        },
      });

      // Show success toast
      const toast = await import("sonner");
      toast.toast.success("Order status updated successfully!", {
        description: `Order #${order.orderNumber} is now ${selectedStatus}`,
      });

      setOpen(false);
      onStatusUpdate(); // Refresh the table data
    } catch (error) {
      const toast = await import("sonner");
      toast.toast.error("Failed to update order status", {
        description:
          error instanceof Error ? error.message : "Please try again",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="group h-auto p-0 font-normal hover:bg-transparent"
        >
          <Badge
            className={`${currentStatusInfo?.color} cursor-pointer transition-all hover:scale-105 hover:shadow-md`}
          >
            <Icon
              name={currentStatusInfo?.icon || "Circle"}
              className="mr-1 h-3 w-3"
            />
            {currentStatusInfo?.label || order.status}
            <Icon
              name="ChevronDown"
              className="ml-1 h-3 w-3 transition-transform group-hover:translate-y-0.5"
            />
          </Badge>
        </Button>
      </DialogTrigger>

      <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon name="Pencil" className="h-5 w-5" />
            Update Order Status
          </DialogTitle>
          <DialogDescription>
            Change the status for Order #{order.orderNumber}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto pr-2">
          <div className="space-y-6">
            {/* Current Status Display */}
            <Card className={`border-2 ${currentStatusInfo?.borderColor}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${currentStatusInfo?.color}`}
                    >
                      <Icon
                        name={currentStatusInfo?.icon || "Circle"}
                        className="h-5 w-5 text-white"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-600">
                        Current Status
                      </div>
                      <div className="text-lg font-bold">
                        {currentStatusInfo?.label}
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Active
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Status Selection Grid */}
            <div>
              <label className="mb-2 block text-xs font-semibold">
                Select New Status
              </label>
              <div className="grid grid-cols-2 gap-2">
                {statusOptions.map((status) => (
                  <button
                    key={status.value}
                    onClick={() =>
                      setSelectedStatus(status.value as IOrder["status"])
                    }
                    disabled={status.value === order.status}
                    className={`group relative rounded-lg border-2 p-2.5 text-left transition-all hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 ${
                      selectedStatus === status.value
                        ? `${status.borderColor} ${status.bgColor}`
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div
                        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                          selectedStatus === status.value
                            ? status.color
                            : "bg-gray-100"
                        } transition-all`}
                      >
                        <Icon
                          name={status.icon}
                          className={`h-4 w-4 ${
                            selectedStatus === status.value
                              ? "text-white"
                              : "text-gray-400"
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-sm font-semibold ${
                            selectedStatus === status.value
                              ? status.textColor
                              : "text-gray-900"
                          }`}
                        >
                          {status.label}
                        </div>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {status.description}
                        </p>
                      </div>
                      {selectedStatus === status.value && (
                        <Icon
                          name="Check"
                          className={`h-4 w-4 ${status.textColor}`}
                        />
                      )}
                    </div>
                    {status.value === order.status && (
                      <div className="absolute top-1.5 right-1.5">
                        <Badge
                          variant="secondary"
                          className="px-1.5 py-0.5 text-xs"
                        >
                          Current
                        </Badge>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Notes */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes about this status change..."
                className="w-full rounded-lg border-2 border-gray-200 p-3 text-sm transition-all outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                rows={3}
              />
              <p className="mt-1 text-xs text-gray-500">
                These notes will be recorded with the status update
              </p>
            </div>

            {/* Status Change Preview */}
            {selectedStatus !== order.status && (
              <Card className="border-2 border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Icon name="Info" className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="text-sm font-semibold text-blue-900">
                        Status will be updated
                      </div>
                      <p className="mt-1 text-xs text-blue-700">
                        {currentStatusInfo?.label} → {selectedStatusInfo?.label}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Action Buttons - Fixed at bottom */}
        <div className="mt-4 flex items-center justify-end gap-3 border-t pt-4">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpdateStatus}
            disabled={selectedStatus === order.status || isLoading}
            className={`${selectedStatusInfo?.color} hover:opacity-90`}
          >
            {isLoading ? (
              <>
                <Icon name="Loader" className="mr-2 h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Icon name="Check" className="mr-2 h-4 w-4" />
                Update Status
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

//   Column definitions with dynamic user fetching
export const ProductTableColumns = (
  refetch: () => void,
): ColumnDef<IOrder>[] => {
  return [
    {
      accessorKey: "orderNumber",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Order Number" />
      ),
      cell: ({ row }) => {
        return <div className="font-medium">{row.getValue("orderNumber")}</div>;
      },
      size: 180,
    },

    //User ID column now shows user info with dynamic fetching
    {
      accessorKey: "userId",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Customer" />
      ),
      cell: ({ row }) => {
        const userId = row.getValue("userId") as string;
        return <UserCell userId={userId} />;
      },
      size: 180, // Increased size to accommodate user info
    },

    //  Payment Modal Column - Only Payment Info
    {
      accessorKey: "paymentMethod",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Payment" />
      ),
      cell: ({ row }) => {
        return <PaymentModal order={row.original} />;
      },
      size: 200,
    },
    {
      accessorKey: "items",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Items" />
      ),
      cell: ({ row }) => {
        return <OrderItemsModal order={row.original} />;
      },
      size: 150,
    },

    // Separate Address Modal Column
    {
      accessorKey: "billingAddress",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Address" />
      ),
      cell: ({ row }) => {
        return <AddressModal order={row.original} />;
      },
      size: 150,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Order Date" />
      ),
      cell: ({ row }) => {
        const date = new Date(row.getValue("createdAt"));
        return (
          <div className="font-medium">
            {date.toLocaleDateString()} {date.toLocaleTimeString()}
          </div>
        );
      },
      size: 150,
    },

    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Order Status" />
      ),
      cell: ({ row, table }) => {
        return (
          <OrderStatusModal order={row.original} onStatusUpdate={refetch} />
        );
      },
      filterFn: (row, id, value) => {
        return Array.isArray(value) && value.includes(row.getValue(id));
      },
      size: 150,
    },

    {
      accessorKey: "total",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Total" />
      ),
      cell: ({ row }) => {
        const total = row.getValue("total") as string;
        return (
          <div className="font-medium">
            {total !== "NaN" ? `$${total}` : "N/A"}
          </div>
        );
      },
      size: 100,
    },
  ];
};
