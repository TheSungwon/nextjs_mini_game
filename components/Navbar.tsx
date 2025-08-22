"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { routes } from "@/lib/routes";

export default function Navbar() {
  return (
    <nav className="bg-gray-900 text-white p-4 flex gap-4">
      {routes.map((route) => (
        <Link
          key={route.path}
          href={route.path}
          className={cn("hover:underline")}
        >
          {route.name}
        </Link>
      ))}
    </nav>
  );
}
