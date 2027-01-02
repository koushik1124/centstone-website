<div align="center">
  <a href="https://centstone-website.vercel.app/"><img src="public/centstone/brand/Color-logo-no-background.svg" width="172" alt="Centstone"></a>
  <h1>Centstone Services</h1>
  <p><strong>From a staffing brochure to two guided journeys.</strong><br>
  Employers can choose how to hire. Candidates can find a role and share a resume without losing the job details.</p>
  <p><a href="https://centstone-website.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-Visit_Centstone-C5032E?style=for-the-badge&amp;logo=vercel&amp;logoColor=white" alt="Live demo on Vercel"></a></p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16-111111?logo=nextdotjs" alt="Next.js 16">
    <img src="https://img.shields.io/badge/React-19-112E32?logo=react" alt="React 19">
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&amp;logoColor=white" alt="TypeScript 5.9">
  </p>
  <p><a href="#product-tour">Product tour</a> · <a href="#signature-interactions">Interactions</a> · <a href="#architecture">Architecture</a> · <a href="#run-locally">Quick start</a> · <a href="#verification">QA</a> · <a href="#scope-and-limitations">Limitations</a></p>
</div>

[![Centstone homepage with Hire Talent and Find Jobs beside a healthcare professional](docs/screenshots/homepage.webp)](https://centstone-website.vercel.app/)

## Product tour

A hiring manager covering an eight-week production shift has a different decision to make from one recruiting a permanent department head. A candidate who has already found a suitable role should be able to contact the recruiter without typing the job title again.

The redesign puts those decisions at the center of the site. **Hire Talent** goes straight to a three-field inquiry. **Find Jobs** starts a search that carries the selected role into the resume dialog.

| [Compare hiring models](https://centstone-website.vercel.app/services#hiring-selector) | [Browse open positions](https://centstone-website.vercel.app/careers#open-positions) |
| --- | --- |
| [![First of three hiring questions with Temporary project selected](docs/screenshots/hiring-model.webp)](https://centstone-website.vercel.app/services#hiring-selector) | [![Careers showing three positions filtered to Bethel, Alaska](docs/screenshots/careers.webp)](https://centstone-website.vercel.app/careers#open-positions) |
| Select **Temporary project** and answer two more questions. Get a recommendation without entering contact details. | Choose **Bethel, AK**, open **View details**, then select **Share your resume** to see the editable role and location. |

- **Employers** can explore contract, contract-to-direct and direct hiring, compare real-world examples, and check industry-specific staffing considerations. **Share requirements** carries a suggested model into the [employer inquiry](https://centstone-website.vercel.app/employers#inquiry). The employer can remove it before sending.
- **Job seekers** can combine title keywords with city or state and employment type. Changing a filter returns to page one. Pagination keeps the filters and moves focus to the result count. The [candidate guide](https://centstone-website.vercel.app/job-seekers) also accepts a general resume.
- **Visitors** can browse nine [industry guides](https://centstone-website.vercel.app/industries#explore-industries), find [office locations](https://centstone-website.vercel.app/contact-us#offices), or reach a recruiter by phone or email. The main navigation folds into a keyboard-accessible menu on narrow screens.

## Signature interactions

Try three actions on the [homepage](https://centstone-website.vercel.app/). Open **Services**, return and choose **Hire Talent**, then scroll to **Looking for work?** and choose **Submit Resume**. Each action changes the interface in a different way.

### A page turns, a form emerges, a dialog opens

**Explore a page · [Architectural louvers](src/components/immersive/louvers.ts)**

The panel nearest the click turns first. Its neighbors follow at 40 ms intervals while the destination comes forward. The header stays outside the moving geometry, giving the visitor a stable reference. The Web Animations API rotates four, five or seven vertical panels around alternating edges. Narrow side faces, directional gradients and a fading rim highlight give the flat page slices apparent thickness.

**Describe a vacancy · [Liquid reveal](src/components/immersive/liquid.ts)**

An employer who knows what to ask for can skip the intervening sections. A ripple opens at the activation point as the outgoing photograph and text stretch downward. A small Canvas-generated displacement map drives an SVG filter, while a radial CSS mask exposes the real inquiry form beneath it. The same effect handles local anchors and journeys from another page.

**Share a resume · [Textured glass](src/components/immersive/glass.ts)**

Watch a fracture cross a headline. The letters move with the fragments. A [viewport capture](src/components/immersive/glassTexture.ts) embeds visible content, photographs and the local font in SVG, then rasterizes them once. Canvas clips that shared texture into irregular polygons, each with its own rotation, depth and fall. The native dialog opens behind them, keeping the candidate in the context of the selected job. The effect marks **opening the form**. Sending a resume takes a separate, explicit action.

### Motion within a page

| Interaction | What it helps the visitor do | How it works |
| --- | --- | --- |
| [Photographic hero](src/components/immersive/ImmersiveHero.tsx) | Follow the changing workplace scenes while the headline and both actions stay still. | Pointer coordinates drive eased CSS perspective and a subtle directional sheen. Each photograph moves as one plane. A small amount of overscan keeps the edges covered. |
| [Ways to Hire](src/components/immersive/ImmersiveWaysToHire.tsx) | Read one model in detail while keeping the alternatives in view. | Hover or keyboard focus expands a panel on wider screens. Adjacent panels tilt away with CSS transforms. Narrow screens use explicit expand controls. |
| [Industry film reel](src/components/immersive/FilmReel.tsx) | Compare industries by moving through a continuous strip of photographs. | Nine positions sit 40° apart on a CSS cylinder. Selection, dragging and swiping take the shorter arc across the wraparound point. Only the center and neighboring frames are mounted. |

## Architecture

Next.js App Router serves **22 public routes**. Server Components assemble content, metadata and shared page layouts. Client Components own interactions that need browser state, including the questionnaire, filters, dialog, and transition timing.

```mermaid
flowchart LR
  Data["Service, industry and job data"] --> Pages[App Router pages]
  Pages --> UI[Interactive components]
  UI --> Inquiry[Employer inquiry]
  UI --> Resume[Resume dialog]
  Inquiry --> JSON["POST /api/inquiries"]
  Resume --> Upload["POST /api/resumes"]
  JSON --> Checks[Server validation and delivery checks]
  Upload --> Checks
  Checks --> Mail[Resend]
```

The [hiring selector](src/lib/hiring-model-selector.ts) applies rules to three answers. Its result travels in the URL, so a recommendation survives navigation without a server session. A shared [resume provider](src/components/ResumeHandoffButton.tsx) keeps an in-flight request and its feedback available when the dialog is dismissed and reopened.

### Engineering decisions

| Challenge | Decision | Outcome |
| --- | --- | --- |
| A visitor follows a link after scrolling deep into a page. | [Capture visible sections](src/components/immersive/viewport.ts) at their viewport coordinates before navigation. Position the destination when the route commits. | The outgoing view starts where the visitor left it, even when page heights differ. |
| An inquiry link can also look like an ordinary page change. | [Classify the action](src/components/immersive/LouverNavigation.tsx) before starting an effect. Reserve resume triggers for the dialog and inquiry anchors for water. | Each activation has one transition. Modified clicks, downloads and browser history keep their standard behavior. |
| An animation is interrupted or a device cannot prepare the texture. | Abort pending work, cancel frames, and remove temporary layers. Honor reduced motion and fall back to the underlying navigation or dialog. | Visitors can still reach the form. Reduced motion also stops automatic hero rotation. |
| A candidate closes the form halfway through browsing jobs. | Use a native dialog, lock background scrolling while open, and return focus to the trigger on dismissal. | The candidate can resume browsing from the selected listing. |

### Technology stack

| Area | Implementation |
| --- | --- |
| Frontend | Next.js 16.5.3, React 19.3.1, strict TypeScript 5.9.3 |
| Styling | Tailwind CSS 4.3.5, CSS Modules, locally bundled Manrope Variable |
| Animation | Web Animations API, CSS 3D transforms, SVG displacement, Canvas 2D, `requestAnimationFrame`, Intersection Observer |
| Backend | Node.js Route Handlers, Resend 6 |
| Validation | Shared TypeScript field rules, PDF structure checks, DOCX inspection with `yauzl` 3 and `saxes` 6 |
| Testing | Node.js test runner, ESLint 9, TypeScript, separate Playwright browser checks |
| Deployment | Vercel with Node.js server routes |

### AI-assisted development

AI assistance helped trace where hiring and job-search journeys lost context, explore design alternatives, and translate short design briefs into working prototypes. Human review determined which interactions were useful and which needed another iteration.

For example, the first glass prototype left the page visible behind the fragments. Reviewing intermediate frames exposed the problem. Iterative prompting, debugging and browser checks helped refine the shared texture, investigate rendering costs and verify the image crop, focus restoration and cleanup. The site's hiring recommendations remain rule-based.

## Run locally

Use **Node.js 24** and npm. The unit tests import TypeScript directly. No database, Docker setup, job feed or email credentials are required to browse the site or run the tests.

```sh
git clone https://github.com/koushik1124/centstone-website.git
cd centstone-website
npm ci
npm run dev -- --port 3010
```

Open [localhost:3010](http://localhost:3010/). On Windows, use `npm.cmd` if PowerShell blocks the npm script.

For a local production preview, stop the development server first.

```sh
npm run build
npm run start -- --port 3010
```

<details>
<summary><strong>Project map and listing maintenance</strong></summary>

| Path | Responsibility |
| --- | --- |
| [src/app](src/app) | Pages, shared layout, metadata, service and industry templates, custom 404 |
| [src/app/api](src/app/api) | Employer inquiry and resume endpoints |
| [src/components](src/components) | Navigation, audience controls, forms and hiring tools |
| [src/components/immersive](src/components/immersive) | Motion, viewport capture, galleries and service photography |
| [src/content](src/content) | Business copy, navigation, office details and job listings |
| [src/lib](src/lib) | Search, recommendations, validation, attachment checks and email delivery |
| [public/centstone](public/centstone) | Branding, client logos and photography |
| [tests/unit](tests/unit) | Search, hiring-model and API tests with mocked delivery |

[careers.json](src/content/careers.json) contains 24 healthcare listings selected on December 28, 2026. Careers displays eight results per page. Update the records and snapshot date together, then review the [job search tests](tests/unit/job-search.test.mjs) and the Bethel example in this README. The company figures on the homepage are independent of this selection.

See [third-party notices](THIRD_PARTY_NOTICES.md) for asset attribution and bundled font licensing.

</details>

<details>
<summary><strong>Resend configuration and deployment</strong></summary>

Copy [.env.example](.env.example) to `.env.local` if that file does not already exist. Set the values on the server and restart Next.js. Keep credentials out of Git and never prefix secrets with `NEXT_PUBLIC_`.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend credentials shared by both forms |
| `INQUIRY_FROM` | Resend-authorized sender for both forms |
| `INQUIRY_TO` | Inbox for employer inquiries |
| `RESUME_TO` | Authorized recipient for candidate details and attachments. There is no fallback to `INQUIRY_TO`. |
| `ALLOWED_ORIGIN` | Optional comma-separated origins, including scheme and port. Leave blank for same-origin checks. |

For local testing with both hostnames, use the following setting.

```dotenv
ALLOWED_ORIGIN=http://localhost:3010,http://127.0.0.1:3010
```

Configure the deployed origins and server credentials in the hosting environment. For HTTP 403 responses, compare the browser's `Origin` header with the configured scheme, hostname and port. Both endpoints require a Node.js runtime. A static export cannot deliver submissions.

</details>

<details>
<summary><strong>API contracts, validation and delivery</strong></summary>

| Endpoint | Request | Delivery |
| --- | --- | --- |
| [POST /api/inquiries](src/app/api/inquiries/route.ts) | JSON with work email, role, hiring needs and an optional hiring model | Email to the inquiry recipient |
| [POST /api/resumes](src/app/api/resumes/route.ts) | Multipart form data with candidate details, consent and one PDF or DOCX up to 4 MB | Email with a validated attachment to the resume recipient |

Client validation gives immediate feedback. Both handlers independently validate input, check origins, reject honeypot submissions and use idempotency keys for retries. The [attachment checker](src/lib/server/resume-file.ts) inspects PDF structure and the contents of DOCX archives, including their XML.

Each endpoint allows five requests per IP in ten minutes per process. Restarts reset the counters. Review proxy headers and shared rate limiting before scaling across instances.

HTTP 429 indicates rate limiting, 502 a provider failure and 503 unavailable delivery configuration. Without credentials, the forms retain entered values and report that delivery is unavailable. A successful response confirms acceptance by Resend. Inbox delivery is not tracked.

</details>

## Verification

The following results were recorded during a local production review. They describe that run and are independent of current CI status.

| Check | Recorded result |
| --- | --- |
| Unit tests | **42/42 passed** with mocked delivery |
| Public routes and links | **22/22 routes** returned HTTP 200. All **1,079 internal link instances** resolved to existing routes and anchors. |
| Responsive layouts | **66 combinations** checked across 22 routes at 1366 × 768, 820 × 1080 and 390 × 844 |
| Static checks and packaging | Type checking, linting and production build passed |
| Browser behavior | Tested keyboard navigation, visible focus, reduced motion, back, forward, refresh and dialog dismissal |
| User journeys | Tested job filters, pagination, role prefilling, inquiry recommendations, file errors and mocked submissions for both forms |

Run the project checks sequentially from the repository root.

```sh
npm run typecheck
npm run lint
npm run test:unit
npm run build
```

For browser checks, start the production server and repeat the [product tour](#product-tour) at wide and narrow widths. Check direct links, focus restoration and history with motion enabled and disabled. Playwright was used separately and is outside the default npm installation.

**Configured forms can send real email.** Intercept both API requests in browser tests or use the mocked unit suite. The recorded checks sent no real inquiries or resumes.

## Scope and limitations

- **Jobs.** Listings are maintained manually. There is no live CEIPAL integration. Sharing a resume expresses interest. Confirm availability and formal application steps with a recruiter.
- **Candidate data.** Resend and the recipient inbox handle submissions. The site has no candidate database. File checks do not scan for malware. Review inbox access, retention and attachment handling before accepting real resumes.
- **Accessibility.** The hero pauses offscreen and respects reduced motion, but has no manual pause control. Full accessibility conformance has not been established.
- **Search and legal content.** [Root metadata](src/app/layout.tsx) requests `noindex, nofollow`. The [Privacy Policy](https://centstone-website.vercel.app/privacy-policy) and [Terms and Conditions](https://centstone-website.vercel.app/terms-and-conditions) describe the demonstration and await company approval.
- **Unsubscribe.** [Draft unsubscribe email](https://centstone-website.vercel.app/unsubscribe) opens a page with a prefilled email action. Visitors review and send the request in their mail app. Removal is manual.

## Author

**Koushik Yadagiri** · AI Engineer

[GitHub](https://github.com/koushik1124) · [LinkedIn](https://www.linkedin.com/in/koushik-yadagiri-bb3a14218)
