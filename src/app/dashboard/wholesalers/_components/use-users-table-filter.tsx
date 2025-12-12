"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

export function useUsersTableFilters() {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());

  const sort = React.useMemo(() => {
    return [{ id: "firstname", desc: false }];
  }, []);

  if (searchParams.has("flags")) {
    params.delete("flags");
  }

  if (searchParams.has("sort")) {
    const sort = searchParams.get("sort")!;
    //   const parseSort = JSON.parse(sort);

    //   if (parseSort.length > 0) {
    //     const sortBy: string[] = [];
    //     parseSort.forEach((sort: { id: string; desc: boolean }) => {
    //       sortBy.push(`${sort.desc ? "-" : ""}${sort.id}`);
    //     });
    //     params.set("sort", sortBy.join(","));
    //   }
    // } else {
    //   if (sort.length > 0) {
    //     const sortBy = sort.map((s) => `${s.desc ? "-" : ""}${s.id}`);
    //     params.set("sort", sortBy.join(","));
    //   }
  }

  if (searchParams.has("perPage")) {
    params.set("limit", searchParams.get("perPage")!);
    params.delete("perPage");
  }

  if (searchParams.has("filters")) {
    // filters=[{"id":"firstname","value":"","type":"text","operator":"iLike","rowId":"gQsnwu"}]
    const filters = JSON.parse(searchParams.get("filters")!);

    filters.forEach((filter: ReturnType<typeof filters>) => {
      if (filter.value) {
        params.set(`${filter.id}[${filter.operator}]`, filter.value);
      }

      params.delete("filters");
    });
  }

  if (searchParams.has("q")) {
    params.set("firstname[regex]", searchParams.get("q")!);
    params.set("lastname[regex]", searchParams.get("q")!);

    params.delete("q");
  }

  return { params, sort };
}
