import { Args, Query, Resolver } from '@nestjs/graphql';
import { UserSessionGuard } from '@/authorization/decorators/user-session-guard.decorator';
import { OrganizationId } from '@/authorization/decorators/organization-id.decorator';
import { FormResponse } from '@/api/form-response/entities/form-response.entity';
import { FormResponseService } from '@/api/form-response/form-response.service';

@Resolver(() => FormResponse)
@UserSessionGuard()
export class FormResponseResolver {
  constructor(private readonly formResponseService: FormResponseService) {}

  @Query(() => [FormResponse], { name: 'forms__responses' })
  responses(
    @OrganizationId() organizationId: string,
    @Args('formId') formId: string,
  ): Promise<FormResponse[]> {
    return this.formResponseService.listByForm(organizationId, formId);
  }
}
