"use client";

import { useState } from "react";
import GameSetupForm from "@/components/GameSetup";
import GameBoard from "@/components/GameCanvas";

export default function GamePageContent() {
  const [players, setPlayers] = useState<string[]>([]); // 참가자 이름 저장
  const [ranking, setRanking] = useState<string[] | null>(null); // 최종 순위

  const handleStart = (names: string[]) => {
    setPlayers(names);
    setRanking(null); // 게임 시작 시 순위 초기화
  };

  const handleFinish = (result: string[]) => {
    setRanking(result);
  };

  const handleRestart = () => {
    setPlayers([]);
    setRanking(null);
  };

  return (
    <main className="flex flex-col items-center p-6">
      <h1 className="text-2xl font-bold mb-6">🎲 공 떨어지는 게임</h1>

      {/* 1. 참가자 입력 단계 */}
      {players.length === 0 && <GameSetupForm onStart={handleStart} />}

      {/* 2. 게임 진행 단계 */}
      {players.length > 0 && !ranking && (
        <GameBoard players={players} onFinish={handleFinish} />
      )}

      {/* 3. 최종 결과 표시 단계 */}
      {ranking && (
        <div className="mt-6 text-center">
          <h2 className="text-xl font-bold mb-4">🏆 최종 순위</h2>
          <ol className="list-decimal list-inside space-y-2">
            {ranking.map((name, index) => (
              <li key={name}>
                <span className="font-semibold">{index + 1}등</span> — {name}
              </li>
            ))}
          </ol>
          <button
            onClick={handleRestart}
            className="mt-6 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            🔄 다시 시작
          </button>
        </div>
      )}
    </main>
  );
}
