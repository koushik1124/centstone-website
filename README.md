# Centstone Services

**[Live website](https://centstone-website.vercel.app/)**

A staffing website for employers deciding how to hire and candidates looking for work. The site brings service comparisons, nine industry guides, job search and recruiter contact into 22 public pages, with a custom 404 page for missing routes.

![Centstone homepage with Hire Talent and Find Jobs actions beside a healthcare professional](docs/screenshots/homepage.webp)

## Run locally

Use **Node.js 24** and npm. Verification used Node.js 24.21.0 and npm 12.2.3. The tests import TypeScript directly.

Run from the repository root.

```sh
npm ci
npm run dev -- --port 3010
```

Open [localhost:3010](http://localhost:3010/). On Windows, use `npm.cmd` in place of `npm` if PowerShell blocks the npm script.

**You can explore the site and run the tests without credentials.** The forms need server-side configuration to send email. No database, Docker setup or external job feed is required.

Stop the development server before starting a production preview.

```sh
npm run build
npm run start -- --port 3010
```

## What changed and why

Two tasks on the original site required visitors to find another path after choosing an action. The third change is a design choice.

- **Resume submission.** Upload Your Resume led to an informational Job Seekers page. A separate resume form was available on Careers. The new Submit Resume action opens the same local dialog wherever it appears.
- **Employer inquiries.** Share Your Requirements led to the Employers page without a visible requirements form. Employers can now describe a role and their hiring needs directly on the site.
- **Content and visual differentiation.** Repeated image-and-text layouts made some pages feel similar. We chose distinct industry photography, role examples and hiring guidance to make each page easier to recognize and compare. This was an editorial judgment.

## Two ways to explore the site

### Employers

Choose **Hire Talent** to go directly to the employer inquiry section on the homepage (`/#inquiry`). To compare hiring models, open **Services**. At `/services#hiring-selector`, three questions about duration, hiring goals and evaluation lead to a recommendation without collecting personal details. **Share requirements** carries a suggested model into the inquiry so employers can focus on the role.

![The hiring model selector with Temporary project selected for the first question](docs/screenshots/hiring-model.webp)

### Job seekers

**Find Jobs** opens `/careers`. Choose **Explore Open Positions** to search for words in job titles and filter by city or state and employment type. Filters reset the list to page one. Pagination retains the filters and moves focus to the updated result count.

Select **Bethel, AK** to see three matches. **View details → Share your resume** opens an editable form with the industry and preferred role filled in, including the location. **Submit Resume** also works without a listing.

![Three permanent positions in Bethel, Alaska, with the location filter applied](docs/screenshots/careers.webp)

[The local snapshot](src/content/careers.json) contains 24 selected healthcare listings dated December 28, 2026, with eight results per page. There is no live CEIPAL connection, scraping or automatic refresh. IDs are local. To update the selection, replace the approved records and snapshot date together, then review the [search tests](tests/unit/job-search.test.mjs). The homepage figures are company-published figures, independent of this list.

Sharing a resume expresses interest. It does not submit a formal application or reserve a vacancy. Candidates should confirm availability and application steps with a recruiter.

## Design and accessibility

The homepage keeps **Hire Talent** and **Find Jobs** stationary as the photography changes. **Why Centstone** switches between employer and candidate benefits in the same space, preserving the reader’s scroll position and keyboard focus.

![Why Centstone showing job seeker benefits and the control to return to the employer view](docs/screenshots/why-centstone.webp)

A shared industry layout makes roles and hiring considerations easy to compare. Sector-specific photography, copy and FAQs help visitors assess fit. The industry explorer works with pointer, keyboard and touch input.

![Healthcare industry page with staffing guidance and a clinical team discussion](docs/screenshots/healthcare.webp)

Mobile layouts stack filters, collapse navigation and use a dedicated hero crop. A skip link, visible focus, labeled fields, announced errors and dialog focus return support keyboard navigation.

![Mobile homepage showing the compact header and both audience actions](docs/screenshots/mobile.webp)

Reduced-motion preferences suppress hero rotation and page transitions. The rotating hero has no manual pause control. The checks below do not establish full accessibility compliance.

## Technology and structure

| Area | Implementation |
| --- | --- |
| Rendering | Next.js 16.5.3 App Router, React 19.3.1 and strict TypeScript 5.9.3 |
| Presentation | Tailwind CSS 4.3.5, custom CSS, CSS Modules and locally bundled Manrope Variable |
| Interaction | React state, CSS transitions and the Web Animations API for page transitions |
| Server | Next.js Route Handlers on Node.js and the Resend SDK |
| Attachments | PDF checks and DOCX archive and XML validation with yauzl and saxes |
| Verification | TypeScript, ESLint and the Node.js test runner |

| Path | Responsibility |
| --- | --- |
| [src/app](src/app) | Routes, layouts, page styles, dynamic service and industry templates, and the custom 404 |
| [src/app/api](src/app/api) | Employer inquiry and resume POST endpoints |
| [src/components](src/components) | Shared navigation, hero, audience controls, forms and hiring tools |
| [src/content](src/content) | Industry and service copy, office details, navigation, homepage data and job snapshot |
| [src/lib](src/lib) | Search, hiring recommendations, validation, attachment checks and email delivery |
| [public/centstone](public/centstone) | Brand assets, client images and photography |
| [tests/unit](tests/unit) | Hiring, search and API tests with mocked email delivery |

## Environment and external services

For email delivery, copy [.env.example](.env.example) to `.env.local` at the project root unless it already exists. Set these server-side values and restart Next.js. Never commit credentials or use a `NEXT_PUBLIC_` prefix for secrets.

| Variable | Required for | Value |
| --- | --- | --- |
| `RESEND_API_KEY` | Both forms | Server-side Resend API key |
| `INQUIRY_FROM` | Both forms | Sender authorized in Resend, either a mailbox or a display name with a mailbox in angle brackets |
| `INQUIRY_TO` | Employer inquiries | One recipient mailbox for hiring requests |
| `RESUME_TO` | Resume submissions | One recipient mailbox authorized to receive candidate details and attachments. There is no fallback to `INQUIRY_TO`. |
| `ALLOWED_ORIGIN` | Optional | Comma-separated HTTP or HTTPS origins. Leave blank for same-origin checks. Include the scheme and port when specifying a local origin. |

For example, `http://localhost:3010,http://127.0.0.1:3010` permits both local origins. A different port is a different origin. If a browser submission returns HTTP 403, compare its Origin header with the effective server configuration.

### Resend delivery

- [POST /api/inquiries](src/app/api/inquiries/route.ts) accepts JSON with a work email, role, hiring needs and an optional hiring model.
- [POST /api/resumes](src/app/api/resumes/route.ts) accepts multipart form data with candidate details, consent and one PDF or DOCX up to 4 MB. The server validates the attachment before emailing it.

Both handlers validate input, check browser origins, reject honeypot submissions, rate-limit requests and use idempotency keys for retries. A valid request with missing delivery configuration returns HTTP 503. A provider failure returns HTTP 502. A successful response means Resend accepted the message. Inbox delivery is not tracked.

**Testing with credentials can send real email.** Use controlled test inboxes and synthetic data. The unit tests mock delivery and do not need a Resend key.

Privacy Policy, Terms and Conditions and Unsubscribe are internal pages. The policy and terms are demonstration drafts pending owner approval. On the Unsubscribe page, **Draft unsubscribe email** opens a prefilled message for visitors to review and send manually. It does not change a mailing list automatically. Google Maps links open an external service. Email and telephone links use the visitor’s device.

## Verification

Run the checks sequentially from the repository root.

```sh
npm run typecheck
npm run lint
npm run test:unit
npm run build
```

Type checking, linting and the production build passed. **42 unit tests passed** across hiring recommendations, job filtering and pagination, inquiry handling and resume processing.

Local Chrome checks with Playwright covered all 22 public pages and the custom 404 on desktop, tablet and mobile. They included footer navigation, keyboard use, reduced motion, browser history and form checks with mocked responses. Playwright is not installed by `npm ci`.

See [third-party notices](THIRD_PARTY_NOTICES.md) for asset attribution and bundled font licensing.

## Operational limits

- Both forms require a Node.js server. A static-only export cannot deliver submissions.
- Rate limits are per process and per endpoint, with five requests per IP in ten minutes. Restarts reset counters, and instances do not share them. Review proxy headers and shared rate limiting before public use.
- The application has no candidate database. Resend and the recipient mailbox handle submitted data. Confirm recipient access and retention practices before accepting real resumes.
- [Root metadata](src/app/layout.tsx) currently requests `noindex, nofollow`. Review that setting before a public launch.
