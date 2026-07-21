import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UserSessionGuard } from '@/authorization/decorators/user-session-guard.decorator';
import { OrganizationId } from '@/authorization/decorators/organization-id.decorator';
import { CommonPaginationDto } from '@/common/dto/CommonPaginationDto';
import { Form } from '@/api/form/entities/form.entity';
import { CreateFormInput, UpdateFormInput } from '@/api/form/dto/form.dto';
import { FormService, FormsWithPagination } from '@/api/form/form.service';

@Resolver(() => Form)
@UserSessionGuard()
export class FormResolver {
  constructor(private readonly formService: FormService) {}

  @Query(() => FormsWithPagination, { name: 'forms__forms' })
  forms(
    @OrganizationId() organizationId: string,
    @Args('where', { nullable: true }) where?: CommonPaginationDto,
    @Args('archivedOnly', { type: () => Boolean, nullable: true })
    archivedOnly?: boolean,
  ): Promise<FormsWithPagination> {
    return this.formService.findAll(
      organizationId,
      where ?? ({ page: 1, limit: 50 } as CommonPaginationDto),
      archivedOnly ?? false,
    );
  }

  @Query(() => Form, { name: 'forms__form' })
  form(
    @OrganizationId() organizationId: string,
    @Args('id') id: string,
  ): Promise<Form> {
    return this.formService.findOne(organizationId, id);
  }

  @Mutation(() => Form, { name: 'forms__createForm' })
  createForm(
    @OrganizationId() organizationId: string,
    @Args('body') body: CreateFormInput,
  ): Promise<Form> {
    return this.formService.create(organizationId, body);
  }

  @Mutation(() => Form, { name: 'forms__updateForm' })
  updateForm(
    @OrganizationId() organizationId: string,
    @Args('id') id: string,
    @Args('body') body: UpdateFormInput,
  ): Promise<Form> {
    return this.formService.update(organizationId, id, body);
  }

  @Mutation(() => Boolean, { name: 'forms__removeForm' })
  removeForm(
    @OrganizationId() organizationId: string,
    @Args('id') id: string,
  ): Promise<boolean> {
    return this.formService.remove(organizationId, id);
  }
}
