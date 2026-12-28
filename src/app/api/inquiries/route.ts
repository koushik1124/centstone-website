import { createInquiryPostHandler } from '@/lib/server/inquiry-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = createInquiryPostHandler();
