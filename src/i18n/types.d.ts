import type en from "./en.json";
import type { formats } from "./formats";

// Lets TypeScript check message keys against the English file, and format
// names against the shared formats. With en.d.json.ts, which next-intl's plugin
// writes from en.json, TypeScript also knows each message's text, so it checks
// that every call passes the message's variables (design decision 2 of the
// T-37 change).
declare module "next-intl" {
  interface AppConfig {
    Messages: typeof en;
    Locale: "es" | "en";
    Formats: typeof formats;
  }
}
