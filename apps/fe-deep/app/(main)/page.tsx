import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata } from '@shared/config/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  ...pageMetadata('/', HOME_TITLE, HOME_DESCRIPTION),
  title: { absolute: HOME_TITLE },
  verification: { other: { 'naver-site-verification': '4a1b8cdf4decc1901b1fcff5e881cbcd09b1bb9f' } },
};

export { HomeView as default } from '@views/home/index.server';
