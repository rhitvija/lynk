"use client";

import { useSyncExternalStore } from "react";

const subscribeToYear = () => () => {};
const getClientYear = (): number | null => new Date().getFullYear();
const getServerYear = (): number | null => null;

export default function CurrentYear() {
  const year = useSyncExternalStore(
    subscribeToYear,
    getClientYear,
    getServerYear,
  );

  return <span id="year">{year ?? ""}</span>;
}
