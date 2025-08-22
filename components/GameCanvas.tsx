"use client";

import { useRef } from "react";
import { useGamePhysics } from "@/hooks/useGamePhysics";
import { CANVAS_H, CANVAS_W } from "@/lib/gameUtils";

/* ---------- Props ---------- */
interface GameBoardProps {
  players: string[];
  onFinish: (ranking: string[]) => void;
}

/* ------------------------------------------------------------------- */
/*                     메인 React 컴포넌트                               */
/* ------------------------------------------------------------------- */
export default function GameBoard({ players, onFinish }: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 게임 로직을 커스텀 훅으로 분리
  useGamePhysics({ players, onFinish, canvasRef });

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className="border border-gray-400"
      />
      <p className="mt-2 text-sm text-gray-500">
        🎮 모든 막대가 고유 회전 속도로 돌아갑니다!
      </p>
    </div>
  );
}