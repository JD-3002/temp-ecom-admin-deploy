import Image from "next/image";
import Link from "next/link";
import React from "react";

const Copyright = () => {
  return (
    <div className="flex flex-row-reverse flex-wrap items-center px-7 pb-5">
      <div className="ml-auto w-auto">
        <Link
          className="flex items-center gap-x-1 border-b border-transparent text-sm text-muted-foreground hover:border-border"
          href="/"
        >
          <Image src="/logo/mark.svg" alt="mark.svg" width="15" height="15" />
          Popaya Technologies
        </Link>
      </div>
      <ul className="text-md fap-1 flex text-muted-foreground">
        <li className="me-2 mr-auto">
          Copyright © 2025{" "}
          <a
            target="_blank"
            className="hover:underline"
            href="https://popaya.net"
          >
            Popaya® Technologies
          </a>
          . All Rights Reserved.
        </li>
        <li className="inline-block before:me-2 before:content-['_._']">
          v1.0.0-alpha
        </li>
      </ul>
    </div>
  );
};

export default Copyright;
