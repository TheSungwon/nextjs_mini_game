"use client";

import Breadcrumb from "@/components/Breadcrumb";
import GamePageContent from "@/components/GamePageContent";

export default function HomePage() {
  return (
    <div>
      <Breadcrumb pathKey="/game" />
      <GamePageContent />
    </div>
  );
}
