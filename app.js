import {
  createDefaultNdaData,
  renderFullMarkdown,
  renderDocumentHtml,
  buildStandaloneHtmlDocument,
  sanitizeFilename,
} from "./src/nda-generator.js";

const FALLBACK_STANDARD_TERMS = `# Standard Terms

1. **Introduction**. This Mutual Non-Disclosure Agreement (which incorporates these Standard Terms and the Cover Page (defined below)) (“**MNDA**”) allows each party (“**Disclosing Party**”) to disclose or make available information in connection with the <span class="coverpage_link">Purpose</span> which (1) the Disclosing Party identifies to the receiving party (“**Receiving Party**”) as “confidential”, “proprietary”, or the like or (2) should be reasonably understood as confidential or proprietary due to its nature and the circumstances of its disclosure (“**Confidential Information**”). Each party’s Confidential Information also includes the existence and status of the parties’ discussions and information on the Cover Page. Confidential Information includes technical or business information, product designs or roadmaps, requirements, pricing, security and compliance documentation, technology, inventions and know-how. To use this MNDA, the parties must complete and sign a cover page incorporating these Standard Terms (“**Cover Page**”). Each party is identified on the Cover Page and capitalized terms have the meanings given herein or on the Cover Page.

2. **Use and Protection of Confidential Information**. The Receiving Party shall: (a) use Confidential Information solely for the <span class="coverpage_link">Purpose</span>; (b) not disclose Confidential Information to third parties without the Disclosing Party’s prior written approval, except that the Receiving Party may disclose Confidential Information to its employees, agents, advisors, contractors and other representatives having a reasonable need to know for the <span class="coverpage_link">Purpose</span>, provided these representatives are bound by confidentiality obligations no less protective of the Disclosing Party than the applicable terms in this MNDA and the Receiving Party remains responsible for their compliance with this MNDA; and (c) protect Confidential Information using at least the same protections the Receiving Party uses for its own similar information but no less than a reasonable standard of care.

3. **Exceptions**. The Receiving Party’s obligations in this MNDA do not apply to information that it can demonstrate: (a) is or becomes publicly available through no fault of the Receiving Party; (b) it rightfully knew or possessed prior to receipt from the Disclosing Party without confidentiality restrictions; (c) it rightfully obtained from a third party without confidentiality restrictions; or (d) it independently developed without using or referencing the Confidential Information.

4. **Disclosures Required by Law**. The Receiving Party may disclose Confidential Information to the extent required by law, regulation or regulatory authority, subpoena or court order, provided (to the extent legally permitted) it provides the Disclosing Party reasonable advance notice of the required disclosure and reasonably cooperates, at the Disclosing Party’s expense, with the Disclosing Party’s efforts to obtain confidential treatment for the Confidential Information.

5. **Term and Termination**. This MNDA commences on the <span class="coverpage_link">Effective Date</span> and expires at the end of the <span class="coverpage_link">MNDA Term</span>. Either party may terminate this MNDA for any or no reason upon written notice to the other party. The Receiving Party’s obligations relating to Confidential Information will survive for the <span class="coverpage_link">Term of Confidentiality</span>, despite any expiration or termination of this MNDA.

6. **Return or Destruction of Confidential Information**. Upon expiration or termination of this MNDA or upon the Disclosing Party’s earlier request, the Receiving Party will: (a) cease using Confidential Information; (b) promptly after the Disclosing Party’s written request, destroy all Confidential Information in the Receiving Party’s possession or control or return it to the Disclosing Party; and (c) if requested by the Disclosing Party, confirm its compliance with these obligations in writing. As an exception to subsection (b), the Receiving Party may retain Confidential Information in accordance with its standard backup or record retention policies or as required by law, but the terms of this MNDA will continue to apply to the retained Confidential Information.

7. **Proprietary Rights**. The Disclosing Party retains all of its intellectual property and other rights in its Confidential Information and its disclosure to the Receiving Party grants no license under such rights.

8. **Disclaimer**. ALL CONFIDENTIAL INFORMATION IS PROVIDED “AS IS”, WITH ALL FAULTS, AND WITHOUT WARRANTIES, INCLUDING THE IMPLIED WARRANTIES OF TITLE, MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE.

9. **Governing Law and Jurisdiction**. This MNDA and all matters relating hereto are governed by, and construed in accordance with, the laws of the State of <span class="coverpage_link">Governing Law</span>, without regard to the conflict of laws provisions of such <span class="coverpage_link">Governing Law</span>. Any legal suit, action, or proceeding relating to this MNDA must be instituted in the federal or state courts located in <span class="coverpage_link">Jurisdiction</span>. Each party irrevocably submits to the exclusive jurisdiction of such <span class="coverpage_link">Jurisdiction</span> in any such suit, action, or proceeding.

10. **Equitable Relief**. A breach of this MNDA may cause irreparable harm for which monetary damages are an insufficient remedy. Upon a breach of this MNDA, the Disclosing Party is entitled to seek appropriate equitable relief, including an injunction, in addition to its other remedies.

11. **General**. Neither party has an obligation under this MNDA to disclose Confidential Information to the other or proceed with any proposed transaction. Neither party may assign this MNDA without the prior written consent of the other party, except that either party may assign this MNDA in connection with a merger, reorganization, acquisition or other transfer of all or substantially all its assets or voting securities. Any assignment in violation of this Section is null and void. This MNDA will bind and inure to the benefit of each party’s permitted successors and assigns. Waivers must be signed by the waiving party’s authorized representative and cannot be implied from conduct. If any provision of this MNDA is held unenforceable, it will be limited to the minimum extent necessary so the rest of this MNDA remains in effect. This MNDA (including the Cover Page) constitutes the entire agreement of the parties with respect to its subject matter, and supersedes all prior and contemporaneous understandings, agreements, representations, and warranties, whether written or oral, regarding such subject matter. This MNDA may only be amended, modified, waived, or supplemented by an agreement in writing signed by both parties. Notices, requests and approvals under this MNDA must be sent in writing to the email or postal addresses on the Cover Page and are deemed delivered on receipt. This MNDA may be executed in counterparts, including electronic copies, each of which is deemed an original and which together form the same agreement.

Common Paper Mutual Non-Disclosure Agreement [Version 1.0](https://commonpaper.com/standards/mutual-nda/1.0/) free to use under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).`;

let state = createDefaultNdaData();
let standardTermsTemplate = FALLBACK_STANDARD_TERMS;

const form = document.getElementById("nda-form");
const previewContainer = document.getElementById("preview-container");
const completionStatus = document.getElementById("completion-status");

async function loadStandardTerms() {
  try {
    const response = await fetch("./templates/Mutual-NDA.md");
    if (response.ok) {
      standardTermsTemplate = await response.text();
    }
  } catch {
    // Use embedded fallback when opened without HTTP server
  }
}

function populateFormFromState() {
  form.elements.purpose.value = state.purpose;
  form.elements.effectiveDate.value = state.effectiveDate;
  form.elements.mndaTermType.value = state.mndaTermType;
  form.elements.mndaTermYears.value = state.mndaTermYears;
  form.elements.confidentialityTermType.value = state.confidentialityTermType;
  form.elements.confidentialityTermYears.value = state.confidentialityTermYears;
  form.elements.governingLaw.value = state.governingLaw;
  form.elements.jurisdiction.value = state.jurisdiction;
  form.elements.modifications.value = state.modifications;

  for (const prefix of ["p1", "p2"]) {
    const party = prefix === "p1" ? state.party1 : state.party2;
    form.elements[`${prefix}.company`].value = party.company;
    form.elements[`${prefix}.printName`].value = party.printName;
    form.elements[`${prefix}.title`].value = party.title;
    form.elements[`${prefix}.noticeAddress`].value = party.noticeAddress;
    form.elements[`${prefix}.date`].value = party.date;
  }
}

function syncStateFromForm() {
  state = {
    purpose: form.elements.purpose.value,
    effectiveDate: form.elements.effectiveDate.value,
    mndaTermType: form.elements.mndaTermType.value,
    mndaTermYears: form.elements.mndaTermYears.value,
    confidentialityTermType: form.elements.confidentialityTermType.value,
    confidentialityTermYears: form.elements.confidentialityTermYears.value,
    governingLaw: form.elements.governingLaw.value,
    jurisdiction: form.elements.jurisdiction.value,
    modifications: form.elements.modifications.value,
    party1: {
      company: form.elements["p1.company"].value,
      printName: form.elements["p1.printName"].value,
      title: form.elements["p1.title"].value,
      noticeAddress: form.elements["p1.noticeAddress"].value,
      date: form.elements["p1.date"].value,
    },
    party2: {
      company: form.elements["p2.company"].value,
      printName: form.elements["p2.printName"].value,
      title: form.elements["p2.title"].value,
      noticeAddress: form.elements["p2.noticeAddress"].value,
      date: form.elements["p2.date"].value,
    },
  };
}

function updateCompletionStatus() {
  const requiredFields = [
    state.purpose,
    state.effectiveDate,
    state.governingLaw,
    state.jurisdiction,
    state.party1.company,
    state.party1.printName,
    state.party2.company,
    state.party2.printName,
  ];
  const filledCount = requiredFields.filter((v) => (v || "").trim().length > 0).length;
  completionStatus.textContent = `${filledCount} of ${requiredFields.length} key fields filled`;
}

function updateTermInputStates() {
  form.elements.mndaTermYears.disabled = state.mndaTermType === "perpetual";
  form.elements.confidentialityTermYears.disabled =
    state.confidentialityTermType === "perpetuity";
}

function renderPreview() {
  updateTermInputStates();
  previewContainer.innerHTML = renderDocumentHtml(state, standardTermsTemplate);
  updateCompletionStatus();
}

function triggerLocalDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

form.addEventListener("input", () => {
  syncStateFromForm();
  renderPreview();
});

document.getElementById("btn-reset").addEventListener("click", () => {
  state = createDefaultNdaData();
  populateFormFromState();
  renderPreview();
});

document.getElementById("btn-download-md").addEventListener("click", () => {
  const markdown = renderFullMarkdown(state, standardTermsTemplate);
  const filename = sanitizeFilename(state.party1.company, state.party2.company, "md");
  triggerLocalDownload(markdown, filename, "text/markdown;charset=utf-8");
});

document.getElementById("btn-download-html").addEventListener("click", () => {
  const html = buildStandaloneHtmlDocument(state, standardTermsTemplate);
  const filename = sanitizeFilename(state.party1.company, state.party2.company, "html");
  triggerLocalDownload(html, filename, "text/html;charset=utf-8");
});

document.getElementById("btn-print").addEventListener("click", () => {
  window.print();
});

async function init() {
  await loadStandardTerms();
  populateFormFromState();
  renderPreview();
}

init();
