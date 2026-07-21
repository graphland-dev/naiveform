import { Module } from '@nestjs/common';
import { HealthResolver } from '@/graphql/health.resolver';

@Module({
  providers: [HealthResolver],
})
export class GraphqlHealthModule {}
