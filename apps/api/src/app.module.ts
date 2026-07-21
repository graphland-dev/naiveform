import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import config from '@/config';
import {
  envValidationOptions,
  envValidationSchema,
} from '@/config/env.validation';
import { AuthModule } from '@/auth/auth.module';
import { AuthorizationModule } from '@/authorization/authorization.module';
import { DatabaseModule } from '@/common/database/database.module';
import { RedisModule } from '@/common/redis/redis.module';
import { QueueBoardModule } from '@/common/queue-board/queue-board.module';
import { StorageModule } from '@/common/storage/storage.module';
import { GraphqlHealthModule } from '@/graphql/graphql-health.module';
import { FormModule } from '@/api/form/form.module';
import { FormResponseModule } from '@/api/form-response/form-response.module';
import { UploadModule } from '@/api/upload/upload.module';
import { AppController } from '@/app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: config,
      validationSchema: envValidationSchema,
      validationOptions: envValidationOptions,
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      graphiql: true,
      context: ({ req, res }) => ({ req, res }),
    }),
    AuthModule,
    AuthorizationModule,
    DatabaseModule,
    RedisModule,
    QueueBoardModule,
    StorageModule,
    GraphqlHealthModule,
    FormModule,
    FormResponseModule,
    UploadModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
