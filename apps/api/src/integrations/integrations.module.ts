import { Module } from '@nestjs/common';
import {
  ConnectionRepository,
  PrismaConnectionRepository,
} from './connections/connection.repository.js';
import { ConnectionsController } from './connections/connections.controller.js';
import { ConnectionsService } from './connections/connections.service.js';
import { ConnectorFactory, RegistryConnectorFactory } from './connections/connector-factory.js';
import { IntegrationsController } from './integrations.controller.js';

@Module({
  controllers: [IntegrationsController, ConnectionsController],
  providers: [
    ConnectionsService,
    { provide: ConnectionRepository, useClass: PrismaConnectionRepository },
    { provide: ConnectorFactory, useClass: RegistryConnectorFactory },
  ],
})
export class IntegrationsModule {}
