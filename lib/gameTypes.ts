/* ---------- Ball ---------- */
export interface Ball {
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  finished: boolean;
  color: string;
}

/* ---------- 장애물 종류 ---------- */
export type ObstacleType = "slanted" | "rotating" | "bouncy";

/* ---------- Obstacle ---------- */
export type Obstacle = {
  x: number;
  y: number;
  w: number; // 실제 길이 (scale 전)
  h: number; // 두께 (2~4 px)
  angle: number; // 현재 회전 각도 (rad)
  type: ObstacleType;
  bounceFactor: number;
  scale?: number; // 0.5~1.5, undefined면 1
  rotationSpeed?: number; // 장애물 고유 회전 속도
};
