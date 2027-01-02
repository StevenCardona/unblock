import type { Metadata } from 'next';

import { PanelHomeScreen } from '@/modules/dashboard/screens/PanelHomeScreen';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata('home.metaTitle');
}

export default function PanelHomePage() {
  return <PanelHomeScreen />;
}
