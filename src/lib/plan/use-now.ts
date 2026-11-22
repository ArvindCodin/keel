import { useEffect, useState } from "react";
import { istWall } from "./ist";

/** Indian Standard Time. The first paint matches the server; the clock then follows IST. */
export function useNow() {
  const [now, setNow] = useState(() => istWall());
  useEffect(() => {
    const tick = () => setNow(istWall());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
