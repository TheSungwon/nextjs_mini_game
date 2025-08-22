"use client";

import { useState } from "react";

interface GameSetupFormProps {
  onStart: (players: string[]) => void; // 부모(App)에서 게임 시작을 트리거하는 함수
}

export default function GameSetupForm({ onStart }: GameSetupFormProps) {
  // 참가자 수 입력
  const [count, setCount] = useState<number>(2);
  // 각 참가자의 이름을 저장하는 배열
  const [names, setNames] = useState<string[]>(["", ""]);

  // 참가자 수 변경 시 이름 배열 크기도 맞춰줌
  const handleCountChange = (newCount: number) => {
    setCount(newCount);
    if (newCount > names.length) {
      setNames([...names, ...Array(newCount - names.length).fill("")]);
    } else {
      setNames(names.slice(0, newCount));
    }
  };

  // 이름 입력 핸들러
  const handleNameChange = (index: number, value: string) => {
    const updated = [...names];
    updated[index] = value;
    setNames(updated);
  };

  // 게임 시작 버튼 클릭 → 이름 배열 전달
  const handleStart = () => {
    const validNames = names.map((n, i) => n || `Player ${i + 1}`);
    onStart(validNames);
  };

  return (
    <div className="p-6 max-w-md mx-auto bg-white shadow-lg rounded-2xl">
      <h2 className="text-xl font-bold mb-4 text-center">🎮 게임 설정</h2>

      {/* 참가자 수 입력 */}
      <div className="mb-4">
        <label className="block mb-2 font-medium">참가자 수</label>
        <input
          type="number"
          min={2}
          max={6}
          value={count}
          onChange={(e) => handleCountChange(Number(e.target.value))}
          className="border p-2 rounded w-full"
        />
      </div>

      {/* 이름 입력 */}
      <div className="mb-4">
        <label className="block mb-2 font-medium">참가자 이름</label>
        {Array.from({ length: count }).map((_, i) => (
          <input
            key={i}
            type="text"
            placeholder={`Player ${i + 1}`}
            value={names[i]}
            onChange={(e) => handleNameChange(i, e.target.value)}
            className="border p-2 rounded w-full mb-2"
          />
        ))}
      </div>

      {/* 시작 버튼 */}
      <button
        onClick={handleStart}
        className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
      >
        게임 시작
      </button>
    </div>
  );
}
