import type { DevUser } from '@eah/contracts';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../infrastructure/prisma/prisma.service.js';

export interface ActiveUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly avatarUrl: string | null;
}

/** Read access to platform users. Only ACTIVE, non-deleted users are ever returned. */
export abstract class IdentityRepository {
  abstract findActiveUserById(userId: string): Promise<ActiveUser | null>;
  abstract findActiveUserByEmail(email: string): Promise<ActiveUser | null>;
  /** The only way an OIDC login maps to a user: a pre-provisioned (issuer, subject) link. */
  abstract findActiveUserByIdentity(issuer: string, subject: string): Promise<ActiveUser | null>;
  abstract listActiveUsers(limit: number): Promise<DevUser[]>;
  abstract touchLastLogin(userId: string, at: Date): Promise<void>;
}

const activeUserSelect = { id: true, name: true, email: true, avatarUrl: true } as const;

@Injectable()
export class PrismaIdentityRepository extends IdentityRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findActiveUserById(userId: string): Promise<ActiveUser | null> {
    return this.prisma.client.user.findFirst({
      where: { id: userId, status: 'ACTIVE', deletedAt: null },
      select: activeUserSelect,
    });
  }

  findActiveUserByEmail(email: string): Promise<ActiveUser | null> {
    return this.prisma.client.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' }, status: 'ACTIVE', deletedAt: null },
      select: activeUserSelect,
    });
  }

  findActiveUserByIdentity(issuer: string, subject: string): Promise<ActiveUser | null> {
    return this.prisma.client.user.findFirst({
      where: { status: 'ACTIVE', deletedAt: null, identities: { some: { issuer, subject } } },
      select: activeUserSelect,
    });
  }

  listActiveUsers(limit: number): Promise<DevUser[]> {
    return this.prisma.client.user.findMany({
      where: { status: 'ACTIVE', deletedAt: null },
      select: { id: true, name: true, email: true },
      orderBy: { email: 'asc' },
      take: limit,
    });
  }

  async touchLastLogin(userId: string, at: Date): Promise<void> {
    await this.prisma.client.user.update({ where: { id: userId }, data: { lastLoginAt: at } });
  }
}
