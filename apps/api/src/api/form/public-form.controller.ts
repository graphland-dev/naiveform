import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Res,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import type { Response } from 'express';
import { IsObject } from 'class-validator';
import { FormService } from '@/api/form/form.service';
import { FormResponseService } from '@/api/form-response/form-response.service';

class SubmitPublicFormDto {
  @IsObject()
  values!: Record<string, string | string[]>;
}

@ApiTags('Public forms')
@AllowAnonymous()
@Controller()
export class PublicFormController {
  constructor(
    private readonly formService: FormService,
    private readonly formResponseService: FormResponseService,
  ) {}

  @Get('f/:formIdOrSlug')
  @ApiOperation({ summary: 'Get a public form by id or slug' })
  async getForm(@Param('formIdOrSlug') formIdOrSlug: string) {
    try {
      const form = await this.formService.findPublic(formIdOrSlug);
      return {
        _id: String(form._id),
        id: String(form._id),
        title: form.title,
        description: form.description ?? null,
        blocks: form.blocks ?? [],
        slug: form.slug ?? null,
        isClosed: form.isClosed ?? false,
        archived: form.archived ?? false,
        settings: {
          confirmationMessage: form.settings?.confirmationMessage,
          redirectUrl: form.settings?.redirectUrl,
          closeAt: form.settings?.closeAt,
          limitOneResponsePerPerson:
            form.settings?.limitOneResponsePerPerson,
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        return null;
      }
      throw error;
    }
  }

  @Post('f/:formIdOrSlug')
  @ApiOperation({ summary: 'Submit a public form response (JSON)' })
  async submitForm(
    @Param('formIdOrSlug') formIdOrSlug: string,
    @Body() body: SubmitPublicFormDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.formResponseService.submitPublic(
      formIdOrSlug,
      body.values ?? {},
    );

    if (result.redirectUrl) {
      res.status(302);
      res.setHeader('Location', result.redirectUrl);
      return { redirect: result.redirectUrl, responseId: result.responseId };
    }

    return {
      message: 'Response recorded',
      responseId: result.responseId,
    };
  }

  @Post('form-submission/:formIdOrSlug')
  @ApiOperation({ summary: 'Submit a public form response (alias)' })
  async submitFormAlias(
    @Param('formIdOrSlug') formIdOrSlug: string,
    @Body() body: SubmitPublicFormDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.submitForm(formIdOrSlug, body, res);
  }
}
