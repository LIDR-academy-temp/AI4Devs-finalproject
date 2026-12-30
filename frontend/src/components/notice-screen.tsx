import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

type NoticeScreenProps = Readonly<{
  appName: string;
  heading: string;
  message: string;
  action?: ReactNode;
}>;

/** Pantalla con un único aviso. Los textos llegan ya traducidos. */
export function NoticeScreen({ appName, heading, message, action }: NoticeScreenProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 p-4 break-words md:max-w-2xl md:p-8">
      <p className="text-lg font-semibold">{appName}</p>
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-bold md:text-3xl">{heading}</h1>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-4">
          <p>{message}</p>
          {action}
        </CardContent>
      </Card>
    </main>
  );
}
