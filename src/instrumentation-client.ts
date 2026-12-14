import { initBotId } from 'botid/client/core';

import { botIdEnabled, payloadLoginRoute } from './lib/botid-config';

if (botIdEnabled) {
  initBotId({ protect: [payloadLoginRoute] });
}
