import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { and, eq } from '@/common/database/persistence-query-builder';
import {
  PersistenceRepositoryService,
  SortType,
} from '@/common/database/persistence.repository.service';
import {
  FormResponse,
  FormResponseDocument,
} from '@/api/form-response/entities/form-response.entity';

@Injectable()
export class FormResponseRepositoryService extends PersistenceRepositoryService<FormResponseDocument> {
  constructor(
    @InjectModel(FormResponse.name)
    public readonly formResponseModel: Model<FormResponseDocument>,
  ) {
    super(formResponseModel);
  }

  async listByForm(
    formId: string,
    organizationId: string,
  ): Promise<FormResponseDocument[]> {
    const result = await this.findAllWithPagination({
      where: and(eq('formId', formId), eq('organizationId', organizationId)),
      pagination: {
        page: 1,
        limit: 500,
        sortBy: 'createdAt',
        sort: SortType.DESC,
      },
    });
    return result.data as FormResponseDocument[];
  }
}
