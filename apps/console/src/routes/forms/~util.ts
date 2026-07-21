import { queryOptions } from "@tanstack/react-query";

import {
  createForm,
  listForms,
  type CreateFormInput,
  type FormRecord,
} from "@/lib/forms-store";

export const formsQueryKey = ["forms"] as const;

export function formsListQueryOptions(showArchivedOnly = false) {
  return queryOptions({
    queryKey: [...formsQueryKey, { showArchivedOnly }] as const,
    queryFn: (): Promise<FormRecord[]> => listForms({ showArchivedOnly }),
  });
}

export async function createFormMutationFn(
  input: CreateFormInput,
): Promise<FormRecord> {
  return createForm(input);
}

/** "Event form" -> "event-form-abc12def" */
export function createFormSlugFromTitle(title: string): string {
  const base = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
  const slugBase = base || "form";
  const random = crypto.randomUUID().slice(0, 8);
  return `${slugBase}-${random}`;
}
