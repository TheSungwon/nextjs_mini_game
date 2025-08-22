import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function HomePage() {
  const games = [
    {
      description: "타이밍 챌린지로 이동해보세요.",
      href: "/challenge",
      buttonText: "🎵 도전하러 가기",
      buttonClass: "bg-purple-600 hover:bg-purple-700",
    },
    {
      description: "공떨구기 게임으로 이동해보세요.",
      href: "/game",
      buttonText: "🎮 공떨구기 하러 가기",
      buttonClass: "bg-blue-600 hover:bg-blue-700",
    },
  ];

  return (
    <div className="p-6">
      <Breadcrumb pathKey="/" />
      <h1 className="text-4xl font-extrabold text-center mb-4 text-gray-800">
        🌟 게임 허브 🌟
      </h1>
      <p className="text-lg text-center text-gray-600 mb-8">
        다양한 미니 게임을 즐겨보세요! 원하는 게임을 선택하고 바로 시작할 수
        있습니다.
      </p>
      <div className="flex justify-center gap-6">
        {games.map((game) => (
          <Card
            key={game.href}
            className="p-6 flex flex-col items-center shadow-lg hover:shadow-xl transition-shadow duration-300 w-80"
          >
            <p className="mb-4 text-xl font-semibold text-gray-700">
              {game.description}
            </p>
            <Link href={game.href}>
              <Button
                className={`${game.buttonClass} text-white font-bold py-2 px-4 rounded-full transition-colors duration-300`}
              >
                {game.buttonText}
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
