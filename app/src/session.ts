import { createContext, useContext } from "react";
import type { Trip } from "./storage";
type Session = {
  t: Trip;
  update: (change: Partial<Trip>, draft?: boolean) => void;
};
export const Context = createContext<Session>(null!);
export const useTrip = () => useContext(Context);
export const number = (n: number) => String(n).padStart(2, "0");
