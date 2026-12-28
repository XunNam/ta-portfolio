import config from '@payload-config';
import '@payloadcms/next/css';
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes';

import { verifyMutationOrigin } from '@/lib/admin-auth';

type RestHandler = ReturnType<typeof REST_POST>;

function protectMutation(handler: RestHandler): RestHandler {
  return async (request, args) => verifyMutationOrigin(request) ?? handler(request, args);
}

export const GET = REST_GET(config);
export const POST = protectMutation(REST_POST(config));
export const DELETE = protectMutation(REST_DELETE(config));
export const PATCH = protectMutation(REST_PATCH(config));
export const PUT = protectMutation(REST_PUT(config));
export const OPTIONS = REST_OPTIONS(config);
