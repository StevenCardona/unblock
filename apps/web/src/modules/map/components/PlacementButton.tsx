'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

/** Opens the placement test. Until S21 builds it, says that it is coming. */
export function PlacementButton() {
  const translate = useTranslations('map.placement');
  const [isNoticeVisible, setIsNoticeVisible] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="success"
        size="small"
        onClick={() => {
          setIsNoticeVisible(true);
        }}
      >
        {translate('action')}
      </Button>
      <p role="status" className="text-small font-semibold empty:hidden">
        {isNoticeVisible && translate('comingSoon')}
      </p>
    </div>
  );
}
