'use client';

import { LoadingOverlay, useAuth, useConfig, useTranslation } from '@payloadcms/ui';
import { formatAdminURL } from 'payload/shared';
import { useEffect, useRef } from 'react';

export function AdminLogoutView() {
  const { logOut, user } = useAuth();
  const { config } = useConfig();
  const { t } = useTranslation();
  const logoutStarted = useRef(false);
  const loginURL = formatAdminURL({
    adminRoute: config.routes.admin,
    path: config.admin.routes.login,
  });

  useEffect(() => {
    if (logoutStarted.current) return;
    logoutStarted.current = true;

    async function finishLogout() {
      if (user) await logOut();

      // The default success toast needs the browser's Date constructor for its timer.
      window.location.replace(loginURL);
    }

    void finishLogout();
  }, [loginURL, logOut, user]);

  return <LoadingOverlay animationDuration="0ms" loadingText={t('authentication:loggingOut')} />;
}
