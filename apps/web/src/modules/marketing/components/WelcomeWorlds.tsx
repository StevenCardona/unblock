import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { SectionHeading } from './SectionHeading';

const worlds = [
  { key: 'firstDay', image: '/worlds/01-first-day.svg' },
  { key: 'dailyStandup', image: '/worlds/02-daily-standup.svg' },
  { key: 'ticketsBugs', image: '/worlds/03-tickets-bugs.svg' },
  { key: 'slackEmail', image: '/worlds/04-slack-email.svg' },
  { key: 'feedbackReview', image: '/worlds/05-feedback-review.svg' },
  { key: 'clientMeeting', image: '/worlds/06-client-meeting.svg' },
  { key: 'demoPresentation', image: '/worlds/07-demo-presentation.svg' },
  { key: 'oneOnOne', image: '/worlds/08-one-on-one.svg' },
  { key: 'incidents', image: '/worlds/09-incidents.svg' },
  { key: 'jobInterview', image: '/worlds/10-job-interview.svg' },
] as const;

export function WelcomeWorlds() {
  const translate = useTranslations('marketing.welcome.worlds');

  return (
    <section className="mx-auto max-w-content px-4 py-12 md:px-8 lg:py-16">
      <SectionHeading eyebrow={translate('eyebrow')} title={translate('title')} />
      <ol className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-5 xl:grid-cols-10">
        {worlds.map(({ key, image }) => (
          <li key={key} className="text-center text-small font-semibold" lang="en">
            <Image src={image} alt="" width={96} height={96} className="mx-auto mb-2" />
            {translate(`names.${key}`)}
          </li>
        ))}
      </ol>
    </section>
  );
}
