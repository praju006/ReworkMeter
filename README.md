# Cutline
Plan the cost of an AI video shot and negotiate revisions using actual production history. The original ReworkMeter URL and local storage key remain compatible.

**Try Client feedback → Try sample feedback → Fit current fee.** The opening shot and end card cost $100 (including a rejected take) and $80 in their most recent rounds. With $90 left, keep the end card change in scope or propose $150 extra for both. Preview and download both alternatives. Exact title matching is local, with editable costs and manual fallback. Matching does not interpret contracts. The fit button walks in priority order and skips edits that exceed remaining budget.

**Try Model picker.** Compare video generation plus review time using [Runway API pricing](https://docs.dev.runwayml.com/guides/pricing/). Adjust the attempt counts to see when the cheaper API loses its advantage. Rates are a snapshot, not live quotes. Gen-4 Turbo plans use conservative 5 or 10 second clips. No generation requests are sent.

[Open the interactive demo](https://praju006.github.io/ReworkMeter/) · [Sample CSV](sample.csv)

Select **Explore dashboard** to open the studio. Select **Quote builder**. Try moving the revision cost from $90 to $150. Watch the required fee change, then draft a client quote. No account required.

![Interactive introduction](home.png)

![ReworkMeter with illustrative production data](preview.png)

## Decision
Start with fixed-fee, 2–10 person creative studios producing AI video adverts across multiple tools. The buyer is the producer who must decide whether to include a new revision at the current fee. A completed project can have dozens of attempts, but only a few accepted shots. A producer can test the tool using an old job without sending any footage or client data to a vendor.

## Opportunity screen
Each score is a judgment from 1 to 5, not a measured market statistic. Weights are demand 25%, competitor gap 20%, global reach 15%, monetization 15%, originality 10%, MVP feasibility 15%. The final score is the weighted mean times 20.

|Rank|Idea|Demand|Gap|Reach|Revenue|Originality|Build|/100|
|---|---|---|---|---|---|---|---|---|
|1|ReworkMeter|5|4|5|4|3|5|89|
|2|ScopeLock|5|3|5|4|3|4|82|
|3|MetricReceipt|5|2|5|5|2|3|76|
|4|FailureCapsule|4|3|5|4|3|2|71|
|5|HandoffCheck|4|2|5|2|3|4|67|

- ScopeLock has a useful agency sign-off angle, but [QA Wolf](https://www.qawolf.com/changelog/test-recording) and [Playwright](https://playwright.dev/docs/codegen) already record interactions. Maintaining selectors, authenticated states and test fixtures across customer sites raises onboarding cost.
- [Cube](https://cube.dev/articles/ai-agents-for-data-analysis) already governs metrics for agents. A verifiable receipt might help analysts, but requires trustworthy access to warehouse snapshots and lineage.
- [Capsule](https://github.com/capsule-R/capsule) targets agent replay. [LangSmith](https://docs.langchain.com/langsmith/manage-datasets) handles dataset construction. Failure-preserving minimization is interesting but hard to verify once secrets and external state are removed.
- [AI Project Checkpoint](https://github.com/ted0103/ai-project-checkpoint) and [Agent Context Doctor](https://github.com/lamguo/agent-context-doctor) cover parts of HandoffCheck. A check of actual completed behavior would help, but free repository tooling puts pressure on a standalone subscription.

## Evidence and limits
[A filmmaker's pricing question](https://www.reddit.com/r/aifilmmaking/comments/1yvuvuf/how_do_you_price_ai_video_work_for_clients_my/), [a retry cost discussion](https://www.reddit.com/r/generativeAI/comments/1wkerxb) and [a videographer's difficulty explaining costs](https://www.reddit.com/r/videography/comments/1q2cuux) show recurring pain. These public anecdotes do not establish market size or willingness to pay.

[Magic Hour](https://magichour.ai/blog/cost-per-accepted-ai-video) already explains cost per accepted video. [KreatorFlow](https://kreatorflow.ai/solutions/agencies) publishes studio generation costs. [Cluvion](https://www.cluvion.com/ai-video-cost-calculator) estimates team costs, margin and extra revision rounds. [Productive](https://productive.io/profitability/) monitors agency profitability. [Blur Studio](https://www.blurstudio.ai/knowledge/track-ai-spend-by-client) describes a spreadsheet workflow.

The opportunity is integrating these steps for a very small team. A change request arrives, the producer reopens an accepted deliverable, applies actual costs across tools and gets a client draft with the fee needed to hit target margin. A spreadsheet can reproduce this. The bet is faster review, fewer omitted costs and less private information copied into quotes. Generic AI cost tracking alone is weak differentiation.

## Workflow and implementation
1. Create a project with contract fee, currency and target margin. Use one two-decimal currency per project.
2. Import sample.csv formatted events or log manually. Use stable event IDs. The last row for the highest round of each case-insensitive deliverable title determines its current status.
3. Inspect rejected effort and production cost per accepted title. Pending costs are included, so the ratio is provisional until close. Marking a new round as Review reopens a title without erasing costs.
4. Enter the expected incremental cost or reuse the highest numbered round. Review the fee required, then edit and copy the client draft. No external communication is automatic.

Data path: manual input or CSV → validation and duplicate detection → event ledger in browser localStorage → deterministic calculation → dashboard and draft. No model keys, tracking scripts or uploads. Storage is local to this browser and origin, with no team sync or server backup. Do not put secrets in the ledger. Export is a cost ledger, not a full project backup.

Cost is credits times price per thousand divided by 1,000, plus review and correction minutes at a loaded hourly rate, plus allocated extras. Each category rounds to cents per event. Minimum extra fee is max(0, ceil((incurred cost + proposed cost)/(1 − target margin)) − contract fee), with the ceiling taken in cents. This preserves blended project margin and may recover prior overruns. It is a scope negotiation aid, not a contract entitlement.

## Demo and falsification
Sample, not a customer result. Six events, three accepted shots, $140 credits, $85 review, $155 correction and $10 other = $390 total, $130 per accepted shot. The $120 rejected subset is already counted. At $800 and 40% margin, the ceiling is $480. The next $90 fits. A $150 round leaves 32.5% margin and requires $100 extra for 40%. Edit T06 to Review. The denominator falls to two and cost per acceptance rises to $195. Re-import the same CSV to check duplicate blocking.

Pilot with ten producers. Request redacted prior-job data and compare against their actual spreadsheets. Measure time to answer a revision request, unexplained discrepancies, and input effort. Continue if seven reconcile an old job within 5% after aligning rates, five use the app for a second job, and three agree to pay $19/month. If logging takes longer than their workaround, prioritize one native credit export adapter. Stop if the job-level decision does not affect pricing.

Pricing hypotheses: one free project, $19/month solo for recurring use and editable templates, $59/month studio for shared workspaces and approval history. Paid features are roadmap only. No transaction fee. Recruit through video production communities and a free accepted-cost worksheet.

## Run
Open index.html, or use Node 22 and run node serve.cjs from this directory, then visit http://127.0.0.1:4570. Edit layout.txt or engine.js and run node build.cjs. Run node test.cjs for calculations. For browser tests, install playwright-core and Edge and run node browser.cjs while the local server is running.

## Clients and invoicing
Open Clients → Onboard client. Paste labeled lines such as Client, Email, Project and Budget, then review the contact, currency and payment terms. Matching emails reuse a contact. Cutline drafts a kickoff message, calculates due dates, and tracks balances per currency. Link existing projects from Invoices before billing. Choose Invoice selection for the complete project including selected edits or Invoice revision for the additional fee only. Confirm the amount, save, then print or save PDF. Record payments that have actually arrived. Download a calendar reminder or copy a reminder draft for the remaining balance.

All data stays in this browser. No automatic mail, accounting sync, payment processing or tax calculations. Calendar files need to be imported into a calendar. The ledger CSV does not back up CRM or invoice data. Save invoice PDFs separately. Use one tab when editing. Run node crm-test.cjs with the same setup as browser.cjs for synthetic intake, payment and PDF checks.

## Payment and delivery
Add an invoice-specific Stripe Payment Link in Invoices. Check the destination and amount in Stripe first. The app adds a client reference to the hosted URL. Payment is verified manually by the studio. Partial payments unlink the old URL in Cutline, but previously sent links must be deactivated in Stripe. The public app opens an email draft in the device email app. A separately hosted owner workspace uses Gmail with consent. Export invoice files contain client data and should be treated as private. Import creates an invoice project with no production history.
