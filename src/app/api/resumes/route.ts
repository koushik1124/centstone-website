import { createResumePostHandler } from '@/lib/server/resume-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = createResumePostHandler();
