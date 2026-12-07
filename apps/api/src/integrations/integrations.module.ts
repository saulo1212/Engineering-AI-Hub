import { Module } from '@nestjs/common';
import {
  BullIntegrationSyncQueue,
  IntegrationSyncQueue,
} from '../infrastructure/queue/integration-sync-queue.js';
import {
  ConnectionRepository,
  PrismaConnectionRepository,
} from './connections/connection.repository.js';
import { ConnectionsController } from './connections/connections.controller.js';
import { ConnectionsService } from './connections/connections.service.js';
import { ConnectorFactory, RegistryConnectorFactory } from './connections/connector-factory.js';
import { IntegrationsController } from './integrations.controller.js';
import { SyncController } from './sync/sync.controller.js';
import { PrismaSyncRepository, SyncRepository } from './sync/sync.repository.js';
import { SyncService } from './sync/sync.service.js';

@Module({
  controllers: [IntegrationsController, ConnectionsController, SyncController],
  providers: [
    ConnectionsService,
    SyncService,
    { provide: SyncRepository, useClass: PrismaSyncRepository },
    { provide: IntegrationSyncQueue, useClass: BullIntegrationSyncQueue },
    { provide: ConnectionRepository, useClass: PrismaConnectionRepository },
    { provide: ConnectorFactory, useClass: RegistryConnectorFactory },
  ],
})
export class IntegrationsModule {}
