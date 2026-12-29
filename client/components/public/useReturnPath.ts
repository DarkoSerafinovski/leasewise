"use client";

import { useSyncExternalStore } from "react";
import { getReturnPath } from "@/lib/return-path";

const emptySubscribe = () => () => {};

/** Stranica za povratak iz adrese; `null` dok se strana ne učita. */
export const useReturnPath = () =>
  useSyncExternalStore(emptySubscribe, getReturnPath, () => null);
