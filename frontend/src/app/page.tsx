import { useTranslations } from 'next-intl';
import { NoticeScreen } from '@/components/notice-screen';

export default function HomePage() {
  const t = useTranslations('home');

  return <NoticeScreen appName={t('appName')} heading={t('heading')} message={t('message')} />;
}
