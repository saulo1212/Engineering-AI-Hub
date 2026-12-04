import { Module } from '@nestjs/common';
import { DemoChatController } from './demo-chat.controller.js';

@Module({ controllers: [DemoChatController] })
export class DemoModule {}
