import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FormService } from '@/api/form/form.service';
import { FormResponseRepositoryService } from '@/api/form-response/form-response.repository.service';
import { FormResponse } from '@/api/form-response/entities/form-response.entity';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

@Injectable()
export class FormResponseService {
  constructor(
    private readonly formResponseRepository: FormResponseRepositoryService,
    private readonly formService: FormService,
  ) {}

  async listByForm(
    organizationId: string,
    formId: string,
  ): Promise<FormResponse[]> {
    await this.formService.findOne(organizationId, formId);
    return this.formResponseRepository.listByForm(formId, organizationId);
  }

  async submitPublic(
    formIdOrSlug: string,
    values: Record<string, string | string[]>,
  ): Promise<{ responseId: string; redirectUrl?: string }> {
    const form = await this.formService.findPublic(formIdOrSlug);

    if (form.isClosed) {
      throw new BadRequestException('Form is closed');
    }
    if (form.settings?.closeAt != null && Date.now() > form.settings.closeAt) {
      throw new BadRequestException('Form has expired');
    }

    const blocks = Array.isArray(form.blocks) ? form.blocks : [];
    const inputBlockIds = blocks
      .filter(
        (b): b is { kind: string; id: string } =>
          !!b &&
          typeof b === 'object' &&
          (b as { kind?: string }).kind === 'input' &&
          typeof (b as { id?: string }).id === 'string',
      )
      .map((b) => b.id);
    const allowedKeys = new Set(inputBlockIds);
    const invalidKeys = Object.keys(values).filter((k) => !allowedKeys.has(k));
    if (invalidKeys.length > 0) {
      throw new BadRequestException(
        `Invalid or unknown field(s): ${invalidKeys.join(', ')}`,
      );
    }

    const answers: Record<string, string> = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [
        escapeHtml(key),
        Array.isArray(value)
          ? value.map((v) => escapeHtml(String(v))).join(', ')
          : escapeHtml(String(value ?? '')),
      ]),
    );

    const formId = String(form._id);
    const created = (await this.formResponseRepository.create({
      data: {
        organizationId: form.organizationId,
        formId,
        answers,
      },
    })) as { _id: { toString(): string } };

    return {
      responseId: String(created._id),
      redirectUrl: form.settings?.redirectUrl || undefined,
    };
  }
}
