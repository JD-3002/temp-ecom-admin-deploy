import {
  Table,
  TableBody,
  TableCell,
  // TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Image from "next/image";

const invoices = [
  {
    invoice: "Apple Watch",
    image: "/images/apple-watch.png",
    status: "Delivered",
    location: "Mulund",
    piece: "423",
    totalAmount: "₹34,295",
    dateTime: "12.09.2019 - 12.53 PM",
  },
  {
    invoice: "Boult Watch",
    image: "/images/boult-watch.png",
    status: "Pending",
    location: "Thane",
    piece: "119",
    totalAmount: "₹34,295",
    dateTime: "12.09.2019 - 12.53 PM",
  },
  {
    invoice: "Smart Watch",
    image: "/images/smart-watch.png",
    status: "Pending",
    location: "Ghatkopar",
    piece: "258",
    totalAmount: "₹34,295",
    dateTime: "12.09.2019 - 12.53 PM",
  },
  {
    invoice: "Boat Watch",
    image: "/images/boat-watch.png",
    status: "Delivered",
    location: "Sion",
    piece: "325",
    totalAmount: "₹34,295",
    dateTime: "12.09.2019 - 12.53 PM",
  },
  {
    invoice: "noise Watch",
    image: "/images/noise-watch.png",
    status: "Delivered",
    location: "Kurla",
    piece: "398",
    totalAmount: "₹34,295",
    dateTime: "12.09.2019 - 12.53 PM",
  },
];

export function DataDetailsTable() {
  return (
    <Card>
      <div className="flex items-center justify-between p-4">
        <strong className="text-xl">Deals Details</strong>
        <select className="rounded border border-gray-300 px-2 py-1 dark:bg-black">
          <option>October</option>
          <option>December</option>
          <option>November</option>
          <option>June</option>
          <option>July</option>
          {/* Add other options */}
        </select>
      </div>
      <Table>
        <TableHeader className="rounded-lg bg-blue-50 dark:bg-black">
          <TableRow>
            <TableHead className="px-4 py-3 text-gray-600 dark:text-white">
              Product Name
            </TableHead>
            <TableHead className="px-4 py-3 text-gray-600 dark:text-white">
              Location
            </TableHead>
            <TableHead className="px-4 py-3 text-gray-600 dark:text-white">
              Date - Time
            </TableHead>
            <TableHead className="px-4 py-3 text-gray-600 dark:text-white">
              Piece
            </TableHead>
            <TableHead className="px-4 py-3 text-gray-600 dark:text-white">
              Amount
            </TableHead>
            <TableHead className="px-4 py-3 text-gray-600 dark:text-white">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow
              key={invoice.invoice}
              className="hover:bg-gray-50 dark:bg-black"
            >
              <TableCell className="flex items-center px-4 py-3 font-medium">
                <Image
                  src={invoice.image}
                  alt={invoice.invoice}
                  width={40}
                  height={40}
                  className="mr-3 rounded"
                />
                {invoice.invoice}
              </TableCell>
              <TableCell className="px-4 py-3">{invoice.location}</TableCell>
              <TableCell className="px-4 py-3">{invoice.dateTime}</TableCell>
              <TableCell className="px-4 py-3">{invoice.piece}</TableCell>
              <TableCell className="px-4 py-3">{invoice.totalAmount}</TableCell>
              <TableCell className="px-4 py-3">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-sm text-white",
                    invoice.status === "Delivered"
                      ? "bg-green-500"
                      : "bg-red-500",
                  )}
                >
                  {invoice.status}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
