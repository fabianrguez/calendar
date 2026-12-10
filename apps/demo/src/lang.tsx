import { createContext, useContext } from "react";
import type { Lang } from "./data";

/** Language of the examples. The docs provide it from the page language; the demo app defaults to Spanish. */
export const LangContext = createContext<Lang>("es");

export const useLang = () => useContext(LangContext);
