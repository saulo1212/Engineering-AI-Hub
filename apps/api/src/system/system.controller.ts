import { type SystemInfoResponse, systemInfoResponseSchema } from '@eah/contracts';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { AppConfig } from '../config/app-config.js';

export const API_VERSION = '0.1.0';

@ApiTags('system')
@Controller('system')
export class SystemController {
  constructor(private readonly config: AppConfig) {}

  /** Public, non-sensitive runtime flags used by the web app (e.g. demonstration banner). */
  @Public()
  @Get('info')
  @ApiOkResponse({ schema: toOpenApiSchema(systemInfoResponseSchema) })
  info(): SystemInfoResponse {
    return {
      name: 'Engineering AI Hub',
      version: API_VERSION,
      environment: this.config.env.NODE_ENV,
      demoMode: this.config.env.DEMO_MODE,
      authMode: this.config.env.AUTH_MODE,
    };
  }
}
