import { queryOptions } from "@tanstack/react-query";

import {
  getForm,
  listResponses,
  listWebhookLogs,
  updateForm,
  type FormRecord,
  type FormResponseRecord,
  type UpdateFormPatch,
  type WebhookLogRecord,
} from "@/lib/forms-store";
import { formsQueryKey } from "../~util";

export const formQueryKey = (id: string) => ["form", id] as const;

export function formQueryOptions(id: string) {
  return queryOptions({
    queryKey: formQueryKey(id),
    queryFn: (): Promise<FormRecord | null> => getForm(id),
    enabled: Boolean(id),
  });
}

export function formResponsesQueryOptions(formId: string) {
  return queryOptions({
    queryKey: ["form-responses", formId] as const,
    queryFn: (): Promise<FormResponseRecord[]> => listResponses(formId),
    enabled: Boolean(formId),
  });
}

export function formWebhookLogsQueryOptions(formId: string) {
  return queryOptions({
    queryKey: ["form-webhook-logs", formId] as const,
    queryFn: (): Promise<WebhookLogRecord[]> => listWebhookLogs(formId),
    enabled: Boolean(formId),
  });
}

export async function updateFormMutationFn({
  id,
  patch,
}: {
  id: string;
  patch: UpdateFormPatch;
}): Promise<FormRecord> {
  return updateForm(id, patch);
}

export { formsQueryKey };
