'use client';

import { useTranslations } from 'next-intl';
import { NoticeScreen } from '@/components/notice-screen';
import { Button } from '@/components/ui/button';

export default function ErrorPage({ retry }: Readonly<{ retry: () => void }>) {
  const t = useTranslations('error');
  const home = useTranslations('home');

  return (
    <NoticeScreen
      appName={home('appName')}
      heading={t('heading')}
      message={t('message')}
      action={
        <Button size="lg" onClick={() => retry()}>
          {t('retry')}
        </Button>
      }
    />
  );
}
