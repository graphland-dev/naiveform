import type { FormBlock } from "@repo/types";
import { gql, gqlClient } from "@/lib/gql-client";

export type FormSettings = {
  limitOneResponsePerPerson?: boolean;
  confirmationMessage?: string;
  redirectUrl?: string;
  webhooks?: string[];
  notificationEmails?: string[];
  closeAt?: number;
};

export type FormRecord = {
  id: string;
  title: string;
  description?: string;
  blocks: FormBlock[];
  archived?: boolean;
  isClosed?: boolean;
  settings?: FormSettings;
  updatedAt: number;
  createdAt: number;
  slug?: string;
};

export type CreateFormInput = {
  title: string;
  description?: string;
  blocks?: FormBlock[];
  slug?: string;
  settings?: FormSettings;
};

export type UpdateFormPatch = Partial<
  Pick<
    FormRecord,
    | "title"
    | "description"
    | "blocks"
    | "archived"
    | "isClosed"
    | "settings"
    | "slug"
  >
>;

export type FormResponseRecord = {
  id: string;
  formId: string;
  answers: Record<string, string | string[] | number | undefined>;
  createdAt: number;
};

export type WebhookLogRecord = {
  id: string;
  formId: string;
  responseId: string;
  url: string;
  success: boolean;
  statusCode?: number;
  errorMessage?: string;
  createdAt: number;
};

type GqlForm = {
  _id: string;
  title: string;
  description?: string | null;
  blocks?: FormBlock[] | null;
  archived?: boolean | null;
  isClosed?: boolean | null;
  settings?: FormSettings | null;
  slug?: string | null;
  createdAt: string;
  updatedAt: string;
};

type GqlFormResponse = {
  _id: string;
  formId: string;
  answers: Record<string, string | string[] | number | undefined>;
  createdAt: string;
};

function mapForm(form: GqlForm): FormRecord {
  return {
    id: form._id,
    title: form.title,
    description: form.description ?? undefined,
    blocks: form.blocks ?? [],
    archived: form.archived ?? false,
    isClosed: form.isClosed ?? false,
    settings: form.settings ?? undefined,
    slug: form.slug ?? undefined,
    createdAt: new Date(form.createdAt).getTime(),
    updatedAt: new Date(form.updatedAt).getTime(),
  };
}

function mapResponse(row: GqlFormResponse): FormResponseRecord {
  return {
    id: row._id,
    formId: row.formId,
    answers: row.answers ?? {},
    createdAt: new Date(row.createdAt).getTime(),
  };
}

const FORM_FIELDS = `
  _id
  title
  description
  blocks
  archived
  isClosed
  settings {
    limitOneResponsePerPerson
    confirmationMessage
    redirectUrl
    webhooks
    notificationEmails
    closeAt
  }
  slug
  createdAt
  updatedAt
`;

export async function listForms({
  showArchivedOnly = false,
}: { showArchivedOnly?: boolean } = {}): Promise<FormRecord[]> {
  const data = await gqlClient.request<{
    forms__forms: { nodes: GqlForm[] };
  }>(
    gql`
      query FormsList($archivedOnly: Boolean) {
        forms__forms(archivedOnly: $archivedOnly, where: { page: 1, limit: 100 }) {
          nodes {
            ${FORM_FIELDS}
          }
        }
      }
    `,
    { archivedOnly: showArchivedOnly },
  );

  return (data?.forms__forms.nodes ?? []).map(mapForm);
}

export async function getForm(id: string): Promise<FormRecord | null> {
  if (!id) return null;
  try {
    const data = await gqlClient.request<{ forms__form: GqlForm }>(
      gql`
        query Form($id: String!) {
          forms__form(id: $id) {
            ${FORM_FIELDS}
          }
        }
      `,
      { id },
    );
    return data?.forms__form ? mapForm(data.forms__form) : null;
  } catch {
    return null;
  }
}

export async function createForm(input: CreateFormInput): Promise<FormRecord> {
  const data = await gqlClient.request<{ forms__createForm: GqlForm }>(
    gql`
      mutation CreateForm($body: CreateFormInput!) {
        forms__createForm(body: $body) {
          ${FORM_FIELDS}
        }
      }
    `,
    {
      body: {
        title: input.title,
        description: input.description,
        blocks: input.blocks,
        slug: input.slug,
        settings: input.settings,
      },
    },
  );

  if (!data?.forms__createForm) {
    throw new Error("Failed to create form");
  }
  return mapForm(data.forms__createForm);
}

export async function updateForm(
  id: string,
  patch: UpdateFormPatch,
): Promise<FormRecord> {
  const data = await gqlClient.request<{ forms__updateForm: GqlForm }>(
    gql`
      mutation UpdateForm($id: String!, $body: UpdateFormInput!) {
        forms__updateForm(id: $id, body: $body) {
          ${FORM_FIELDS}
        }
      }
    `,
    { id, body: patch },
  );

  if (!data?.forms__updateForm) {
    throw new Error("Form not found");
  }
  return mapForm(data.forms__updateForm);
}

export async function listResponses(
  formId: string,
): Promise<FormResponseRecord[]> {
  const data = await gqlClient.request<{ forms__responses: GqlFormResponse[] }>(
    gql`
      query FormResponses($formId: String!) {
        forms__responses(formId: $formId) {
          _id
          formId
          answers
          createdAt
        }
      }
    `,
    { formId },
  );

  return (data?.forms__responses ?? []).map(mapResponse);
}

export async function listWebhookLogs(_formId: string): Promise<WebhookLogRecord[]> {
  return [];
}
