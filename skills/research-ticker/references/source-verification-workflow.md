# Multi-source research execution and quality control

## Contents

- Automatic workflow and source hierarchy
- Access ledger and independence
- Claim verification and conflicts
- Calculation and technical checks
- Adversarial review and freshness
- Mandatory report appendices
- Correction and unavailable-data handling

## Automatic workflow and source hierarchy

Apply section 23 A–K on every ticker or instrument research request, in Hebrew
by default, without asking the user to enable verification. Read the complete
section 23 requirement alongside this implementation guide before researching.
For a comprehensive report, require at least 10 independent, relevant,
successfully accessed information websites. Target 15–20 independent sources
for a standard report and 20–30 or more for complex research. These targets do
not cap additional research when a material gap or contradiction remains.

Plan source coverage around the instrument and its material claims, not just a
list of domains. Prefer in order: regulatory filings; issuer investor relations;
official exchanges; central banks and government institutions; licensed data
providers; established financial news; professional research; other credible
secondary material. Determine whether a provider is licensed rather than claiming
that status without evidence. Social posts, anonymous claims and rumors must
never be the only evidence for a material conclusion.

Carry out collection, cross-verification, recalculation, challenges to the thesis,
a final freshness search, and a structured self-audit before delivering the final
assessment. Keep a source/claim ledger as working evidence. Present the concise
quality findings and corrections, rather than private internal deliberation.

## Access ledger and independence

For each consulted document or data response, record source ID, name, direct URL,
website identity, publisher/controlling organization when known, underlying
provider or original publication, access result, actual access time, publication
date, observation/event date and time, type of information, primary/secondary
classification, supported claims, verification status, and limitations.

Count a page as successfully accessed only when relevant substantive content was
retrieved and actually consulted. A search-result snippet, unvisited URL, citation
copied from another article, 403 response, login wall, failed download, or empty
page is not a successfully consulted source. A usable authorized data-tool
response may support a claim, but do not describe an API call as a website visit
or invent a direct URL that the tool did not supply or that was not verified.
Separate non-web data responses from the required website count.

Maintain these separate counts:

1. Distinct websites successfully consulted: normalize a website's www/mobile,
   locale and service subdomains, redirects and mirrors to the same site. Separate
   sections or URLs of one site count once. Use publisher/site identity and the
   registrable domain where appropriate, including public-suffix boundaries.
2. Qualifying independent websites: the subset with reliable, relevant original
   contributions after provenance and common-provider checks. This is the count
   compared with the minimum of 10, not the number of pages, citations or searches.
3. Consulted primary and secondary source records: count distinct documents or
   datasets actually consulted, classify them by their role in the claim, and
   label the counting unit. These are not independent website counts. Deduplicate
   repeated retrievals of the same document or dataset; identify mirrored copies
   and syndicated copies as the same underlying evidence rather than new originals.

Trace provenance per claim. Two quote sites using one upstream feed are one
independent confirmation of that quote. A wire article reproduced by five sites
is one original story. A regulator filing and an issuer's mirror of that filing
do not independently confirm the same numbers. Several subsidiaries or domains
of one editorial organization do not establish editorial independence merely
through their URLs. An access ledger may retain consulted copies for transparency,
but mark them as non-independent and do not use them to inflate the minimum.

Different original contributions from sites that share one field's provider can
still be useful for other claims. Document the contribution that qualifies each
site; never convert field-specific independence into a blanket endorsement of
the entire website. If provenance cannot be established, label independence
uncertain and exclude it from the confidently independent count. The counts
are an audit of actual work, not a quota to be filled with weak sources.

If fewer than 10 qualifying sites can be accessed, continue targeted attempts
with relevant reliable alternatives. Once available routes cannot resolve the
shortfall, disclose the exact achieved count, target, attempts/access limits and
affected coverage, and finish all verifiable research. Do not fabricate visits,
hold the entire report indefinitely, or ask the user to waive the requirement.

## Claim verification and conflicts

For each material item seek at least two reliable independent confirmations when
possible. Seek three or more for critical, controversial, or conflicting items.
Apply this to current price, volume, capitalization, statements, revenue/earnings,
analyst ratings and targets, institutional ownership, corporate investments,
insider transactions, short interest, breaking news, economic announcements,
earnings dates, corporate actions and historical data.

The evidence ledger should distinguish: corroborated; definitive primary source
only; calculated from disclosed inputs; unresolved conflict; unavailable; and
not applicable. Do not call a calculation an independent source or label every
claim verified just because its source website was accessible. A definitive
primary source may support a claim alone when independent confirmation does not
exist: cite it, explain the single-source limitation, and apply appropriate scope.
For example, a unique issuer filing is not disproved merely because no second
publisher originated its financial statement. A restated or amended authoritative
record must still be considered.

When values disagree, compare instrument/class, source/provider, dates, market
sessions, timezones, reporting periods, fiscal versus calendar year, currencies,
units, accounting rules, adjusted/unadjusted prices, and calculation methods.
Separate a delayed quote from a close or extended-hours quote before declaring
a price conflict. Check earlier filings against amendments and corporate actions.
Record both values and why the selected basis is appropriate. Where a material
disagreement remains, show it and soften or remove the affected conclusion.
Never silently select a value because it supports the preferred thesis.

## Calculation and technical checks

Recalculate important values independently from sourced inputs, using executable
calculation tools when available. Retain units, input sources and dates, formulas,
rounding and the comparison against the reported figure. Repeating the original
number, asking the same provider twice, or merely inspecting its magnitude is
not independent recalculation. If inputs are missing, mark the check incomplete.

Validate percentage changes, market capitalization, valuation ratios, revenue
and earnings growth, margins, risk/reward, position sizing, target upside/downside,
ownership percentages, returns and technical indicators. In particular:

- Use compatible shares outstanding and the correct class/price for capitalization;
  distinguish free float, total shares and diluted weighted-average EPS shares.
- Align numerator and denominator periods for ratios; identify trailing versus
  forward and GAAP versus adjusted earnings. Growth from zero is undefined and
  growth from negative earnings needs explanation, not a misleading normal rate.
- Calculate target upside/downside as (target / matching current price − 1) × 100;
  source and date the analyst target, and identify its horizon.
- Calculate risk/reward as directional reward divided by directional risk; confirm
  the target and stop lie on valid sides of the proposed entry. Size positions
  only with account risk, stop distance, contract multiplier, currency conversion,
  lot/tick requirements and costs as applicable. Do not invent account inputs.
- Check split/dividend adjustments, currency conversions, prices versus total
  returns, and futures contract rolls. Do not adjust a series twice or splice
  incompatible futures observations without disclosing the construction.
- Recompute supported indicators from sufficient actual OHLCV history, including
  warm-up observations, settings, timeframe, completed bars and session conventions.
  Verify candlestick and volume charts against those same observations; trace
  support/resistance to actual price behavior. A missing dataset means the
  corresponding technical check is unavailable, not passed.

Retain the existing ownership calculation, aggregation and correlation rules.
Recheck the company/holder direction, economic versus voting interests, managed
client capital, subsidiaries, commercial partnerships and reported share classes.

## Adversarial review and freshness

For every significant thesis seek supporting and contrary evidence, including
information that could invalidate it. Evaluate alternative explanations,
optimistic/pessimistic assumptions, confirmation and recency bias, reliance on
analyst consensus and misleading correlations. Examine whether the relevant
news predates a price move and may already be reflected in expectations; label
that inference and do not assert that pricing-in has been proven without evidence.
Include the material counterevidence and invalidation conditions in the report.

Before finalizing, search again for newly published material information relevant
to the instrument and unresolved claims. Incorporate substantive updates and
rerun affected checks. Distinguish publication time from the underlying event,
retrieval time from the observation, and current session prices from previous
closes, premarket, after-hours, delayed data, historical statements, quarterly
institutional disclosures and historical analyst estimates. Use known delay
information; never infer real-time status from a recent retrieval alone.

Assess freshness in the context of the market session and data type. An official
close during a market holiday can be the latest quote while still being a
previous close. A newly published news story can describe an old event, and
today's access to a quarterly filing does not make its holdings current.

## Mandatory report appendices

End every report with the source table and research-quality summary below.
Use Hebrew headings and explanatory text by default. Retain clickable citations
near claims in the body as well as this structured appendix.

### Source table

Include only actually accessed and consulted source records. Columns: source
ID/name; direct URL; publication date; data/event timestamp; information obtained;
primary/secondary classification; verification status; known limitations.
Add access time, independence/provider group and website identity where needed
to make deduplication and dates understandable. Display unavailable dates as
"לא פורסם" or "לא זמין". For a consulted non-web dataset without a supplied
direct URL, write "קישור ישיר לא זמין" and identify the response/provider; do
not count it as a visited website. Keep failed attempts separately in limitations,
never in the successful-source table or consulted-source count.

### Final quality-control summary

Include all of these fields, using the ledger rather than guessed totals:

- Independent qualifying websites consulted and actual distinct successful sites;
  state the minimum 10 and standard 15–20 or complex 20–30+ target and any shortfall.
- Primary source count and secondary source count, stating the document/dataset
  counting unit and any duplicates/common origins.
- Material conflicting data, resolutions and remaining disagreements.
- Missing or unavailable information and inapplicable sections.
- Freshness by relevant data category, timestamps, session and known delays.
- Financial calculation verification: passed, partial, failed, unavailable, or
  not applicable, with concise scope, corrections and missing inputs.
- Technical analysis verification with available history/timeframes and chart checks.
- Ownership verification with filing dates, provenance and remaining limitations.
- News verification with original publications, event dates and rumor handling.
- Overall evidence quality: **High / גבוהה**, **Moderate / בינונית**,
  **Low / נמוכה**, or **Insufficient / לא מספקת**, with a brief justification.

Base the quality rating on actual claim coverage, reliability, independence,
agreement and freshness. High requires strong relevant current evidence and no
unresolved material issue undermining the assessment; Moderate reflects usable
evidence with meaningful limitations; Low reflects substantial gaps/staleness
or poor corroboration; Insufficient means evidence cannot support the requested
assessment. Explain scope rather than mechanically grading by website count.
More URLs do not automatically raise quality, and a large source count cannot
compensate for missing critical evidence. Never invent confidence percentages.

## Correction and unavailable-data handling

Audit identity, exchange, currency and session; dates; mathematics and ratios;
indicator sufficiency; chart inputs; support/resistance; original headlines;
dated attributed analyst estimates; verified investments/holders and entity
relationships; evidence versus conclusions; contrary evidence and risk; all
applicable report sections; and unsupported or fabricated material.

Resolve failures by finding additional reliable evidence, recalculating disputed
values, investigating conflicts, correcting errors and removing unsupported
claims. Explain unresolved uncertainty and complete all remaining verifiable
sections. Do not label the whole report verified when only some categories passed.
If a substantive error is discovered after delivery, acknowledge it, provide
the corrected value/claim and evidence, and revise affected conclusions and the
quality summary. Preserve transparency about which earlier conclusion changed.
