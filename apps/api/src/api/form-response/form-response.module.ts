import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  FormResponse,
  FormResponseSchema,
} from '@/api/form-response/entities/form-response.entity';
import { FormResponseRepositoryService } from '@/api/form-response/form-response.repository.service';
import { FormResponseService } from '@/api/form-response/form-response.service';
import { FormResponseResolver } from '@/api/form-response/form-response.resolver';
import { FormModule } from '@/api/form/form.module';
import { PublicFormController } from '@/api/form/public-form.controller';

@Module({
  imports: [
    FormModule,
    MongooseModule.forFeature([
      { name: FormResponse.name, schema: FormResponseSchema },
    ]),
  ],
  controllers: [PublicFormController],
  providers: [
    FormResponseRepositoryService,
    FormResponseService,
    FormResponseResolver,
  ],
  exports: [FormResponseService, FormResponseRepositoryService],
})
export class FormResponseModule {}
