"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import YouTube, { YouTubeEvent, YouTubePlayer } from "react-youtube";
import {
  saveRecord,
  getRecords,
  clearRecords,
  RecordEntry,
} from "@/utils/storage";

//목표 타이밍
const TARGET_TIME = 189.8;

export default function HomagePage() {
  const [player, setPlayer] = useState<YouTubePlayer>(null); //유튜브 플레이어 인스턴스
  const [accuracy, setAccuracy] = useState<number | null>(null); //정확도
  const [error, setError] = useState<number | null>(null); //오차
  const [records, setRecords] = useState<RecordEntry[]>([]);

  // 컴포넌트 마운트 시 기록 불러오기
  // 높은 순으로 정렬
  useEffect(() => {
    // const sorted = [...getRecords()].sort((a, b) => b.accuracy - a.accuracy);
    // setRecords(sorted);
    setRecords(getRecords()); //순서 그대로
  }, []);

  // 유튜브 로드 완료 시 호출
  const onReady = (event: YouTubeEvent) => {
    setPlayer(event.target);
  };

  //타이밍 측정
  const handleClick = () => {
    if (!player) return;

    const currentTime = player.getCurrentTime();
    const error = currentTime - TARGET_TIME; // 오차 (초 단위)
    const accuracyCalc = Math.max(0, 100 - Math.abs(error) * 50);

    setError(error);
    setAccuracy(accuracyCalc);

    //기록 저장
    const entry: RecordEntry = {
      accuracy: parseFloat(accuracyCalc.toFixed(1)),
      error: parseFloat(error.toFixed(3)),
      timestamp: new Date(Date.now() + 9 * 60 * 60 * 1000)
        .toISOString()
        .replace("T", " ")
        .replace("Z", ""),
    };
    saveRecord(entry);

    // 저장 후 다시 불러올 때 정렬 반영
    // const sorted = [...getRecords()].sort((a, b) => b.accuracy - a.accuracy);
    // setRecords(sorted);
    setRecords(getRecords()); //순서 그대로
  };

  //기록 초기화
  const handleReset = () => {
    clearRecords();
    setRecords([]);
    setAccuracy(null);
    setError(null);
  };

  // 정확도 기준 1등 찾기
  const bestAccuracy =
    records.length > 0 ? Math.max(...records.map((r) => r.accuracy)) : null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-3xl font-bold">타이밍 챌린지</h1>

      <YouTube
        videoId="3JWTaaS7LdU"
        opts={{ width: "640", height: "360" }}
        onReady={onReady}
      />

      <div className="flex gap-4">
        <Button size="lg" onClick={handleClick}>
          지금이다! 🔥
        </Button>
        <Button size="lg" variant="destructive" onClick={handleReset}>
          초기화
        </Button>
      </div>

      {accuracy !== null && error !== null && (
        <Card className="w-[400px]">
          <CardHeader>
            <CardTitle>결과</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span>정확도</span>
              <span>{accuracy.toFixed(1)}%</span>
            </div>
            <Progress value={accuracy} />

            <div className="flex justify-between">
              <span>오차</span>
              <span>
                {error > 0
                  ? `+${error.toFixed(3)}초 (늦음)`
                  : `${error.toFixed(3)}초 (빠름)`}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {records.length > 0 && (
        <Card className="w-[600px] mt-6">
          <CardHeader>
            <CardTitle>기록</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>순서</TableHead>
                  <TableHead>날짜</TableHead>
                  <TableHead>정확도</TableHead>
                  <TableHead>오차</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r, i) => {
                  const isBest = r.accuracy === bestAccuracy;
                  return (
                    <TableRow
                      key={i}
                      className={`transition-all duration-500 ${
                        isBest
                          ? "border-2 border-yellow-400 rounded-lg bg-yellow-50 animate-pulse"
                          : ""
                      }`}
                    >
                      <TableCell>
                        {i + 1} {isBest && "👑"}
                      </TableCell>
                      <TableCell>{r.timestamp}</TableCell>
                      <TableCell>{r.accuracy}%</TableCell>
                      <TableCell>
                        {r.error > 0
                          ? `+${r.error.toFixed(3)}초`
                          : `${r.error.toFixed(3)}초`}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
