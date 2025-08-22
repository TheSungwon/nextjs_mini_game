export type Route = {
  path: string;
  name: string; // Navbar에 표시될 이름
  breadcrumb: string; // Breadcrumb에 표시될 이름
};

export const routes: Route[] = [
  {
    path: "/",
    name: "Home",
    breadcrumb: "🏠 Home",
  },
  {
    path: "/challenge",
    name: "타이밍 챌린지",
    breadcrumb: "🎵 Challenge",
  },
  {
    path: "/game",
    name: "공떨구기",
    breadcrumb: "🎮 Game",
  },
];
