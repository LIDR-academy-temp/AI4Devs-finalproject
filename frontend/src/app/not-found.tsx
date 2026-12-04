import type { Metadata } from 'next';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { NoticeScreen } from '@/components/notice-screen';
import { buttonVariants } from '@/components/ui/button';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notFound');
  return { title: t('title') };
}

export default function NotFoundPage() {
  const t = useTranslations('notFound');
  const home = useTranslations('home');

  return (
    <NoticeScreen
      appName={home('appName')}
      heading={t('heading')}
      message={t('message')}
      action={
        <Link className={buttonVariants({ size: 'lg' })} href="/">
          {t('backHome')}
        </Link>
      }
    />
  );
}
