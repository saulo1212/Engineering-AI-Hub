import { Module } from '@nestjs/common';
import { SystemQueue } from '../infrastructure/queue/system-queue.js';
import { DemoJobsController } from './demo-jobs.controller.js';

@Module({
  controllers: [DemoJobsController],
  providers: [SystemQueue],
})
export class JobsModule {}
