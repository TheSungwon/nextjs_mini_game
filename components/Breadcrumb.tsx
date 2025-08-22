"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { breadcrumbMap } from "@/lib/breadcrumbs";

interface BreadcrumbProps {
  pathKey: string; // 페이지 key 전달
}

export default function Breadcrumb({ pathKey }: BreadcrumbProps) {
  const paths = breadcrumbMap[pathKey] || [{ name: "🏠 Home" }];

  return (
    <nav className="text-sm text-gray-500 my-2 flex gap-1">
      {paths.map((p, idx) => (
        <span key={idx} className="flex items-center gap-1">
          {p.href ? (
            <Link href={p.href} className={cn("hover:underline")}>
              {p.name}
            </Link>
          ) : (
            <span>{p.name}</span>
          )}
          {idx < paths.length - 1 && (
            <span className="text-gray-400">{">"}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
