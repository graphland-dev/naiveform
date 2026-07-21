import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Form, FormSchema } from '@/api/form/entities/form.entity';
import { FormRepositoryService } from '@/api/form/form.repository.service';
import { FormService } from '@/api/form/form.service';
import { FormResolver } from '@/api/form/form.resolver';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Form.name, schema: FormSchema }]),
  ],
  providers: [FormRepositoryService, FormService, FormResolver],
  exports: [FormService, FormRepositoryService],
})
export class FormModule {}
