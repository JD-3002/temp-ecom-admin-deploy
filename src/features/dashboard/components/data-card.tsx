import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Icon, IconProps } from "@/components/elements/icon";

export interface DashboardDataProps {
  data: {
    id: string;
    title: string;
    icon: IconProps["name"];
    colorIcon: string;
    bgIcon: string;
    trending: "up" | "down" | "linear";
    count: string;
    footerCount: string;
    footerContent: string;
  }[];
}

export function DataCard({ data }: DashboardDataProps) {
  return (
    <>
      {data.map((notification) => {
        // const Icon = notification.icon;
        // const Icon1 = notification.icon1;
        return (
          <Card key={notification.id} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {notification.title}
                <span
                  className={cn(
                    "rounded-3xl p-4",
                    notification.colorIcon && notification.colorIcon,
                    notification.bgIcon && notification.bgIcon,
                  )}
                >
                  <Icon name={notification.icon} />
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <h1 className="pb-5 text-4xl font-bold">{notification.count}</h1>
              <div className="flex items-center gap-2">
                <Icon
                  name={
                    notification.trending === "up"
                      ? "TrendingUp"
                      : notification.trending === "down"
                        ? "TrendingDown"
                        : "Minus"
                  }
                  className={cn(
                    "size-6 text-black",
                    notification.trending === "up" && "text-[#00B69B]",
                    notification.trending === "down" && "text-[#F93C65]",
                  )}
                />
                <div className="flex gap-1">
                  <p className="text-[#84CC16]">{notification.footerCount}</p>
                  <p>{notification.footerContent}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}
