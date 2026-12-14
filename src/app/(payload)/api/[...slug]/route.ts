import config from '@payload-config';
import '@payloadcms/next/css';
import { checkBotId } from 'botid/server';
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes';

import { verifyMutationOrigin } from '@/lib/admin-auth';
import { botIdEnabled, payloadLoginRoute } from '@/lib/botid-config';

type RestHandler = ReturnType<typeof REST_POST>;

function protectMutation(handler: RestHandler): RestHandler {
  return async (request, args) => verifyMutationOrigin(request) ?? handler(request, args);
}

export const GET = REST_GET(config);
const payloadPost = REST_POST(config);

export const POST = protectMutation(async (request, args) => {
  const { slug } = await args.params;

  if (botIdEnabled && slug?.join('/') === 'users/login') {
    const verification = await checkBotId({
      advancedOptions: payloadLoginRoute.advancedOptions,
    });

    if (verification.isBot) {
      return Response.json(
        { errors: [{ message: 'Không thể xác minh yêu cầu đăng nhập.' }] },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      );
    }
  }

  return payloadPost(request, args);
});
export const DELETE = protectMutation(REST_DELETE(config));
export const PATCH = protectMutation(REST_PATCH(config));
export const PUT = protectMutation(REST_PUT(config));
export const OPTIONS = REST_OPTIONS(config);
