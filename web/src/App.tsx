import { useRoute, navigate } from "./lib/router";
import { useAppState } from "./lib/store";
import { useDocumentLang } from "./lib/useT";
import { useWakeLock } from "./lib/wakeLock";
import { Home } from "./screens/Home";
import { Setup } from "./screens/Setup";
import { History } from "./screens/History";
import { KoutBoard } from "./screens/KoutBoard";
import { BalootBoard } from "./screens/BalootBoard";
import { HandBoard } from "./screens/HandBoard";
import { ToastHost } from "./components/Toast";
import { useEffect } from "react";

export function App() {
  useDocumentLang();
  const route = useRoute();
  const { games } = useAppState();
  const game = route.name === "game" ? games.find((g) => g.id === route.id) : undefined;
  useWakeLock(!!game && !game.finishedAt);

  // A link to a game that no longer exists → home.
  useEffect(() => {
    if (route.name === "game" && !game) navigate({ name: "home" }, true);
  }, [route, game]);

  let screen;
  if (route.name === "setup") screen = <Setup key={route.type} type={route.type} />;
  else if (route.name === "history") screen = <History />;
  else if (game?.type === "kout") screen = <KoutBoard key={game.id} game={game} />;
  else if (game?.type === "baloot") screen = <BalootBoard key={game.id} game={game} />;
  else if (game?.type === "hand") screen = <HandBoard key={game.id} game={game} />;
  else screen = <Home />;

  return (
    <div className="app">
      <main className="screen" key={route.name}>{screen}</main>
      <ToastHost />
    </div>
  );
}
