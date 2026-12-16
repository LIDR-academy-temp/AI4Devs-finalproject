import { describe, expect, it } from "vitest";

import en from "../../src/i18n/en.json";
import es from "../../src/i18n/es.json";

// The Privacy Policy and the Terms of Service have every section their
// checklists ask for, in the same order in both languages (FR-40; design
// decisions 6 and 7 of the T-41 change). What each section says is checked by
// hand against the checklist, in the pull request.

/** Privacy Policy sections: design decision 6, in reading order. */
const PRIVACY_SECTIONS = [
  "whoWeAre", // 1. who we are, contact, notice at collection
  "whatWeCollect", // 2. categories and sources
  "howWeUse", // 3. purposes
  "whoSees", // 4. who sees it inside a group (BR-04, BR-11, BR-12)
  "serviceProviders", // 5. recipients; no sale or sharing
  "googleData", // 6. Google user data and Limited Use
  "cookies", // 7. cookies, Do Not Track, Global Privacy Control
  "retention", // 8. retention (BR-05, backups)
  "yourRights", // 9. rights and how to use them; Shine the Light
  "children", // 10. children (BR-01)
  "security", // 11. security
  "whereStored", // 12. where data is stored
  "changes", // 13. changes
  "contact", // 14. accessibility and contact
];

/** Terms of Service sections: design decision 7, in reading order. */
const TERMS_SECTIONS = [
  "aboutTerms",
  "eligibility",
  "theService",
  "yourAccount",
  "acceptableUse",
  "yourContent",
  "privacy",
  "freeService",
  "liability",
  "ending",
  "changes",
  "governingLaw",
  "contact",
];

type Document = Record<string, Record<string, string>>;

const documents = {
  privacy: { en: en.privacy as Document, es: es.privacy as Document },
  terms: { en: en.terms as Document, es: es.terms as Document },
};

/** Each message of a document, with its key, for the tag checks. */
function messages(document: Document): [string, string][] {
  return Object.entries(document).flatMap(([section, blocks]) =>
    Object.entries(blocks).map(([block, text]): [string, string] => [
      `${section}.${block}`,
      text,
    ]),
  );
}

describe("legal pages", () => {
  it("T-41 the Privacy Policy has every required section in both languages", () => {
    expect(Object.keys(documents.privacy.en)).toEqual(PRIVACY_SECTIONS);
    expect(Object.keys(documents.privacy.es)).toEqual(PRIVACY_SECTIONS);
  });

  it("T-41 the Terms of Service have every required section in both languages", () => {
    expect(Object.keys(documents.terms.en)).toEqual(TERMS_SECTIONS);
    expect(Object.keys(documents.terms.es)).toEqual(TERMS_SECTIONS);
  });

  it("T-41 each section has a heading and its blocks in the same order in both languages", () => {
    for (const { en: english, es: spanish } of Object.values(documents)) {
      for (const [section, blocks] of Object.entries(english)) {
        const keys = Object.keys(blocks);
        expect(keys[0], section).toBe("heading");
        expect(keys.slice(1).length, section).toBeGreaterThan(0);
        for (const key of keys.slice(1))
          expect(key, `${section}.${key}`).toMatch(/^(p|li)\d+$/);
        expect(Object.keys(spanish[section] ?? {}), section).toEqual(keys);
      }
    }
  });

  it("T-41 every email link shows the contact address", () => {
    for (const { en: english, es: spanish } of Object.values(documents)) {
      for (const [key, text] of [...messages(english), ...messages(spanish)]) {
        if (text.includes("<mail>"))
          expect(text, key).toContain("<mail>{email}</mail>");
        else expect(text, key).not.toContain("{email}");
      }
    }
  });
});
