import { Code } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { routes } from '@/shared/constants/routes';

import { WelcomePreview } from './WelcomePreview';

export function WelcomeHero() {
  const translate = useTranslations('marketing.welcome.hero');

  return (
    <section className="overflow-hidden bg-gradient-hero px-4 py-12 text-night-text md:px-8 lg:py-16">
      <div className="mx-auto grid max-w-content items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="inline-flex h-7 items-center gap-1.5 rounded-pill bg-white/12 px-3 text-micro font-bold text-white">
            <Code aria-hidden className="size-4" />
            {translate('audience')}
          </p>
          <h1 className="mt-4 text-h1 text-white sm:text-display">
            {translate.rich('title', {
              highlight: (highlighted) => (
                <span className="bg-linear-to-r from-xp-bright to-gems bg-clip-text text-transparent">
                  {highlighted}
                </span>
              ),
            })}
          </h1>
          <p className="mt-4 max-w-reading text-h3">{translate('description')}</p>
          <div className="mt-8 flex max-w-sm flex-col gap-3">
            <Link href={routes.signUp()} className={buttonVariants({ variant: 'surface', size: 'large' })}>
              <Image src="/logo/google.svg" alt="" width={20} height={20} />
              {translate('continueWithGoogle')}
            </Link>
            <Link href={routes.signUp()} className={buttonVariants({ variant: 'onNight' })}>
              {translate('signUpWithEmail')}
            </Link>
            <Link
              href={routes.signIn()}
              className={cn('inline-flex min-h-tap items-center self-center font-semibold text-white underline')}
            >
              {translate('signIn')}
            </Link>
          </div>
          <p className="mt-4 text-micro text-night-muted">{translate('conditions')}</p>
        </div>
        <WelcomePreview />
      </div>
    </section>
  );
}
