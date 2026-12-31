import { Inter, Space_Grotesk } from 'next/font/google';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

/** Goes on `<html>` of each root layout; globals.css reads both variables. */
export const fontVariables = `${spaceGrotesk.variable} ${inter.variable}`;
