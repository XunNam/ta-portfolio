export const botIdEnabled = process.env.NEXT_PUBLIC_BOTID_ENABLED === 'true';

export const payloadLoginRoute = {
  path: '/api/users/login',
  method: 'POST',
  advancedOptions: { checkLevel: 'basic' },
} as const;
