# Data and report protocol

## Contents

- Source evidence and timestamps
- Ownership classification and ranking
- Calculations and correlations
- Ownership report tables and map
- Expanded complete report order
- Final verification
- Source transparency and research quality

## Source evidence and timestamps

Use currently accessible primary filings, annual and quarterly reports, issuer
investor relations, official exchanges, and relevant local regulators. For US
ownership, prioritize Forms 13F, Schedules 13D/13G and amendments, Forms 10-K/10-Q,
and proxy beneficial-ownership tables. Supplement disclosed insider transactions
with Forms 3/4/5 where applicable. Use original news releases and dated analyst
publications for other research. Treat aggregators as discovery aids and label
unverified secondary estimates explicitly.

For every ownership position retain:

- Owner's exact legal name and the economic or management relationship.
- Issuer, exchange, security identifier and share class when available.
- Position as-of date, filing/publication date, and source link/accession.
- Share count, reported percentage and its class/denominator/date, or unavailable.
- Disclosed value, currency, units, and measurement date/basis.
- Price and FX sources/timestamps for any estimated current valuation.
- Previous comparable filing and changes, including amendments and corporate actions.

Keep position dates separate from retrieval dates and from current-price estimates.
When disclosures conflict, inspect class, reporting scope, dates, amendments, and
economic versus voting rights. Prefer the relevant amended primary evidence and
explain unresolved differences instead of silently combining conflicting figures.
Do not call missing disclosure proof of no investment.

Consult the official form and jurisdiction guidance when its interpretation is
material. These verified starting points explain the source types; recheck them
when needed rather than treating this package as current legal guidance:

- [SEC Form 13F FAQ](https://www.sec.gov/rules-regulations/staff-guidance/frequently-asked-questions-about-form-13f)
  explains reporting by investment managers, managed-account aggregation, shared
  discretion, security classes, and limits of the reported universe.
- [SEC Investor.gov: Schedules 13D and 13G](https://www.investor.gov/introduction-investing/investing-basics/glossary/schedules-13d-and-13g)
  explains beneficial ownership and voting or investment power.
- [SEC Form 4 and instructions](https://www.sec.gov/about/forms/form4.pdf)
  provides transaction, filing, security-class, and ownership reporting fields.

## Ownership classification and ranking

### Corporate investments: company to investee

Verify the company or its consolidated entities actually holds the disclosed
equity. Include up to five verified publicly traded corporate investees. Label
direct ownership, indirect ownership, an associate, joint venture, or a listed
controlled subsidiary as appropriate. State the intermediate holder and effective
economic interest only when the ownership chain supports that calculation.

Separate private-company investments, unlisted subsidiaries, debt, derivatives,
fund/ETF positions, partnerships, suppliers, and customers from this ranked list.
Their relevance can be discussed separately. Do not replace missing equity
investments with commercial partners or with the personal holdings of an executive.

An asset manager's Form 13F may describe securities managed for clients. Do not
present those positions as the manager's proprietary balance-sheet investments.
Look for issuer financial statements that establish corporate economic ownership;
otherwise label the portfolio as managed client capital outside this list.

Rank by disclosed investment value only when valuation dates and bases are
comparable. Show original currencies. Translate to a common currency only with
a sourced FX rate as of the valuation date. Do not mix cost, carrying value, and
fair value as though they were the same. If comparability or coverage is limited,
state the ranking basis and label it provisional or as the largest verified
disclosed positions, rather than asserting an exhaustive global top five.

### Shareholders: holder to company

Find up to five largest verified disclosed holders across corporations,
institutions, funds, managers, and individuals. Rank by a comparable percentage
of the same class (or share count for that class), showing different dates.
Keep economic ownership and voting control distinct for multiple share classes.
Do not rank different classes together by raw share counts without a verified
conversion/economic-equivalence basis. Do not label a private shareholder with
the ticker of an unrelated listed company or a former parent.

Identify beneficial owner, investment manager, underlying fund, or custodian.
Reconcile a parent's consolidated filing, affiliates, shared-discretion entries,
and constituent funds. Never add an umbrella manager and its funds as separate
nonoverlapping stakes. Label a passive mandate only when documented.
Do not imply that index-fund portfolio management gives an asset manager the
same proprietary economic exposure as a corporate shareholder.

Verify the form's units, class, options/put/call fields, and amendment type.
Do not count derivative-underlying or convertible notional shares as owned
ordinary shares. A 13F by itself does not disclose the complete ownership universe.

### Changes versus transactions

Compare shares only across compatible periods, reporting scopes and classes;
account for splits, conversions, reorganizations, and amendments. Label a change
between snapshots as a net disclosed change over the period. A value increase
alone does not establish buying. Report actual buying/selling dates, prices, and
amounts only if the original transaction disclosure supports them. Distinguish
an insider open-market purchase/sale from grants, exercises, gifts, transfers,
and other transaction codes. Never describe a filing publication as a live trade.

## Calculations and correlations

Label calculations and all inputs. Do not fabricate missing inputs.

- Estimated market value = latest disclosed held shares × latest available price
  of the same security. Adjust documented intervening corporate actions. Label
  this as an estimate assuming the disclosed position remained unchanged; show
  both dates. Do not call it the holder's verified current portfolio value.
- Computed stake = held shares ÷ compatible outstanding shares × 100. Use a
  matching class and time basis; otherwise retain the disclosed percentage or
  say unavailable. Distinguish percentage-point changes from relative changes.
- Net share change = comparable current shares − comparable previous shares.
  Relative change is undefined if the previous count is zero. Identify a new
  disclosed position without asserting its exact purchase date.
- Direct marked exposure to a 1% investee price move is approximately 1% of the
  estimated stake value, assuming unchanged holdings and no hedges. This is an
  exposure illustration, not a prediction of the owner's share-price move or
  accounting income. Separate fair-value treatment from consolidation/equity
  accounting only where reports establish the treatment.
- Calculate historical co-movement from aligned adjusted return series rather
  than the levels of nominal prices. Prefer Pearson correlation of daily log
  returns, using at least 60 common observations for each reported window.
  Report the exact dates, observation count, currency basis, adjustment method,
  sampling frequency, and source. Compare 3-, 6-, and 12-month windows only where
  each has enough data; otherwise mark unavailable. Do not forward-fill closed
  markets or turn missing observations into zero returns. Explain differing
  sessions/timezones, common market factors, instability, and that correlation
  establishes neither causation nor guaranteed same-direction future moves.

For forecasts and opportunities distinguish observed facts from conditional
interpretation. Address earnings spillovers, documented strategic dependence,
ownership concentration, liquidity/free float, and possible shareholder flows.
Quantify an indirect chain only with verified interests, and do not add
overlapping direct and indirect positions twice. Do not infer a price forecast
from ownership alone.

## Ownership report tables and map

Apply all fields in ownership intelligence A–E. For readability, use two tables
per direction with the same rank/ID; strategic notes may follow by that ID.
Show a field as "לא פורסם", "לא זמין", or "לא ניתן לחישוב" as appropriate,
with the reason. Do not fill empty rows to reach five.

### A. Corporate investments

Table 1 columns: rank/ID; company; ticker; exchange; industry/sector; relationship
classification; held shares; ownership percentage and class; disclosed value,
currency and basis; position as-of date; filing date; verified source.

Table 2 columns: same ID; estimated current market value and price timestamp;
change versus prior comparable period; evidence of buying/selling if disclosed;
documented strategic purpose; possible financial impact on the owner; possible
financial impact on the investee; source(s) for these claims.

### B. Shareholders

Table 1 columns: rank/ID; shareholder; verified listed ticker if any;
classification/management versus economic role; held shares and class;
ownership percentage and basis; estimated market value with price timestamp;
position as-of date; filing date; verified source.

Table 2 columns: same ID; net change and comparison dates; actual disclosed
buying/selling with transaction dates or "לא פורסם"; amendment/corporate-action
notes; verified source. State remaining coverage and possible overlapping stakes.

### C. Ownership map

Use a compact rendered Mermaid `flowchart TB` with the analyzed company as the
central node, verified shareholders above, and verified investees below. Arrows
always run from owner to owned entity. Label edges with disclosed ownership
percentages and share-class basis; use "לא פורסם" if a verified equity stake's
percentage is unavailable. Add concise verified financial/strategic labels and
source IDs keyed to the tables. Keep at most five nodes in any horizontal row;
split into two connected-by-identity panels if necessary for readability.

Show only verified edges. Keep commercial relationships separately labeled
and do not draw them as ownership arrows. If only one relationship exists, use
a compact ownership table instead of a sparse diagram; if rendering is
unavailable, provide a directional owner/owned/percentage/source table. Explain
that limitation. If fewer than five verified positions exist, map only those.

### D. Opportunities, correlations, and exposure

Use a related-company comparison table where useful: company/ticker; verified
exposure; conditional opportunity; historical return correlation/window/sample;
earnings sensitivity; documented strategic dependency; concentration/liquidity
risk; conditions that would invalidate the interpretation. Include possible
effects of a major holder increasing or reducing its stake, without presenting
an unreported transaction as fact or assuming all related prices move together.

### E. Verification limits

State the latest position dates, filing delays, valuation assumptions, source
coverage, unverified ranking, and unavailable fields. Separate "no verified
disclosure located" from "verified zero position". Apply the full module to
company equities; for an inapplicable asset, briefly explain the structural
reason and provide its relevant holdings/tokenomics/exposure analysis instead.

## Expanded complete report order

Extend the original report structure by inserting the ownership module before
the final assessment. Preserve all other original categories:

Start the report with the MP Analysis 2001 identity header specified in section
26, including the creator, tagline, motto, actual report preparation date/time,
ticker and relevant exchange/venue. Keep that metadata separate from market
observation timestamps. Then provide all applicable categories below; the
branding header does not replace any research or quality-control content.

1. Executive summary with urgent findings and data-quality classification.
2. Latest market data, identity, session, timestamp, and delay status.
3. Actual market and price charts, or the precise availability limitation.
4. Fundamental analysis or the relevant asset-specific replacement.
5. Valuation analysis where applicable, including assumptions.
6. Technical analysis and supported timeframe/indicator table.
7. Support, resistance, confirmation and invalidation levels.
8. Latest news and catalysts with original dates and sources.
9. Analyst ratings/targets, as-of dates, and coverage where applicable.
10. Institutional activity, insiders, options/short data, and sentiment.
11. Macroeconomic context and the relevant market benchmarks.
12. Competitor/sector or comparable-instrument table.
13. Upcoming confirmed events, timezones, and estimated dates labeled as such.
14. Bullish, bearish, and neutral conditional scenarios.
15. Potential trading setups with evidence, risk/reward, and invalidation.
16. Risk management and position sizing only when inputs are available.
17. Corporate investments (ownership A).
18. Major disclosed shareholders (ownership B).
19. Directed ownership relationship map (ownership C).
20. Related investment opportunities, correlation and exposures (ownership D).
21. Ownership verification and coverage limits (ownership E).
22. Final professional assessment covering all specification section 19 points.
23. Structured table of actually consulted sources with source name, direct URL,
    publication date, data timestamp, information obtained, primary/secondary
    classification, verification status and known limitations (section 23 H).
24. Final research-quality summary: actual independent website and primary/secondary
    source counts, conflicts, unavailable information, freshness, financial,
    technical, ownership and news verification, and evidence quality (section 23 I).

For an explicit focused request, honor its scope. For a bare ticker, cover every
applicable category without asking the user to select modules. Consolidate
irrelevant categories briefly instead of applying stock metrics to other assets.

## Final verification

Before delivering, verify issuer/ticker/class; observation versus filing dates;
currency and value units; prices and split adjustments; source links; the two
ownership directions and aggregation; disclosed versus estimated values;
correlation inputs; and that every ownership field has evidence or a clear gap.
Keep claims of data availability limited to capabilities actually used.

Complete section 23's entire research and structured self-audit before presenting
item 22's final professional assessment. Apply its hierarchy, access/independence
checks, claim corroboration, adversarial review, recalculation, freshness search
and correction rules to every asset type, not just corporate ownership.

## Source transparency and research quality

Use the advanced research and self-audit requirement and source verification
workflow linked from SKILL.md. They extend the original 21 research sections and
ownership section 22 without replacing any applicable category.

Require at least 10 independent, relevant, successfully consulted websites for a
comprehensive report; target 15–20 independent sources for standard research and
20–30 or more for complex research. Count sources from actual access records,
deduplicate websites, syndicated copies, mirrors and shared-provider evidence,
and disclose any shortfall rather than lowering quality to meet a quota.

Keep the source table and final quality summary in every research report,
including a focused report, with scope-appropriate unavailable/not-applicable
statuses. The website minimum applies to comprehensive reports; a user-specified
focused scope still requires the entire verification workflow for its material
claims, honest source counts and explicit coverage limits. Never infer that a
narrow scope or a high source count means unsupported facts are verified.
