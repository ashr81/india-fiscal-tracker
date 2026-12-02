# India Fiscal Tracker

A static web app for exploring Indian government revenue receipts, expenditure, gross fiscal deficits, and outstanding debt. It includes national and state dashboards, interactive trends, rankings, receipts and financing breakdowns, interest categories, CSV exports, and source notes.

## Run locally

Open `index.html` in a modern browser. All chart data and assets are included. Links that preserve the current dashboard view are available when hosted.

## Publish on GitHub Pages

Place the contents of this folder at the root of a GitHub repository. In **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/ (root)**. Share the Pages URL shown after deployment. For public hosting on the GitHub Free plan, use a public repository.

## Update the data

`data.js` is the versioned dataset. Each geography contains fiscal-year records keyed by starting year (`y`). Amounts are in ₹ crore. Missing figures are omitted or set to `null`. Use the dashboard's **Sources & notes** view for definitions and official tables. When adding an official fiscal release, verify the figures, update the year-specific estimate labels in `app.js` and the coverage notes in `index.html`, and commit the dataset and source changes together.

The browser loads the summary dataset when it opens a data view and requests the larger breakdown dataset only on the Receipts & interest view. Both are bundled with each deployment, and the app shows a retry control if either file cannot load. It needs no database, runtime connection to GitHub's API, build step, or account sign-in.

## Sources and disclaimer

The dataset uses publicly available Reserve Bank of India statistics. State figures come from [State Finances: A Study of Budgets of 2025–26](https://www.rbi.org.in/Scripts/AnnualPublications.aspx?head=State+Finances+%3A+A+Study+of+Budgets), Statements 2, 3, 4, 13, 17, 19 and 20. All India figures come from the RBI Handbook, July 2026. See [Table 99 for receipts, disbursements and interest](https://www.rbi.org.in/scriptS/PublicationsView.aspx?id=23924), [Table 98 for the deficit](https://www.rbi.org.in/SCRIPTs/PublicationsView.aspx?id=23923), [Table 239 for the deficit-to-GDP ratio](https://www.rbi.org.in/SCRIPTs/PublicationsView.aspx?id=24064), [Table 106 for combined liabilities](https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23931), and [Table 240 for the debt-to-GDP ratio](https://www.rbi.org.in/SCRIPTs/PublicationsView.aspx?id=24065). The [RBI website policy](https://rbi.org.in/scripts/Disclaimer.aspx) sets out the source’s reuse terms.

The 2 December 2026 audit compared 2,074 dataset entries, including missing-value markers, against the cited RBI tables and found no mismatches. It checked the existing releases. Use [CAG State Accounts](https://www.cag.gov.in/en/state-accounts-report) for audited state actuals and monthly indicators, [Union Budget](https://www.indiabudget.gov.in/) and [CGA Monthly Accounts](https://cga.gov.in/MonthDashboardReport/Published/list.aspx) for central government data, and [PRS State Budgets](https://prsindia.org/budgets/states) to find newer state budget analyses.

This independent project is provided as is for education and general information, without any guarantee of accuracy, completeness, or timeliness. The RBI and the Government of India do not sponsor or endorse it. Figures may be revised, and the app may contain errors or omissions. It does not provide legal, financial, investment or tax advice. Verify figures against the original publications before relying on them. To the extent permitted by applicable law, the publishers disclaim liability for losses arising from use of or reliance on the dashboard.

The app has no accounts or personal-data forms. Google Analytics uses cookies and processes visit and device information only if a visitor enables it in the tracker. The preference can be changed in **Analytics settings**. The hosting provider may process standard connection data.

## Receipts, borrowing and interest

The **Receipts & interest** view reads `details.js`. State and UT detail covers FY 2023–24 through FY 2025–26. All India detail covers FY 2020–21 through FY 2025–26. The export includes a source table URL and unit for every row.

State figures come from RBI State Finances Appendices I–III and Statements 5, 7, 9 and 18. All India details use [RBI Bulletin Table 48](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24501). Year-end security holder shares use [RBI Handbook Table 107](https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23932). Holder shares describe securities outstanding by investor group. Interest payments are reported by debt category where available.

## Visit measurement

The Google tag in `analytics.js` only runs on the live project path after a visitor allows analytics. It sends one explicit page-view event per document load using the tracker’s base URL, with advertising signals disabled. Keep Enhanced Measurement off for this Web stream if only basic visits are needed. It is managed in the GA4 stream settings.
