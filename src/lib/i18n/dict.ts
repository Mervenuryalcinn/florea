import type { Locale } from "./config";
import { en, type Dict } from "./en";
import { tr } from "./tr";

export type { Dict };
export function dict(locale: Locale): Dict {
  return locale === "tr" ? tr : en;
}
