import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { DevAuthController } from './dev-auth.controller.js';
import { IdentityRepository, PrismaIdentityRepository } from './identity.repository.js';
import { OidcAuthController } from './oidc/oidc-auth.controller.js';
import { OidcClient } from './oidc/oidc-client.js';
import { OidcLoginService } from './oidc/oidc-login.service.js';
import { OidcTransactionStore, RedisOidcTransactionStore } from './oidc/oidc-transaction.store.js';
import { OpenIdOidcClient } from './oidc/openid-oidc-client.js';
import { RedisSessionStore } from './redis-session.store.js';
import { SessionService } from './session.service.js';
import { SessionStore } from './session.store.js';

@Module({
  controllers: [AuthController, DevAuthController, OidcAuthController],
  providers: [
    SessionService,
    { provide: SessionStore, useClass: RedisSessionStore },
    { provide: IdentityRepository, useClass: PrismaIdentityRepository },
    OidcLoginService,
    { provide: OidcClient, useClass: OpenIdOidcClient },
    { provide: OidcTransactionStore, useClass: RedisOidcTransactionStore },
  ],
  exports: [SessionService, IdentityRepository],
})
export class AuthModule {}
