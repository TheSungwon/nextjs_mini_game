import { routes } from "./routes";

// 페이지별 브레드크럼 경로를 동적으로 생성
export const breadcrumbMap: Record<string, { name: string; href?: string }[]> =
  {};

const homeRoute = routes.find((r) => r.path === "/");
if (homeRoute) {
  // 홈 경로 추가
  breadcrumbMap["/"] = [{ name: homeRoute.breadcrumb }];

  // 나머지 경로 추가 (홈을 부모로 가짐)
  routes.forEach((route) => {
    if (route.path !== "/") {
      breadcrumbMap[route.path] = [
        { name: homeRoute.breadcrumb, href: homeRoute.path },
        { name: route.breadcrumb },
      ];
    }
  });
}
