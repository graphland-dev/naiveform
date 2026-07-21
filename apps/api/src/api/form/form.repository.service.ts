import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { and, eq } from '@/common/database/persistence-query-builder';
import { PersistenceRepositoryService } from '@/common/database/persistence.repository.service';
import { Form, FormDocument } from '@/api/form/entities/form.entity';

@Injectable()
export class FormRepositoryService extends PersistenceRepositoryService<FormDocument> {
  constructor(
    @InjectModel(Form.name)
    public readonly formModel: Model<FormDocument>,
  ) {
    super(formModel);
  }

  findByIdForOrganization(
    id: string,
    organizationId: string,
  ): Promise<FormDocument | null> {
    return this.findOne({
      where: and(eq('_id', id), eq('organizationId', organizationId)),
    }) as Promise<FormDocument | null>;
  }

  findBySlugForOrganization(
    slug: string,
    organizationId: string,
  ): Promise<FormDocument | null> {
    return this.findOne({
      where: and(eq('slug', slug), eq('organizationId', organizationId)),
    }) as Promise<FormDocument | null>;
  }

  findById(id: string): Promise<FormDocument | null> {
    return this.findOne({
      where: eq('_id', id),
    }) as Promise<FormDocument | null>;
  }

  findBySlug(slug: string): Promise<FormDocument | null> {
    return this.findOne({
      where: eq('slug', slug),
    }) as Promise<FormDocument | null>;
  }
}
