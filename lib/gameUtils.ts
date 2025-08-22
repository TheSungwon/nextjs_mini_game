import type { Ball, Obstacle, ObstacleType } from "./gameTypes";

/* ---------- 캔버스·물리 상수 ---------- */
export const CANVAS_W = 600;
export const CANVAS_H = 2400;
export const BORDER = 10;
export const BALL_R = 5;
export const GRAVITY = 0.12;
export const FRICTION = 0.99;

/* ------------------------------------------------------------------- */
/*                     AABB (Axis‑Aligned Bounding Box)                 */
/* ------------------------------------------------------------------- */
export const getAABB = (obs: Obstacle) => {
  const { x, y, w, h, angle, scale = 1 } = obs;
  const hw = (w * scale) / 2;
  const hh = (h * scale) / 2;

  const corners = [
    { x: -hw, y: -hh },
    { x: hw, y: -hh },
    { x: hw, y: hh },
    { x: -hw, y: hh },
  ];

  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  const world = corners.map((c) => ({
    x: x + c.x * cos - c.y * sin,
    y: y + c.x * sin + c.y * cos,
  }));

  const xs = world.map((p) => p.x);
  const ys = world.map((p) => p.y);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
};

const aabbOverlap = (
  a: ReturnType<typeof getAABB>,
  b: ReturnType<typeof getAABB>
) =>
  !(a.maxX < b.minX || a.minX > b.maxX || a.maxY < b.minY || a.minY > b.maxY);

/* ------------------------------------------------------------------- */
/*                     Ball ↔ Ball 충돌 처리                              */
/* ------------------------------------------------------------------- */
export const handleBallCollision = (a: Ball, b: Ball) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  if (dist === 0 || dist >= BALL_R * 2) return;

  const overlap = BALL_R * 2 - dist;
  const nx = dx / dist;
  const ny = dy / dist;

  // 절반씩 보정
  a.x -= (nx * overlap) / 2;
  a.y -= (ny * overlap) / 2;
  b.x += (nx * overlap) / 2;
  b.y += (ny * overlap) / 2;

  // 완전 탄성 (스와프)
  const tmpVx = a.vx;
  const tmpVy = a.vy;
  a.vx = b.vx;
  a.vy = b.vy;
  b.vx = tmpVx;
  b.vy = tmpVy;
};

/* ------------------------------------------------------------------- */
/*                     Ball ↔ Obstacle 충돌 처리                           */
/* ------------------------------------------------------------------- */
export const handleObstacleCollision = (ball: Ball, obs: Obstacle) => {
  const cos = Math.cos(-obs.angle);
  const sin = Math.sin(-obs.angle);

  const dx = ball.x - obs.x;
  const dy = ball.y - obs.y;
  const localX = dx * cos - dy * sin;
  const localY = dx * sin + dy * cos;

  const scale = obs.scale ?? 1;
  const scaledW = (obs.w * scale) / 2;
  const scaledH = (obs.h * scale) / 2;

  if (
    Math.abs(localX) < scaledW + BALL_R &&
    Math.abs(localY) < scaledH + BALL_R
  ) {
    // ---------- 침투 보정 & 반사 법선 결정 ----------
    const penX = scaledW + BALL_R - Math.abs(localX);
    const penY = scaledH + BALL_R - Math.abs(localY);

    let localNormalX = 0;
    let localNormalY = 0;

    if (penX < penY) {
      const sign = Math.sign(localX);
      ball.x += (penX + BALL_R * 0.5) * sign * cos; // 침투 보정 강화
      ball.y += (penX + BALL_R * 0.5) * sign * -sin; // 침투 보정 강화
      localNormalX = sign;
    } else {
      const sign = Math.sign(localY);
      ball.x += (penY + BALL_R * 0.5) * sign * sin; // 침투 보정 강화
      ball.y += (penY + BALL_R * 0.5) * sign * cos; // 침투 보정 강화
      localNormalY = sign;
    }

    const worldNormalX = localNormalX * cos - localNormalY * sin;
    const worldNormalY = localNormalX * sin + localNormalY * cos;

    // ---------- 반사 ----------
    const dot = ball.vx * worldNormalX + ball.vy * worldNormalY;
    let newVx = ball.vx - 2 * dot * worldNormalX;
    let newVy = ball.vy - 2 * dot * worldNormalY;

    newVx *= obs.bounceFactor * 1.0; // 속도 손실 제거
    newVy *= obs.bounceFactor * 1.0; // 속도 손실 제거

    // ---------- 회전 운동량 추가 ----------
    if (obs.rotationSpeed) {
      // 충돌 지점의 접선 속도 계산 (로컬 좌표계)
      const tangentialVelX = -obs.rotationSpeed * localY;
      const tangentialVelY = obs.rotationSpeed * localX;

      // 접선 속도를 월드 좌표계로 변환
      const worldTangentialVelX = tangentialVelX * cos - tangentialVelY * sin;
      const worldTangentialVelY = tangentialVelX * sin + tangentialVelY * cos;

      // 반사된 속도에 회전으로 발생한 속도를 더해줌
      newVx += worldTangentialVelX;
      newVy += worldTangentialVelY;
    }

    ball.vx = newVx;
    ball.vy = newVy;
    return true;
  }
  return false;
};

/* ------------------------------------------------------------------- */
/*                     장애물 랜덤 생성 (얇고 긴 막대)                 */
/* ------------------------------------------------------------------- */
const generateObstacles = (): Obstacle[] => {
  const types: ObstacleType[] = ["slanted", "rotating", "bouncy"];
  const obstacles: Obstacle[] = [];

  const MAX_OBS = 30;
  const MAX_TRIES = 10;

  while (obstacles.length < MAX_OBS) {
    let tries = 0;
    let candidate: Obstacle | null = null;

    while (tries < MAX_TRIES) {
      const type = types[Math.floor(Math.random() * types.length)];

      const h = 5; // 막대 굵기를 얇게 고정
      const w = Math.random() * 170 + 80;

      const angleDeg = Math.random() * 60 + 30;
      const angle =
        ((angleDeg * Math.PI) / 180) * (Math.random() > 0.5 ? 1 : -1);

      let bounceFactor = 0.8;
      if (type === "slanted") {
        bounceFactor = Math.random() * 0.3 + 0.5;
      } else if (type === "rotating") {
        bounceFactor = Math.random() * 0.4 + 0.4;
      } else if (type === "bouncy") {
        bounceFactor = Math.random() * 0.4 + 0.6;
      }

      const x = Math.random() * (CANVAS_W - 100) + 50;
      const y = Math.random() * (CANVAS_H - 200) + 80;

      const scale = Math.random() * 1 + 0.5;
      const rotationSpeed =
        (Math.random() * 0.1 + 0.05) * (Math.random() > 0.5 ? 1 : -1); // 최소 회전 속도 상향 조정

      const newObs: Obstacle = {
        x,
        y,
        w,
        h,
        angle,
        type,
        bounceFactor,
        scale,
        rotationSpeed,
      };

      const newAABB = getAABB(newObs);
      const overlap = obstacles.some((obs) =>
        aabbOverlap(newAABB, getAABB(obs))
      );

      if (!overlap) {
        candidate = newObs;
        break;
      }
      tries++;
    }

    if (candidate) obstacles.push(candidate);
    else break;
  }

  return obstacles;
};

/* ------------------------------------------------------------------- */
/*                     게임 초기화 함수                                   */
/* ------------------------------------------------------------------- */
export const resetGame = (players: string[]) => {
  const randomColor = () => {
    const h = Math.floor(Math.random() * 360);
    const s = Math.floor(Math.random() * 40) + 60;
    const l = Math.floor(Math.random() * 30) + 50;
    return `hsl(${h}, ${s}%, ${l}%)`;
  };

  // Fisher-Yates 셔플 알고리즘으로 플레이어 목록 섞기
  const shuffledPlayers = [...players];
  for (let i = shuffledPlayers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledPlayers[i], shuffledPlayers[j]] = [
      shuffledPlayers[j],
      shuffledPlayers[i],
    ];
  }

  const balls: Ball[] = shuffledPlayers.map((name, i) => ({
    name,
    x: 100 + i * 80,
    y: 20,
    vx: (Math.random() - 0.5) * 4, // 랜덤한 수평 속도
    vy: 0,
    finished: false,
    color: randomColor(),
  }));

  const obstacles = generateObstacles();

  return { balls, obstacles };
};
