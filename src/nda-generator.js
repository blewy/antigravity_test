/**
 * Mutual NDA Document Generator
 * Renders Common Paper Mutual NDA (Version 1.0) Cover Page and Standard Terms
 * into Markdown and HTML from user-supplied form data.
 */

export const DEFAULT_PURPOSE =
  "Evaluating whether to enter into a business relationship with the other party.";

export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createDefaultNdaData() {
  const today = getTodayIsoDate();
  return {
    purpose: DEFAULT_PURPOSE,
    effectiveDate: today,
    mndaTermType: "expires", // "expires" | "perpetual"
    mndaTermYears: "1",
    confidentialityTermType: "years", // "years" | "perpetuity"
    confidentialityTermYears: "1",
    governingLaw: "",
    jurisdiction: "",
    modifications: "",
    party1: {
      company: "",
      printName: "",
      title: "",
      noticeAddress: "",
      date: today,
    },
    party2: {
      company: "",
      printName: "",
      title: "",
      noticeAddress: "",
      date: today,
    },
  };
}

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatDisplayDate(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate.trim())) {
    return isoDate ? isoDate.trim() : "[Today's date]";
  }
  const [year, month, day] = isoDate.trim().split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatYears(rawYears) {
  const num = Number(rawYears);
  if (!Number.isFinite(num) || num <= 0) return "1 year";
  return num === 1 ? "1 year" : `${num} years`;
}

export function getMndaTermSummary(data) {
  const safeData = data || {};
  if (safeData.mndaTermType === "perpetual") {
    return "until terminated in accordance with the terms of the MNDA";
  }
  return `${formatYears(safeData.mndaTermYears)} from Effective Date`;
}

export function getConfidentialityTermSummary(data) {
  const safeData = data || {};
  if (safeData.confidentialityTermType === "perpetuity") {
    return "in perpetuity";
  }
  return `${formatYears(safeData.confidentialityTermYears)} from Effective Date (and for trade secrets, until no longer a trade secret under applicable laws)`;
}

function valOrPlaceholder(value, placeholder) {
  const trimmed = String(value ?? "").trim();
  return trimmed.length > 0 ? trimmed : placeholder;
}

function escapeMarkdownCell(value) {
  return String(value ?? "")
    .trim()
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ");
}

export function renderCoverPageMarkdown(data) {
  const safeData = data || {};
  const purpose = valOrPlaceholder(safeData.purpose, DEFAULT_PURPOSE);
  const effectiveDate = formatDisplayDate(safeData.effectiveDate);
  const mndaExpiresChecked = safeData.mndaTermType !== "perpetual" ? "x" : " ";
  const mndaPerpetualChecked = safeData.mndaTermType === "perpetual" ? "x" : " ";
  const mndaYears = formatYears(safeData.mndaTermYears);

  const confYearsChecked = safeData.confidentialityTermType !== "perpetuity" ? "x" : " ";
  const confPerpChecked = safeData.confidentialityTermType === "perpetuity" ? "x" : " ";
  const confYears = formatYears(safeData.confidentialityTermYears);

  const governingLaw = valOrPlaceholder(safeData.governingLaw, "[Fill in state]");
  const jurisdiction = valOrPlaceholder(
    safeData.jurisdiction,
    '[Fill in city or county and state, i.e. "courts located in New Castle, DE"]'
  );
  const modifications = String(safeData.modifications ?? "").trim() || "None.";

  const p1 = safeData.party1 || {};
  const p2 = safeData.party2 || {};

  const p1Date = p1.date ? formatDisplayDate(p1.date) : "";
  const p2Date = p2.date ? formatDisplayDate(p2.date) : "";

  return [
    "# Mutual Non-Disclosure Agreement",
    "",
    "## USING THIS MUTUAL NON-DISCLOSURE AGREEMENT",
    "",
    'This Mutual Non-Disclosure Agreement (the "MNDA") consists of: (1) this Cover Page ("**Cover Page**") and (2) the Common Paper Mutual NDA Standard Terms Version 1.0 ("**Standard Terms**") identical to those posted at [commonpaper.com/standards/mutual-nda/1.0](https://commonpaper.com/standards/mutual-nda/1.0). Any modifications of the Standard Terms should be made on the Cover Page, which will control over conflicts with the Standard Terms.',
    "",
    "### Purpose",
    "*How Confidential Information may be used*",
    "",
    purpose,
    "",
    "### Effective Date",
    effectiveDate,
    "",
    "### MNDA Term",
    "*The length of this MNDA*",
    `- [${mndaExpiresChecked}] Expires ${mndaYears} from Effective Date.`,
    `- [${mndaPerpetualChecked}] Continues until terminated in accordance with the terms of the MNDA.`,
    "",
    "### Term of Confidentiality",
    "*How long Confidential Information is protected*",
    `- [${confYearsChecked}] ${confYears} from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.`,
    `- [${confPerpChecked}] In perpetuity.`,
    "",
    "### Governing Law & Jurisdiction",
    `Governing Law: ${governingLaw}`,
    "",
    `Jurisdiction: ${jurisdiction}`,
    "",
    "### MNDA Modifications",
    modifications,
    "",
    "By signing this Cover Page, each party agrees to enter into this MNDA as of the Effective Date.",
    "",
    "| | PARTY 1 | PARTY 2 |",
    "|:--- | :---: | :---: |",
    `| Signature | | |`,
    `| Print Name | ${escapeMarkdownCell(p1.printName)} | ${escapeMarkdownCell(p2.printName)} |`,
    `| Title | ${escapeMarkdownCell(p1.title)} | ${escapeMarkdownCell(p2.title)} |`,
    `| Company | ${escapeMarkdownCell(p1.company)} | ${escapeMarkdownCell(p2.company)} |`,
    `| Notice Address | ${escapeMarkdownCell(p1.noticeAddress)} | ${escapeMarkdownCell(p2.noticeAddress)} |`,
    `| Date | ${escapeMarkdownCell(p1Date)} | ${escapeMarkdownCell(p2Date)} |`,
    "",
    "Common Paper Mutual Non-Disclosure Agreement (Version 1.0) free to use under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).",
  ].join("\n");
}

function getLinkSubstitutions(data) {
  const safeData = data || {};
  return {
    Purpose: valOrPlaceholder(safeData.purpose, DEFAULT_PURPOSE),
    "Effective Date": formatDisplayDate(safeData.effectiveDate),
    "MNDA Term": getMndaTermSummary(safeData),
    "Term of Confidentiality": getConfidentialityTermSummary(safeData),
    "Governing Law": valOrPlaceholder(safeData.governingLaw, "[Governing Law]"),
    Jurisdiction: valOrPlaceholder(safeData.jurisdiction, "[Jurisdiction]"),
  };
}

export function renderStandardTermsMarkdown(data, standardTermsTemplate) {
  const subs = getLinkSubstitutions(data);
  return String(standardTermsTemplate ?? "").replace(
    /<span class="coverpage_link">([^<]+)<\/span>/g,
    (_, key) => subs[key] || key
  );
}

export function renderFullMarkdown(data, standardTermsTemplate) {
  const coverPage = renderCoverPageMarkdown(data);
  const terms = renderStandardTermsMarkdown(data, standardTermsTemplate);
  return `${coverPage}\n\n---\n\n${terms}\n`;
}

function renderFieldSpan(value, placeholder, isFilled) {
  const text = escapeHtml(isFilled ? value : placeholder);
  const cls = isFilled ? "doc-value doc-value--filled" : "doc-value doc-value--placeholder";
  return `<span class="${cls}">${text}</span>`;
}

function renderStandardTermsHtml(data, standardTermsTemplate) {
  const subs = getLinkSubstitutions(data);
  const lines = standardTermsTemplate.split(/\r?\n/);
  const htmlParts = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("# ")) {
      htmlParts.push(`<h2>${escapeHtml(line.slice(2))}</h2>`);
      continue;
    }

    // Escape line first, then restore bold, links, and coverpage_link spans safely
    let formatted = line.replace(
      /<span class="coverpage_link">([^<]+)<\/span>/g,
      (_, key) => `__COVERPAGE_LINK__${key}__END__`
    );
    formatted = escapeHtml(formatted);

    // Bold **text**
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

    // Markdown links [label](url)
    formatted = formatted.replace(
      /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    // Replace coverpage_link tokens with styled spans
    formatted = formatted.replace(/__COVERPAGE_LINK__(.*?)__END__/g, (_, key) => {
      const val = subs[key] || key;
      const isPlaceholder = val.startsWith("[") && val.endsWith("]");
      const cls = isPlaceholder
        ? "doc-link-value doc-link-value--placeholder"
        : "doc-link-value doc-link-value--filled";
      return `<span class="${cls}" title="From Cover Page: ${escapeHtml(key)}">${escapeHtml(val)}</span>`;
    });

    if (/^\d+\.\s/.test(line)) {
      htmlParts.push(`<p class="terms-clause">${formatted}</p>`);
    } else {
      htmlParts.push(`<p class="terms-footer">${formatted}</p>`);
    }
  }

  return htmlParts.join("\n");
}

export function renderDocumentHtml(data, standardTermsTemplate) {
  const safeData = data || {};
  const purposeTrimmed = String(safeData.purpose ?? "").trim();
  const purposeFilled = purposeTrimmed.length > 0;
  const effectiveDateFormatted = formatDisplayDate(safeData.effectiveDate);
  const effectiveDateFilled = Boolean(String(safeData.effectiveDate ?? "").trim());

  const mndaExpiresChecked = safeData.mndaTermType !== "perpetual";
  const mndaYears = formatYears(safeData.mndaTermYears);

  const confYearsChecked = safeData.confidentialityTermType !== "perpetuity";
  const confYears = formatYears(safeData.confidentialityTermYears);

  const govLawTrimmed = String(safeData.governingLaw ?? "").trim();
  const jurisTrimmed = String(safeData.jurisdiction ?? "").trim();
  const modsTrimmed = String(safeData.modifications ?? "").trim();

  const p1 = safeData.party1 || {};
  const p2 = safeData.party2 || {};

  const p1Date = p1.date ? formatDisplayDate(p1.date) : "";
  const p2Date = p2.date ? formatDisplayDate(p2.date) : "";

  const checkbox = (checked) =>
    checked
      ? '<span class="doc-checkbox doc-checkbox--checked" aria-label="Selected">&#9745;</span>'
      : '<span class="doc-checkbox" aria-label="Not selected">&#9744;</span>';

  const cellVal = (val) => {
    const trimmed = (val || "").trim();
    return trimmed ? escapeHtml(trimmed) : '<span class="doc-empty-cell">&mdash;</span>';
  };

  return `
    <article class="nda-document">
      <section class="nda-cover-page">
        <h1>Mutual Non-Disclosure Agreement</h1>
        <h2>Using This Mutual Non-Disclosure Agreement</h2>
        <p class="intro-note">
          This Mutual Non-Disclosure Agreement (the &ldquo;MNDA&rdquo;) consists of: (1) this Cover Page (&ldquo;<strong>Cover Page</strong>&rdquo;) and (2) the Common Paper Mutual NDA Standard Terms Version 1.0 (&ldquo;<strong>Standard Terms</strong>&rdquo;) identical to those posted at
          <a href="https://commonpaper.com/standards/mutual-nda/1.0" target="_blank" rel="noopener noreferrer">commonpaper.com/standards/mutual-nda/1.0</a>.
          Any modifications of the Standard Terms should be made on the Cover Page, which will control over conflicts with the Standard Terms.
        </p>

        <div class="cover-section">
          <h3>Purpose <span class="cover-hint">How Confidential Information may be used</span></h3>
          <p>${renderFieldSpan(purposeTrimmed, DEFAULT_PURPOSE, purposeFilled)}</p>
        </div>

        <div class="cover-section">
          <h3>Effective Date</h3>
          <p>${renderFieldSpan(effectiveDateFormatted, "[Today's date]", effectiveDateFilled)}</p>
        </div>

        <div class="cover-section">
          <h3>MNDA Term <span class="cover-hint">The length of this MNDA</span></h3>
          <ul class="checkbox-list">
            <li>${checkbox(mndaExpiresChecked)} Expires <strong>${escapeHtml(mndaYears)}</strong> from Effective Date.</li>
            <li>${checkbox(!mndaExpiresChecked)} Continues until terminated in accordance with the terms of the MNDA.</li>
          </ul>
        </div>

        <div class="cover-section">
          <h3>Term of Confidentiality <span class="cover-hint">How long Confidential Information is protected</span></h3>
          <ul class="checkbox-list">
            <li>${checkbox(confYearsChecked)} <strong>${escapeHtml(confYears)}</strong> from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.</li>
            <li>${checkbox(!confYearsChecked)} In perpetuity.</li>
          </ul>
        </div>

        <div class="cover-section">
          <h3>Governing Law &amp; Jurisdiction</h3>
          <p><strong>Governing Law:</strong> ${renderFieldSpan(govLawTrimmed, "[Fill in state]", Boolean(govLawTrimmed))}</p>
          <p><strong>Jurisdiction:</strong> ${renderFieldSpan(jurisTrimmed, '[Fill in city or county and state, e.g. "courts located in New Castle, DE"]', Boolean(jurisTrimmed))}</p>
        </div>

        <div class="cover-section">
          <h3>MNDA Modifications</h3>
          <p>${modsTrimmed ? escapeHtml(modsTrimmed).replace(/\r?\n/g, "<br>") : '<span class="doc-value doc-value--placeholder">None.</span>'}</p>
        </div>

        <p class="signing-statement">
          By signing this Cover Page, each party agrees to enter into this MNDA as of the Effective Date.
        </p>

        <table class="signature-table">
          <thead>
            <tr>
              <th></th>
              <th>PARTY 1</th>
              <th>PARTY 2</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="row-label">Signature</td>
              <td class="sig-space"></td>
              <td class="sig-space"></td>
            </tr>
            <tr>
              <td class="row-label">Print Name</td>
              <td>${cellVal(p1.printName)}</td>
              <td>${cellVal(p2.printName)}</td>
            </tr>
            <tr>
              <td class="row-label">Title</td>
              <td>${cellVal(p1.title)}</td>
              <td>${cellVal(p2.title)}</td>
            </tr>
            <tr>
              <td class="row-label">Company</td>
              <td>${cellVal(p1.company)}</td>
              <td>${cellVal(p2.company)}</td>
            </tr>
            <tr>
              <td class="row-label">Notice Address <span class="cover-hint">Email or postal address</span></td>
              <td>${cellVal(p1.noticeAddress)}</td>
              <td>${cellVal(p2.noticeAddress)}</td>
            </tr>
            <tr>
              <td class="row-label">Date</td>
              <td>${cellVal(p1Date)}</td>
              <td>${cellVal(p2Date)}</td>
            </tr>
          </tbody>
        </table>

        <p class="cc-license">
          Common Paper Mutual Non-Disclosure Agreement (Version 1.0) free to use under
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
        </p>
      </section>

      <hr class="doc-divider" />

      <section class="nda-standard-terms">
        ${renderStandardTermsHtml(data, standardTermsTemplate)}
      </section>
    </article>
  `;
}

export function buildStandaloneHtmlDocument(data, standardTermsTemplate) {
  const bodyHtml = renderDocumentHtml(data, standardTermsTemplate);
  const p1 = (data.party1?.company || "").trim();
  const p2 = (data.party2?.company || "").trim();
  const titleSuffix = p1 && p2 ? ` - ${p1} & ${p2}` : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mutual Non-Disclosure Agreement${escapeHtml(titleSuffix)}</title>
  <style>
    body {
      font-family: Georgia, "Times New Roman", serif;
      color: #1a202c;
      background: #ffffff;
      margin: 0;
      padding: 40px 24px;
      line-height: 1.6;
    }
    .nda-document {
      max-width: 800px;
      margin: 0 auto;
    }
    h1 { font-size: 1.75rem; margin-bottom: 0.5rem; border-bottom: 2px solid #1a202c; padding-bottom: 0.4rem; }
    h2 { font-size: 1.15rem; margin-top: 1.5rem; text-transform: uppercase; letter-spacing: 0.03em; }
    h3 { font-size: 1rem; margin: 1.1rem 0 0.25rem; }
    .cover-hint { font-weight: normal; font-style: italic; font-size: 0.85rem; color: #4a5568; margin-left: 0.4rem; }
    .checkbox-list { list-style: none; padding-left: 0; margin: 0.25rem 0; }
    .checkbox-list li { margin: 0.25rem 0; }
    .doc-checkbox { margin-right: 0.4rem; font-size: 1.05rem; }
    .signature-table { width: 100%; border-collapse: collapse; margin: 1.25rem 0; font-family: system-ui, sans-serif; font-size: 0.9rem; }
    .signature-table th, .signature-table td { border: 1px solid #cbd5e0; padding: 0.55rem 0.75rem; text-align: left; }
    .signature-table th { background: #f7fafc; text-align: center; }
    .signature-table .row-label { font-weight: 600; width: 32%; background: #f7fafc; }
    .signature-table .sig-space { height: 2.25rem; }
    .doc-divider { border: 0; border-top: 2px solid #cbd5e0; margin: 2.5rem 0; }
    .terms-clause { text-align: justify; margin: 0.85rem 0; }
    .cc-license, .terms-footer { font-size: 0.85rem; color: #4a5568; margin-top: 1.5rem; }
    a { color: #2b6cb0; }
    @media print {
      body { padding: 0; }
      .doc-divider { page-break-before: always; border: 0; margin: 0; }
    }
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>
`;
}

export function sanitizeFilename(company1, company2, extension) {
  const clean = (s) =>
    String(s ?? "")
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .replace(/-+$/, "");
  const c1 = clean(company1);
  const c2 = clean(company2);
  const parts = ["Mutual-NDA", c1, c2].filter(Boolean);
  return `${parts.join("-")}.${extension}`;
}
