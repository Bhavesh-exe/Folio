# Content and evidence

Development notes. Only approved public fields enter the production build. Planned projects are explicitly labeled and make no claims of completed work or measured results.

## Profile

| Field | Value / state |
| --- | --- |
| Name | Bhavesh Soni |
| Role | Third-year B.Tech computer science student; seeking an AI internship |
| Institution | Poornima College of Engineering, Jaipur |
| Focus | Machine learning projects |
| GitHub | https://github.com/Bhavesh-exe (connected username matched 2026-12-24, public reachability pending) |
| Email / LinkedIn / resume | Unconfirmed; omit |
| Domain | bhavesh.page proposed; ownership and availability unverified |

Hero: “Bhavesh Soni” and “Box, box. I've got an idea”

The About section in `index.html` contains Bhavesh’s pit wall story, third-year B.Tech details and AI internship question. Review the year when updating the portfolio.

One call I changed: omit until there is a real example. Ask which wrong prediction changed a decision; write 45–75 words covering original assumption, surprising evidence and change, linked to the project.

## Public planned projects

Bhavesh explicitly approved three publicly visible concepts: SessionShift, ReCut and Aftermath. Label each **Planned**. Interactions are illustrative only; do not imply a working demo, measured result, completed implementation or evidence. Omit project links and results until available and verified. Keep private supporting plans and fixtures outside production output.

## Project record contract

`src/content.ts` exports `publishedProjects`, accepting either a `PlannedProject` with `status: 'planned'`, `published: true`, `slug`, `title`, `summary`, `categories`, `description: string[]`, `stack: string[]`, and optional `first?: boolean`, or the existing completed `Project` record. Validate stable unique slugs and relevant required fields. For completed work, verify claims and links against evidence; hide absent optional fields. Do not invent results or links for plans.

Soft = one clear sentence. Medium = fuller description. Hard = technical detail supported by the record. Planned descriptions must remain prospective and illustrative at every depth.

## Evidence worksheet (one per finished project)

| Public claim or metric | Source path/URL and revision | Split, units, sample size, comparator if applicable | Verified by/date | Publish? |
| --- | --- | --- | --- | --- |
| | | | | |

Check the actual repo, tests, evaluation scripts and output. Confirm the user's contribution when unclear. Qualitative results are valid. Label recorded demonstrations explicitly; never silently replace live results with recordings. Verify links, avoid sensitive data and keep material unresolved claims in draft.
