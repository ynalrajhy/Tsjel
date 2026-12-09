import { useEffect, useRef } from "react";
import { winFeedback } from "./feedback";

/** Plays the win chime when a game turns finished while the board is open (not when opening an old game). */
export function useCelebrate(finished: boolean) {
  const prev = useRef(finished);
  useEffect(() => {
    if (finished && !prev.current) winFeedback();
    prev.current = finished;
  }, [finished]);
}
