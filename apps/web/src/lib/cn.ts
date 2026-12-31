import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Without this, tailwind-merge takes our text sizes for text colours and drops one of the two
const mergeClasses = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'h1', 'h2', 'h3', 'body', 'small', 'micro', 'number', 'exercise'],
    },
  },
});

export function cn(...classes: ClassValue[]): string {
  return mergeClasses(clsx(classes));
}
