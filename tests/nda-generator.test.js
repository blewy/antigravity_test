import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_PURPOSE,
  createDefaultNdaData,
  escapeHtml,
  formatDisplayDate,
  getMndaTermSummary,
  getConfidentialityTermSummary,
  renderCoverPageMarkdown,
  renderStandardTermsMarkdown,
  renderFullMarkdown,
  renderDocumentHtml,
  buildStandaloneHtmlDocument,
  sanitizeFilename,
} from "../src/nda-generator.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const standardTermsTemplate = readFileSync(
  resolve(__dirname, "../templates/Mutual-NDA.md"),
  "utf-8"
);

test("createDefaultNdaData returns expected structure and defaults", () => {
  const data = createDefaultNdaData();
  assert.equal(data.purpose, DEFAULT_PURPOSE);
  assert.match(data.effectiveDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(data.mndaTermType, "expires");
  assert.equal(data.mndaTermYears, "1");
  assert.equal(data.confidentialityTermType, "years");
  assert.equal(data.confidentialityTermYears, "1");
  assert.equal(data.party1.company, "");
  assert.equal(data.party2.company, "");
});

test("formatDisplayDate formats ISO dates in UTC", () => {
  assert.equal(formatDisplayDate("2026-12-01"), "December 1, 2026");
  assert.equal(formatDisplayDate(""), "[Today's date]");
  assert.equal(formatDisplayDate("Custom Date"), "Custom Date");
});

test("escapeHtml escapes dangerous characters", () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script> & \'test\''),
    "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;"
  );
});

test("renderCoverPageMarkdown fills in user values and checkboxes", () => {
  const data = {
    purpose: "Exploring a joint AI integration.",
    effectiveDate: "2026-12-01",
    mndaTermType: "perpetual",
    mndaTermYears: "2",
    confidentialityTermType: "years",
    confidentialityTermYears: "3",
    governingLaw: "Delaware",
    jurisdiction: "courts located in New Castle, DE",
    modifications: "Section 6(b) updated to 30 days.",
    party1: {
      company: "Acme Corp",
      printName: "Alice Smith",
      title: "CEO",
      noticeAddress: "legal@acme.com",
      date: "2026-12-01",
    },
    party2: {
      company: "Beta Inc",
      printName: "Bob Jones",
      title: "CTO",
      noticeAddress: "bob@beta.io",
      date: "2026-12-02",
    },
  };

  const md = renderCoverPageMarkdown(data);
  assert.ok(md.includes("Exploring a joint AI integration."));
  assert.ok(md.includes("December 1, 2026"));
  assert.ok(md.includes("- [ ] Expires 2 years from Effective Date."));
  assert.ok(md.includes("- [x] Continues until terminated in accordance with the terms of the MNDA."));
  assert.ok(md.includes("- [x] 3 years from Effective Date"));
  assert.ok(md.includes("- [ ] In perpetuity."));
  assert.ok(md.includes("Governing Law: Delaware"));
  assert.ok(md.includes("Jurisdiction: courts located in New Castle, DE"));
  assert.ok(md.includes("Section 6(b) updated to 30 days."));
  assert.ok(md.includes("| Print Name | Alice Smith | Bob Jones |"));
  assert.ok(md.includes("| Company | Acme Corp | Beta Inc |"));
  assert.ok(md.includes("| Date | December 1, 2026 | December 2, 2026 |"));
});

test("renderStandardTermsMarkdown replaces coverpage_link spans", () => {
  const data = {
    ...createDefaultNdaData(),
    purpose: "Evaluating cloud partnership.",
    effectiveDate: "2026-12-01",
    governingLaw: "California",
    jurisdiction: "courts located in San Francisco, CA",
  };

  const termsMd = renderStandardTermsMarkdown(data, standardTermsTemplate);
  assert.ok(!termsMd.includes('<span class="coverpage_link">'));
  assert.ok(termsMd.includes("Evaluating cloud partnership."));
  assert.ok(termsMd.includes("December 1, 2026"));
  assert.ok(termsMd.includes("State of California"));
  assert.ok(termsMd.includes("courts located in San Francisco, CA"));
});

test("renderFullMarkdown combines Cover Page and Standard Terms", () => {
  const data = createDefaultNdaData();
  const fullMd = renderFullMarkdown(data, standardTermsTemplate);
  assert.ok(fullMd.includes("# Mutual Non-Disclosure Agreement"));
  assert.ok(fullMd.includes("\n---\n"));
  assert.ok(fullMd.includes("# Standard Terms"));
});

test("renderDocumentHtml escapes HTML in user inputs and renders both sections", () => {
  const data = {
    ...createDefaultNdaData(),
    purpose: "<img src=x onerror=alert(1)>",
    governingLaw: "New York",
    jurisdiction: "New York County, NY",
    party1: {
      company: "Acme & Co",
      printName: "Alice",
      title: "VP",
      noticeAddress: "a@acme.com",
      date: "2026-12-01",
    },
    party2: {
      company: "Beta",
      printName: "Bob",
      title: "CEO",
      noticeAddress: "b@beta.com",
      date: "2026-12-01",
    },
  };

  const html = renderDocumentHtml(data, standardTermsTemplate);
  assert.ok(!html.includes("<img src=x"));
  assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(html.includes("Acme &amp; Co"));
  assert.ok(html.includes("New York County, NY"));
  assert.ok(html.includes("Standard Terms"));
});

test("buildStandaloneHtmlDocument produces valid HTML5 document", () => {
  const data = createDefaultNdaData();
  data.party1.company = "Acme";
  data.party2.company = "Beta";
  const doc = buildStandaloneHtmlDocument(data, standardTermsTemplate);
  assert.ok(doc.startsWith("<!DOCTYPE html>"));
  assert.ok(doc.includes("<title>Mutual Non-Disclosure Agreement - Acme &amp; Beta</title>"));
  assert.ok(doc.includes("</html>"));
});

test("sanitizeFilename generates clean filenames", () => {
  assert.equal(sanitizeFilename("Acme Corp.", "Beta, Inc!", "md"), "Mutual-NDA-Acme-Corp-Beta-Inc.md");
  assert.equal(sanitizeFilename("", "", "html"), "Mutual-NDA.html");
});

test("term summaries format singular/plural and perpetual options", () => {
  assert.equal(
    getMndaTermSummary({ mndaTermType: "expires", mndaTermYears: "1" }),
    "1 year from Effective Date"
  );
  assert.equal(
    getMndaTermSummary({ mndaTermType: "expires", mndaTermYears: "3" }),
    "3 years from Effective Date"
  );
  assert.equal(
    getMndaTermSummary({ mndaTermType: "perpetual" }),
    "until terminated in accordance with the terms of the MNDA"
  );
  assert.equal(
    getConfidentialityTermSummary({ confidentialityTermType: "perpetuity" }),
    "in perpetuity"
  );
});

test("handles null, undefined, and empty object inputs gracefully", () => {
  assert.equal(escapeHtml(null), "");
  assert.equal(escapeHtml(undefined), "");
  assert.equal(getMndaTermSummary(null), "1 year from Effective Date");
  assert.equal(
    getConfidentialityTermSummary(undefined),
    "1 year from Effective Date (and for trade secrets, until no longer a trade secret under applicable laws)"
  );

  const md = renderCoverPageMarkdown(null);
  assert.ok(md.includes(DEFAULT_PURPOSE));
  assert.ok(md.includes("[Fill in state]"));

  const html = renderDocumentHtml(undefined, standardTermsTemplate);
  assert.ok(html.includes("Mutual Non-Disclosure Agreement"));
  assert.ok(html.includes("Standard Terms"));
});

test("invalid, zero, or negative years fall back to 1 year", () => {
  for (const badYears of ["0", "-2", "abc", "", null, undefined]) {
    assert.equal(
      getMndaTermSummary({ mndaTermType: "expires", mndaTermYears: badYears }),
      "1 year from Effective Date"
    );
  }
});

test("escapes pipes and newlines in Markdown signature table cells", () => {
  const data = {
    ...createDefaultNdaData(),
    party1: {
      company: "Acme | Holdings\nLLC",
      printName: "Alice\r\nSmith",
      title: "VP | Legal",
      noticeAddress: "legal@acme.com",
      date: "2026-12-01",
    },
  };
  const md = renderCoverPageMarkdown(data);
  assert.ok(md.includes("| Company | Acme \\| Holdings LLC |  |"));
  assert.ok(md.includes("| Print Name | Alice Smith |  |"));
  assert.ok(md.includes("| Title | VP \\| Legal |  |"));
});

test("preserves dollar replacement patterns ($&, $$, $1) in user inputs", () => {
  const data = {
    ...createDefaultNdaData(),
    purpose: "Evaluating $100M $$deal$$ & $& partnership",
    governingLaw: "State $1",
  };
  const termsMd = renderStandardTermsMarkdown(data, standardTermsTemplate);
  assert.ok(termsMd.includes("Evaluating $100M $$deal$$ & $& partnership"));
  assert.ok(termsMd.includes("State of State $1"));

  const html = renderDocumentHtml(data, standardTermsTemplate);
  assert.ok(html.includes("Evaluating $100M $$deal$$ &amp; $&amp; partnership"));
});

test("escapes and formats multiline modifications in HTML", () => {
  const data = {
    ...createDefaultNdaData(),
    modifications: "Line 1 <script>\nLine 2 & more",
  };
  const html = renderDocumentHtml(data, standardTermsTemplate);
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("Line 1 &lt;script&gt;<br>Line 2 &amp; more"));
});

test("sanitizeFilename handles punctuation-only and very long company names", () => {
  assert.equal(sanitizeFilename("!!!", "---", "md"), "Mutual-NDA.md");
  const longName = "A".repeat(80);
  const filename = sanitizeFilename(longName, "Beta", "html");
  assert.equal(filename, `Mutual-NDA-${"A".repeat(40)}-Beta.html`);
});
