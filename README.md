# Centstone Services

The approved immersive site runs directly at `/` and the 21 other public routes. The existing App Router pages retain their metadata, service and industry data, and forms. The experimental preview routes are retired.

## Navigation and forms

- The home page combines a photographic carousel, pointer-responsive perspective, hiring panels and the industry gallery. The Industries page has a film reel. Service details share the same example layout.
- [Immersive components](src/components/immersive) handle internal page transitions with louvers. Inquiry links use the water reveal and retain the hiring selector's model query. Resume triggers share the native dialog, including role-specific buttons in Careers.
- The glass transition uses a local viewport texture. If preparation fails or motion is reduced, the dialog works without the effect. Browser history and modified clicks use standard navigation.
- Test without contacting recipients by running the unit suite or intercepting both API requests in a local browser test. Configured forms send real email. Never submit test data to a live inbox.

## Candidate listings

The [Careers data](src/content/careers.json) contains **24 healthcare listings selected on December 28, 2026**, with eight results per page. Search matches words in job titles. You can combine it with city or state and employment type filters. Changing a filter resets the page. Moving between pages keeps the filters and moves focus to the result count.

The listings are maintained manually and have no live CEIPAL connection. The homepage figures come from Centstone and are independent of this selection. Sharing a resume expresses interest. Candidates should confirm availability and formal application steps with a recruiter.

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

To refresh the listings, update the records and snapshot date in [careers.json](src/content/careers.json) together. Review the [search tests](tests/unit/job-search.test.mjs) and the expected filter results when the data changes.

## Verification

Run these checks sequentially from the repository root.

```sh
npm run typecheck
npm run lint
npm run test:unit
npm run build
```

Unit tests mock delivery. Smoke-test the production server at desktop and narrow widths, including direct route loads, history, keyboard focus, reduced motion, job filters, the inquiry recommendation, and resume dialog dismissal and focus restoration. The carousel has no manual pause control. Full accessibility conformance has not been established.

See [third-party notices](THIRD_PARTY_NOTICES.md) for asset attribution and bundled font licensing.

## Deployment considerations

- Both forms need a Node.js runtime. A static export cannot deliver submissions.
- Each endpoint allows five requests per IP in ten minutes per process. Restarts reset counters. Review proxy headers and shared rate limiting before scaling to multiple instances.
- Resend and the recipient inbox handle submitted data. The site has no candidate database. File format checks do not scan for malware. Review access, retention and attachment handling before accepting real resumes.
- The internal [Privacy Policy](https://centstone-website.vercel.app/privacy-policy) and [Terms and Conditions](https://centstone-website.vercel.app/terms-and-conditions) describe this demonstration and await company approval. [Unsubscribe](https://centstone-website.vercel.app/unsubscribe) opens an internal page. Choose **Draft unsubscribe email** to open a prefilled request in your email app, then review and send it. The site does not automatically remove anyone from a mailing list.
- [Root metadata](src/app/layout.tsx) requests `noindex, nofollow`. Review this setting before a public launch.
