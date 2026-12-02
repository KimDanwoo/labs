'use client';

import { GAME_SLOT_CODECS } from '@app/config/gameSlots';
import { makeQueryClient } from '@app/config/queryClient';
import { JotaiProvider } from '@app/providers/JotaiProvider';
import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useState, type ReactNode } from 'react';

import { AccountSync, registerSlotCodecs } from '@features/account-sync';

registerSlotCodecs(GAME_SLOT_CODECS);

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <JotaiProvider>
        <ThemeProvider attribute="class" enableSystem>
          {children}
          <AccountSync />
        </ThemeProvider>
      </JotaiProvider>
    </QueryClientProvider>
  );
}
