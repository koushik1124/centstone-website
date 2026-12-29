# Centstone Services

[Live website](https://centstone-website.vercel.app/) · [Compare hiring models](https://centstone-website.vercel.app/services#hiring-selector) · [Browse openings](https://centstone-website.vercel.app/careers#open-positions) · [Run locally](#run-locally)

A responsive redesign of Centstone’s staffing website. Employers can describe a vacancy or compare hiring options. Job seekers can filter openings and share a resume for a specific role, all within the same site.

![Centstone homepage with Hire Talent and Find Jobs beside a healthcare professional](docs/screenshots/homepage.webp)

## What changed and why

I reviewed the original site as an employer with a vacancy and as a job seeker looking for an opening. The separate audience links made it easy to get started. The friction came when I tried to send information or decide which service fit my needs.

| What I encountered | Design decision |
| --- | --- |
| **Share your Requirements** took me to employer information. I couldn’t find a form at the destination. | **Hire Talent** jumps directly to a three-field inquiry. Employers who already know what they need can skip the comparison. |
| **Upload Your Resume** led to a general job seeker page. The separate upload form was on Careers. | **Submit Resume** opens a file upload dialog. Starting from a listing also carries the role and location into the form. |
| The hiring descriptions emphasized flexibility, but I had to read several paragraphs to compare options. | Each model uses the same layout for duration and a concrete example. A three-question selector helps visitors who are still deciding. |

## Try both journeys

You can explore both paths without sending anything. **Please use sample details and a sample resume when testing.** Configured forms can send real email.

### Employers

1. Choose [Hire Talent](https://centstone-website.vercel.app/#inquiry) on the homepage to go straight to the email, role and hiring needs fields.
2. To compare options first, open the [hiring model selector](https://centstone-website.vercel.app/services#hiring-selector). Try **Temporary project** and answer the remaining questions. No contact details are required for a recommendation.
3. Choose **Share requirements** to carry the recommendation into the inquiry. You can remove it before sending.

![Hiring model selector with Temporary project selected](docs/screenshots/hiring-model.webp)

### Job seekers

1. Choose **Find Jobs**, then [Explore Open Positions](https://centstone-website.vercel.app/careers#open-positions). Select **Bethel, AK** to see three matches in the featured listings.
2. Open **View details** and choose **Share your resume**. The industry and preferred role are editable, and the role includes the location.
3. For a general introduction, use **Submit Resume** without choosing a listing.

![Three permanent positions in Bethel, Alaska, with the location filter applied](docs/screenshots/careers.webp)

The [Careers data](src/content/careers.json) contains **24 healthcare listings selected on December 28, 2026**, with eight results per page. Search matches words in job titles. You can combine it with city or state and employment type filters. Changing a filter resets the page. Moving between pages keeps the filters and moves focus to the result count.

The listings are maintained manually and have no live CEIPAL connection. The homepage figures come from Centstone and are independent of this selection. Sharing a resume expresses interest. Candidates should confirm availability and formal application steps with a recruiter.

## Design and accessibility

- **Stable navigation.** The homepage actions stay in place as the hero photography changes. Switching audiences in **Why Centstone** preserves scroll position and keyboard focus.
- **Industry-specific guidance.** Nine industry guides share a layout for roles, hiring considerations and FAQs. On the [Healthcare page](https://centstone-website.vercel.app/industries/healthcare), employers can see how specialty experience, credentials and shift availability affect recruitment.
- **Mobile and keyboard use.** Filters stack on narrow screens. The industry explorer supports touch, pointer and keyboard input. Forms use labeled fields, visible focus and announced errors. Closing the resume dialog returns focus to its trigger.
- **Submission feedback.** Closing the dialog during a request preserves its status across internal navigation. Reopening it shows the pending request or its outcome. Reloading the page starts a fresh session.

<details>
<summary>View the audience switch, Healthcare guide and mobile homepage</summary>

![Why Centstone showing job seeker benefits and the control to return to employers](docs/screenshots/why-centstone.webp)

![Healthcare staffing guidance beside a clinical team discussion](docs/screenshots/healthcare.webp)

![Mobile homepage with compact navigation and both audience actions](docs/screenshots/mobile.webp)

</details>

Reduced-motion preferences disable automatic hero rotation and page transitions. The rotating hero has no manual pause control. Full accessibility conformance has not been established.

## Run locally

Use **Node.js 24** and npm. The unit tests import TypeScript directly. From the repository root, run

```sh
npm ci
npm run dev -- --port 3010
```

Open [localhost:3010](http://localhost:3010/). On Windows, use `npm.cmd` if PowerShell blocks the npm script.

**No credentials are required to browse the site or run tests.** Email delivery is optional. Without configuration, the forms display an unavailable message and retain the entered values. The project requires no database, Docker setup or external job feed.

For a production preview, stop the development server and run

```sh
npm run build
npm run start -- --port 3010
```

## Configure email delivery

Copy [.env.example](.env.example) to `.env.local` at the repository root if the file does not already exist. Set the server-side values below and restart Next.js. Keep credentials out of Git and avoid the `NEXT_PUBLIC_` prefix for secrets.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key for both forms |
| `INQUIRY_FROM` | Resend-authorized sender for both forms |
| `INQUIRY_TO` | Recipient for employer inquiries |
| `RESUME_TO` | Recipient authorized to receive candidate details and attachments. There is no fallback to `INQUIRY_TO`. |
| `ALLOWED_ORIGIN` | Optional comma-separated origins, including scheme and port. Leave blank for same-origin checks. |

For local testing with both hostnames, use the following setting.

```dotenv
ALLOWED_ORIGIN=http://localhost:3010,http://127.0.0.1:3010
```

For a hosted build, configure the deployed origins in the hosting environment. If a request returns HTTP 403, compare the browser’s `Origin` header with the configured scheme, hostname and port.

### Form endpoints

| Endpoint | Request | Delivery |
| --- | --- | --- |
| [POST /api/inquiries](src/app/api/inquiries/route.ts) | JSON containing work email, role, hiring needs and an optional hiring model | Email to the inquiry recipient |
| [POST /api/resumes](src/app/api/resumes/route.ts) | Multipart form data with candidate details, consent and one PDF or DOCX up to 4 MB | Email with a validated attachment to the resume recipient |

Both endpoints validate input, check origins, reject honeypot submissions and use idempotency keys for retries. HTTP 429 indicates a rate limit, 502 a provider failure and 503 unavailable delivery configuration. A successful response confirms Resend accepted the message. The site does not track inbox delivery.

## Technology and project structure

The project uses Next.js 16 App Router, React 19 and strict TypeScript. Tailwind CSS 4, CSS Modules and locally bundled Manrope Variable handle presentation. Page transitions use the Web Animations API. Next.js Route Handlers run on Node.js with Resend for email and `yauzl` and `saxes` for DOCX inspection.

| Path | Responsibility |
| --- | --- |
| [src/app](src/app) | 22 public pages, shared layouts, service and industry templates, and the custom 404 |
| [src/app/api](src/app/api) | Employer inquiry and resume endpoints |
| [src/components](src/components) | Navigation, audience controls, forms and hiring tools |
| [src/content](src/content) | Site copy, navigation, office details and job listings |
| [src/lib](src/lib) | Search, recommendations, validation, file checks and email delivery |
| [public/centstone](public/centstone) | Brand assets, client images and photography |
| [tests/unit](tests/unit) | Hiring, search and API tests with mocked delivery |

To refresh the listings, update the records and snapshot date in [careers.json](src/content/careers.json) together. Review the [search tests](tests/unit/job-search.test.mjs) and the Bethel example above when the data changes.

## Verification

Run these checks sequentially from the repository root.

```sh
npm run typecheck
npm run lint
npm run test:unit
npm run build
```

The submission passed type checking, linting, **42 unit tests** and the production build. Unit tests mock email delivery.

Separate Chrome checks covered the original 19 redesigned pages and the custom 404 at nine viewport sizes from 360 × 800 to 1920 × 1080. After the three footer pages were added, all 22 pages and the custom 404 were checked at desktop, tablet and mobile sizes. Interaction checks included keyboard navigation, reduced motion, browser history, editable resume defaults and retries. Playwright was used separately and is outside the default npm installation.

See [third-party notices](THIRD_PARTY_NOTICES.md) for asset attribution and bundled font licensing.

## Deployment considerations

- Both forms need a Node.js runtime. A static export cannot deliver submissions.
- Each endpoint allows five requests per IP in ten minutes per process. Restarts reset counters. Review proxy headers and shared rate limiting before scaling to multiple instances.
- Resend and the recipient inbox handle submitted data. The site has no candidate database. File format checks do not scan for malware. Review access, retention and attachment handling before accepting real resumes.
- The internal [Privacy Policy](https://centstone-website.vercel.app/privacy-policy) and [Terms and Conditions](https://centstone-website.vercel.app/terms-and-conditions) describe this demonstration and await company approval. [Unsubscribe](https://centstone-website.vercel.app/unsubscribe) opens an internal page. Choose **Draft unsubscribe email** to open a prefilled request in your email app, then review and send it. The site does not automatically remove anyone from a mailing list.
- [Root metadata](src/app/layout.tsx) requests `noindex, nofollow`. Review this setting before a public launch.
