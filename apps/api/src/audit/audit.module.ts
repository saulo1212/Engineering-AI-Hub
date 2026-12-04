import { Global, Module } from '@nestjs/common';
import { AuditSink, PrismaAuditSink } from './audit.service.js';

@Global()
@Module({
  providers: [{ provide: AuditSink, useClass: PrismaAuditSink }],
  exports: [AuditSink],
})
export class AuditModule {}
