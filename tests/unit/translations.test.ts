import { readFileSync } from "node:fs";

import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";

import en from "../../src/i18n/en.json";
import es from "../../src/i18n/es.json";
import { translator } from "../../src/server/translate";

// Both languages need every message (FR-37; docs/07-SECURITY-AND-TESTING.md,
// section 2.2), with the same variables of the same kinds, and each one must
// format; TypeScript checks each call's variables against the English file
// (design decision 3 of the T-37 change).

function keys(messages: object, prefix = ""): string[] {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? keys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

/** The message at a dotted key, such as `common.notifications`. */
function messageAt(messages: object, key: string): string {
  const value = key
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown>)[part],
      messages,
    );
  if (typeof value !== "string") throw new Error(`No message at ${key}.`);
  return value;
}

/**
 * An argument's kind: `plain` for `{name}`, `tag` for `<name>…</name>`, else
 * its type, such as `plural`.
 */
type ArgumentKinds = Record<string, string>;

/**
 * The arguments of an ICU message and their kinds, including those inside
 * `plural` and `select` options: `{hasName, select, yes {Hi {name},} other
 * {Hi,}}` gives `hasName: select` and `name: plain`, and `<time>{date}</time>`
 * gives `time: tag` and `date: plain`. It reads the forms the
 * message files use, and throws on anything else, such as quoting, so a
 * message it can't read fails the tests instead of being skipped.
 */
function messageArguments(message: string): ArgumentKinds {
  if (/'[{}#|']/.test(message)) {
    throw new Error(
      `"${message}" uses ICU quoting, which this reader can't read.`,
    );
  }
  const kinds: ArgumentKinds = {};
  let at = 0;

  function read(pattern: RegExp): string {
    const match = pattern.exec(message.slice(at));
    if (!match) throw new Error(`Can't read "${message}" at ${at}.`);
    at += match[0].length;
    return match[1] ?? match[0];
  }

  /** Reads text up to the `}` that closes it, or to the end. */
  function text() {
    while (at < message.length && message[at] !== "}") {
      const tag = /^<(\/?)(\w+)>/.exec(message.slice(at));
      if (message[at] === "{") {
        at++;
        argument();
      } else if (tag) {
        if (!tag[1]) kinds[tag[2]!] = "tag";
        at += tag[0].length;
      } else {
        at++;
      }
    }
  }

  /** Reads an argument after its `{`, up to and including its `}`. */
  function argument() {
    const name = read(/^\s*(\w+)\s*/);
    if (read(/^[,}]/) === "}") {
      kinds[name] ??= "plain";
      return;
    }
    const type = read(/^\s*(\w+)\s*/);
    kinds[name] = type;
    if (["plural", "select", "selectordinal"].includes(type)) {
      read(/^,\s*(?:offset:\d+\s*)?/);
      while (read(/^\s*([^\s{}]+\s*\{|\})/) !== "}") {
        text();
        read(/^\}/);
      }
    } else {
      // A formatted argument, such as `{count, number}`: its style has no braces.
      read(/^[^}]*\}/);
    }
  }

  text();
  if (at !== message.length) {
    throw new Error(`"${message}" has a "}" with no "{" at ${at}.`);
  }
  return kinds;
}

/** The arguments as sorted `name: kind` pairs, for comparing two messages. */
function argumentList(message: string): string[] {
  return Object.entries(messageArguments(message))
    .map(([name, kind]) => `${name}: ${kind}`)
    .sort();
}

/**
 * A value of the right kind for each argument: a number where ICU needs one,
 * and a function that wraps its text for a tag.
 */
function sampleValues(
  kinds: ArgumentKinds,
): Record<string, string | number | ((chunks: string) => string)> {
  return Object.fromEntries(
    Object.entries(kinds).map(([name, kind]) => [
      name,
      kind === "tag"
        ? (chunks: string) => `<${name}>${chunks}</${name}>`
        : ["plural", "selectordinal", "number"].includes(kind)
          ? 1
          : "other",
    ]),
  );
}

describe("translation files", () => {
  it("the Spanish and English files have the same keys", () => {
    expect(keys(es).sort()).toEqual(keys(en).sort());
  });

  it("no message is empty", () => {
    for (const messages of [en, es]) {
      const values = JSON.stringify(messages);
      expect(values).not.toMatch(/:\s*""/);
    }
  });

  it("T-37 a text formatted without its variables fails a test", () => {
    const errors: string[] = [];
    const t = createTranslator({
      locale: "en",
      messages: en,
      onError: (error) => errors.push(error.code),
    });

    // The type check fails on this call; if it ever stops failing, this
    // directive is unused and fails the type check itself.
    // @ts-expect-error `common.notifications` needs `hotkey`.
    const text = t("common.notifications");

    expect(errors).toEqual(["FORMATTING_ERROR"]);
    expect(text).toBe("common.notifications");
  });

  it("T-37 the message declaration matches the English file", () => {
    // Written by next-intl's plugin on `next dev` and `next build`; the type
    // check reads it in place of en.json.
    const declaration = readFileSync(
      new URL("../../src/i18n/en.d.json.ts", import.meta.url),
      "utf8",
    );
    const match =
      /declare const messages: ([\s\S]*);\s*export default messages;/.exec(
        declaration,
      );

    expect(match, "en.d.json.ts declares the messages").not.toBeNull();
    expect(JSON.parse(match![1]!)).toEqual(en);
  });

  it("T-37 each Spanish message uses the same variables as its English one", () => {
    const differences = keys(en).flatMap((key) => {
      const english = argumentList(messageAt(en, key));
      const spanish = argumentList(messageAt(es, key));
      return english.join() === spanish.join()
        ? []
        : [{ key, english, spanish }];
    });

    expect(differences).toEqual([]);
  });

  it("T-37 every message formats in both languages without errors", () => {
    // A production build shows a message that fails to format as written, so
    // each one is formatted here, with values of the kinds its arguments need.
    // `markup` formats tags as well, which the screens show with `rich`.
    const errors: string[] = [];
    for (const [language, messages] of [
      ["en", en],
      ["es", es],
    ] as const) {
      const t = createTranslator({
        locale: language,
        messages,
        onError: (error) => errors.push(`${language} ${error.message}`),
      }) as unknown as {
        markup: (
          key: string,
          values: ReturnType<typeof sampleValues>,
        ) => string;
      };
      for (const key of keys(en)) {
        t.markup(key, sampleValues(messageArguments(messageAt(en, key))));
      }
    }

    expect(errors).toEqual([]);
  });

  it("T-37 the variable reader finds arguments and their kinds", () => {
    expect(argumentList("Hello")).toEqual([]);
    expect(argumentList("Added: {name}")).toEqual(["name: plain"]);
    expect(
      argumentList(
        "{count, plural, =0 {Today} one {In 1 day} other {In # days}}",
      ),
    ).toEqual(["count: plural"]);
    expect(
      argumentList(
        "{hasName, select, yes {Hi {name},} other {Hi,}} {inviter} invited you",
      ),
    ).toEqual(["hasName: select", "inviter: plain", "name: plain"]);
    expect(argumentList("{count, number} of {max}")).toEqual([
      "count: number",
      "max: plain",
    ]);
    expect(() => messageArguments("}{name}")).toThrow();
    expect(() => messageArguments("Use '{name}'")).toThrow();
  });

  it("T-37 the server translator requires a message's variables", () => {
    const t = translator("en", "common");
    // Never called: the type check fails on the call inside, and if it ever
    // stops failing, this directive is unused and fails the type check itself.
    const withoutVariables = () =>
      // @ts-expect-error `notifications` needs `hotkey`.
      t("notifications");

    expect(withoutVariables).toBeTypeOf("function");
    expect(t("notifications", { hotkey: "F8" })).toBe("Notifications (F8)");
  });
});
