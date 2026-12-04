import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'auth:isPublic';

/** Marks a route as accessible without authentication. Use sparingly. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
