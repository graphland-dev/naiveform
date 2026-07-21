import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq } from '@/common/database/persistence-query-builder';
import {
  SortType as PersistenceSortType,
} from '@/common/database/persistence.repository.service';
import {
  CommonPaginationDto,
  SortType,
} from '@/common/dto/CommonPaginationDto';
import { Paginated } from '@/common/common-models/pagination-object';
import { ObjectType } from '@nestjs/graphql';
import { FormRepositoryService } from '@/api/form/form.repository.service';
import { Form, FormDocument } from '@/api/form/entities/form.entity';
import { CreateFormInput, UpdateFormInput } from '@/api/form/dto/form.dto';

@ObjectType()
export class FormsWithPagination extends Paginated(Form) {}

@Injectable()
export class FormService {
  constructor(private readonly formRepository: FormRepositoryService) {}

  async create(
    organizationId: string,
    input: CreateFormInput,
  ): Promise<FormDocument> {
    const slug = input.slug?.trim() || undefined;
    if (slug) {
      const existing = await this.formRepository.findBySlugForOrganization(
        slug,
        organizationId,
      );
      if (existing) {
        throw new ConflictException('Slug is already in use');
      }
    }

    return (await this.formRepository.create({
      data: {
        organizationId,
        title: input.title.trim() || 'Untitled form',
        description: input.description?.trim() || undefined,
        blocks: input.blocks ?? [],
        slug,
        settings: input.settings,
        archived: false,
        isClosed: false,
      },
    })) as FormDocument;
  }

  async findAll(
    organizationId: string,
    where: CommonPaginationDto,
    archivedOnly = false,
  ): Promise<FormsWithPagination> {
    const page = where.page ?? 1;
    const limit = where.limit ?? 50;

    const result = await this.formRepository.findAllWithPagination({
      where: and(
        eq('organizationId', organizationId),
        eq('archived', archivedOnly),
      ),
      pagination: {
        page,
        limit,
        sortBy: where.sortBy ?? 'updatedAt',
        sort:
          where.sort === SortType.ASC
            ? PersistenceSortType.ASC
            : PersistenceSortType.DESC,
      },
    });

    return {
      nodes: result.data as Form[],
      meta: {
        currentPage: result.meta.currentPage,
        hasNextPage: result.meta.hasNextPage,
        totalCount: result.meta.totalCount,
        totalPages: result.meta.totalPages,
      },
    };
  }

  async findOne(
    organizationId: string,
    id: string,
  ): Promise<FormDocument> {
    const form = await this.formRepository.findByIdForOrganization(
      id,
      organizationId,
    );
    if (!form) {
      throw new NotFoundException('Form not found');
    }
    return form;
  }

  /** Public fill page: resolve by Mongo id or slug (no org required). */
  async findPublic(idOrSlug: string): Promise<FormDocument> {
    const trimmed = idOrSlug.trim();
    if (!trimmed) {
      throw new NotFoundException('Form not found');
    }

    let form: FormDocument | null = null;
    if (/^[a-f\d]{24}$/i.test(trimmed)) {
      form = await this.formRepository.findById(trimmed);
    }
    if (!form) {
      form = await this.formRepository.findBySlug(trimmed);
    }
    if (!form || form.archived) {
      throw new NotFoundException('Form not found');
    }
    return form;
  }

  async update(
    organizationId: string,
    id: string,
    input: UpdateFormInput,
  ): Promise<FormDocument> {
    await this.findOne(organizationId, id);

    if (input.slug !== undefined && input.slug.trim()) {
      const slug = input.slug.trim();
      const existing = await this.formRepository.findBySlugForOrganization(
        slug,
        organizationId,
      );
      if (existing && String(existing._id) !== id) {
        throw new ConflictException('Slug is already in use');
      }
    }

    const data: Record<string, unknown> = {};
    if (input.title !== undefined) {
      data.title = input.title.trim() || 'Untitled form';
    }
    if (input.description !== undefined) {
      data.description = input.description.trim() || undefined;
    }
    if (input.blocks !== undefined) {
      data.blocks = input.blocks;
    }
    if (input.slug !== undefined) {
      data.slug = input.slug.trim() || undefined;
    }
    if (input.isClosed !== undefined) {
      data.isClosed = input.isClosed;
    }
    if (input.archived !== undefined) {
      data.archived = input.archived;
    }
    if (input.settings !== undefined) {
      data.settings = input.settings;
    }

    const result = await this.formRepository.update({
      where: and(eq('_id', id), eq('organizationId', organizationId)),
      data,
    });

    if (!result.isUpdated || !result.document) {
      throw new NotFoundException('Form not found');
    }

    return result.document as FormDocument;
  }

  async remove(organizationId: string, id: string): Promise<boolean> {
    await this.findOne(organizationId, id);
    await this.formRepository.deleteOne({
      where: and(eq('_id', id), eq('organizationId', organizationId)),
    });
    return true;
  }
}
