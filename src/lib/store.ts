"use client";
import { create } from "zustand";

type State = {
  ready: boolean; // loader finished, page unlocked
  menuOpen: boolean;
  cursorLabel: string | null;
  /** changing page: idle → leave (the old page fades out) → enter (the new one rises in) */
  page: "idle" | "leave" | "enter";
  set: (p: Partial<Omit<State, "set">>) => void;
};

export const useStore = create<State>((set) => ({
  ready: false,
  menuOpen: false,
  cursorLabel: null,
  page: "idle",
  set: (p) => set(p),
}));
