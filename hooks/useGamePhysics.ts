"use client";

import { useEffect, useRef, useState } from "react";
import type { Ball, Obstacle } from "@/lib/gameTypes";
import {
  BALL_R,
  BORDER,
  CANVAS_H,
  CANVAS_W,
  FRICTION,
  GRAVITY,
  handleBallCollision,
  handleObstacleCollision,
  resetGame,
} from "@/lib/gameUtils";

interface GamePhysicsProps {
  players: string[];
  onFinish: (ranking: string[]) => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function useGamePhysics({
  players,
  onFinish,
  canvasRef,
}: GamePhysicsProps) {
  const ballsRef = useRef<Ball[]>([]);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const finishedRef = useRef<string[]>([]);
  const [gameActive, setGameActive] = useState(true);

  /* ---------- 초기화 ---------- */
  useEffect(() => {
    const { balls, obstacles } = resetGame(players);
    ballsRef.current = balls;
    obstaclesRef.current = obstacles;
    finishedRef.current = [];
    setGameActive(true);
  }, [players]);

  /* ---------- 메인 루프 ---------- */
  useEffect(() => {
    if (!gameActive || !canvasRef.current) return;

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const loop = () => {
      /* 1️⃣ 배경 & 테두리 */
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, CANVAS_W, BORDER); // top
      ctx.fillRect(0, 0, BORDER, CANVAS_H); // left
      ctx.fillRect(CANVAS_W - BORDER, 0, BORDER, CANVAS_H); // right
      ctx.fillRect(0, CANVAS_H - BORDER, CANVAS_W, BORDER); // bottom

      /* 2️⃣ 모든 장애물 회전 */
      obstaclesRef.current.forEach((obs) => {
        obs.angle += obs.rotationSpeed ?? 0.05;
      });

      const balls = ballsRef.current;

      /* 3️⃣ Ball ↔ Ball 충돌 */
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        if (a.finished) continue;
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j];
          if (b.finished) continue;
          handleBallCollision(a, b);
        }
      }

      /* 4️⃣ 물리 연산 + 장애물 충돌 */
      balls.forEach((ball) => {
        if (ball.finished) return;

        ball.vy += GRAVITY;
        ball.vx *= FRICTION;
        ball.vy *= FRICTION;

        ball.x += ball.vx;
        ball.y += ball.vy;

        if (ball.x < BORDER + BALL_R) {
          ball.x = BORDER + BALL_R;
          ball.vx = -ball.vx * 0.8;
        } else if (ball.x > CANVAS_W - BORDER - BALL_R) {
          ball.x = CANVAS_W - BORDER - BALL_R;
          ball.vx = -ball.vx * 0.8;
        }
        if (ball.y < BORDER + BALL_R) {
          ball.y = BORDER + BALL_R;
          ball.vy = -ball.vy * 0.8;
        }

        obstaclesRef.current.forEach((obs) => {
          handleObstacleCollision(ball, obs);
        });

        if (ball.y > CANVAS_H - BORDER - BALL_R) {
          ball.y = CANVAS_H - BORDER - BALL_R;

          if (!finishedRef.current.includes(ball.name)) {
            finishedRef.current = [...finishedRef.current, ball.name];
            if (finishedRef.current.length === players.length) {
              onFinish(finishedRef.current);
              setGameActive(false);
            }
          }

          ball.vx = 0;
          ball.vy = 0;
          ball.finished = true;
        }
      });

      /* 5️⃣ 공 그리기 */
      balls.forEach((ball) => {
        if (ball.finished) return;

        ctx.beginPath();
        ctx.fillStyle = ball.color;
        ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "white";
        ctx.fillRect(ball.x - 18, ball.y - 25, 36, 16);
        ctx.fillStyle = "black";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText(ball.name, ball.x, ball.y - 15);
      });

      /* 6️⃣ 장애물 그리기 */
      obstaclesRef.current.forEach((obs) => {
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.rotate(obs.angle);

        ctx.fillStyle =
          obs.type === "slanted"
            ? "brown"
            : obs.type === "rotating"
            ? "red"
            : "blue";

        const scale = obs.scale ?? 1;
        const drawW = obs.w * scale;
        const drawH = obs.h * scale;
        ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);

        ctx.restore();
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [gameActive, players, onFinish, canvasRef]);
}
