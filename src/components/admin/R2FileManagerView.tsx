import { DefaultTemplate } from '@payloadcms/next/templates';
import { redirect } from 'next/navigation';
import type { AdminViewServerProps } from 'payload';
import React from 'react';
import { isAdminUser } from '@/payload/access/isAdmin';
import { R2FileManagerClient } from './R2FileManagerClient';

export function R2FileManagerView({
  i18n,
  initPageResult,
  locale,
  params,
  payload,
  permissions,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user;

  if (!user || !isAdminUser(user) || !initPageResult.permissions.canAccessAdmin) {
    redirect('/admin/login?redirect=/admin/r2-files');
  }

  return (
    <DefaultTemplate
      i18n={i18n ?? initPageResult.req.i18n}
      locale={locale ?? initPageResult.locale}
      params={params}
      payload={payload ?? initPageResult.req.payload}
      permissions={permissions ?? initPageResult.permissions}
      req={initPageResult.req}
      searchParams={searchParams}
      user={user}
      visibleEntities={initPageResult.visibleEntities}
    >
      <R2FileManagerClient />
    </DefaultTemplate>
  );
}
