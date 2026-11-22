/** The plan follows Indian Standard Time, not the phone or the server clock. */

const TZ = "Asia/Kolkata";

export function istIso(from: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(from);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** A local Date whose calendar fields are the IST wall clock. date-fns can format it as-is. */
export function istWall(from = new Date()) {
  const [year, month, day] = istIso(from).split("-").map(Number);
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(from);
  const match = /(\d{2}):(\d{2}):(\d{2})/.exec(clock);
  const hour = Number(match?.[1] ?? 0);
  const minute = Number(match?.[2] ?? 0);
  const second = Number(match?.[3] ?? 0);
  return new Date(year, month - 1, day, hour, minute, second);
}
