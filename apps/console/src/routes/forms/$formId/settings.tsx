import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FormFieldInput } from "@/components/form/form-field-input";
import { FormFieldTextArea } from "@/components/form/form-field-textarea";
import {
  formQueryKey,
  formQueryOptions,
  formsQueryKey,
  updateFormMutationFn,
} from "./~util";

const settingsSchema = z.object({
  title: z.string().min(1, "Form name is required"),
  description: z.string().optional(),
  slug: z
    .string()
    .optional()
    .refine(
      (v) => !v || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v),
      "Use lowercase letters, numbers and hyphens only",
    ),
  limitOneResponsePerPerson: z.boolean(),
  confirmationMessage: z.string().optional(),
  redirectUrl: z
    .string()
    .optional()
    .refine(
      (v) => v === undefined || v === "" || /^https?:\/\/.+/.test(v),
      "Enter a valid URL or leave empty",
    ),
  closeAtDate: z.string().optional(),
  notificationEmails: z
    .string()
    .optional()
    .refine((v) => {
      if (!v || !v.trim()) return true;
      const emails = v
        .split(/[\n,]+/)
        .map((e) => e.trim())
        .filter(Boolean);
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emails.every((e) => valid.test(e));
    }, "Enter valid emails (one per line or comma-separated)"),
  isClosed: z.boolean(),
  archived: z.boolean(),
});

type SettingsValues = z.infer<typeof settingsSchema>;

export const Route = createFileRoute("/forms/$formId/settings")({
  component: FormSettingsPage,
});

function FormSettingsPage() {
  const { formId } = useParams({ from: "/forms/$formId/settings" });
  const queryClient = useQueryClient();
  const { data: form, isLoading } = useQuery(formQueryOptions(formId ?? ""));

  const updateMutation = useMutation({
    mutationFn: updateFormMutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: formQueryKey(formId ?? "") });
      void queryClient.invalidateQueries({ queryKey: formsQueryKey });
    },
  });

  const formRHF = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      title: "",
      description: "",
      slug: "",
      limitOneResponsePerPerson: false,
      confirmationMessage: "",
      redirectUrl: "",
      closeAtDate: "",
      notificationEmails: "",
      isClosed: false,
      archived: false,
    },
  });

  const hasSyncedRef = useRef(false);
  const prevFormIdRef = useRef(formId);
  useEffect(() => {
    if (!form) return;
    if (prevFormIdRef.current !== formId) {
      prevFormIdRef.current = formId;
      hasSyncedRef.current = false;
    }
    if (hasSyncedRef.current) return;
    hasSyncedRef.current = true;
    const s = form.settings;
    const closeAt = s?.closeAt;
    const closeAtDate =
      closeAt != null ? new Date(closeAt).toISOString().slice(0, 10) : "";
    formRHF.reset({
      title: form.title ?? "",
      description: form.description ?? "",
      slug: form.slug ?? "",
      limitOneResponsePerPerson: s?.limitOneResponsePerPerson ?? false,
      confirmationMessage: s?.confirmationMessage ?? "",
      redirectUrl: s?.redirectUrl ?? "",
      closeAtDate,
      notificationEmails: Array.isArray(s?.notificationEmails)
        ? s.notificationEmails.filter(Boolean).join("\n")
        : "",
      isClosed: form.isClosed ?? false,
      archived: form.archived ?? false,
    });
  }, [form, formId, formRHF]);

  const onSubmit = async (data: SettingsValues) => {
    if (!form) return;
    const closeAt =
      data.closeAtDate && data.closeAtDate.trim()
        ? new Date(data.closeAtDate + "T23:59:59.999Z").getTime()
        : undefined;
    const redirectUrl =
      typeof data.redirectUrl === "string" ? data.redirectUrl.trim() : "";
    try {
      await updateMutation.mutateAsync({
        id: formId ?? "",
        patch: {
          title: data.title.trim(),
          description: data.description?.trim() || undefined,
          slug: data.slug?.trim() || undefined,
          isClosed: data.isClosed,
          archived: data.archived,
          settings: {
            limitOneResponsePerPerson: data.limitOneResponsePerPerson,
            confirmationMessage: data.confirmationMessage?.trim() || undefined,
            redirectUrl: redirectUrl || undefined,
            webhooks: form.settings?.webhooks ?? [],
            notificationEmails: data.notificationEmails
              ? data.notificationEmails
                  .split(/[\n,]+/)
                  .map((e) => e.trim())
                  .filter(Boolean)
              : undefined,
            closeAt,
          },
        },
      });
      formRHF.reset(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save settings";
      const isSlugError = message.toLowerCase().includes("slug");
      if (isSlugError) {
        formRHF.setError("slug", { message });
      } else {
        formRHF.setError("root", { message });
      }
    }
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Loading…</div>;
  }
  if (!form) {
    return <div className="text-destructive">Form not found.</div>;
  }

  return (
    <div className="max-w-xl">
      <h2 className="text-lg font-semibold text-foreground mb-1">
        Form settings
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        Configure how your form collects responses and when it closes.
      </p>

      <form onSubmit={formRHF.handleSubmit(onSubmit)} className="space-y-6">
        <Controller
          name="title"
          control={formRHF.control}
          render={({ field, fieldState }) => (
            <FormFieldInput
              label="Form name"
              placeholder="Untitled form"
              required
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />
        <Controller
          name="description"
          control={formRHF.control}
          render={({ field, fieldState }) => (
            <FormFieldTextArea
              label="Form description"
              description="Optional short description shown to respondents."
              placeholder="Add a short description"
              rows={2}
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />
        <Controller
          name="slug"
          control={formRHF.control}
          render={({ field, fieldState }) => (
            <FormFieldInput
              label="Public URL slug"
              description="Used in the shareable form URL (e.g. event-form-abc12). Letters, numbers and hyphens only."
              placeholder="my-form"
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-foreground">
            Response options
          </legend>
          <Controller
            name="limitOneResponsePerPerson"
            control={formRHF.control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="limitOneResponsePerPerson"
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                />
                <Label htmlFor="limitOneResponsePerPerson">
                  Limit to one response per person
                </Label>
              </div>
            )}
          />
        </fieldset>

        <Controller
          name="confirmationMessage"
          control={formRHF.control}
          render={({ field, fieldState }) => (
            <FormFieldTextArea
              label="Confirmation message"
              description="Shown after someone submits the form (optional)."
              placeholder="Thanks for your response!"
              rows={2}
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="redirectUrl"
          control={formRHF.control}
          render={({ field, fieldState }) => (
            <FormFieldInput
              label="Redirect URL after submit"
              type="url"
              placeholder="https://..."
              description="Leave empty to show the confirmation message on the same page."
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="notificationEmails"
          control={formRHF.control}
          render={({ field, fieldState }) => (
            <FormFieldTextArea
              label="Emails for new response notifications"
              placeholder="you@example.com"
              description="One email per line or comma-separated. All receive a notification when someone submits (optional)"
              rows={3}
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="closeAtDate"
          control={formRHF.control}
          render={({ field, fieldState }) => (
            <FormFieldInput
              label="Close form on date"
              type="date"
              description="Form will stop accepting responses after this date (optional)."
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />

        <p className="text-sm text-muted-foreground">
          Webhook URLs and delivery logs are on the{" "}
          <Link
            to="/forms/$formId/webhooks"
            params={{ formId }}
            className="text-primary hover:underline"
          >
            Webhooks
          </Link>{" "}
          tab.
        </p>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-foreground">Status</legend>
          <Controller
            name="isClosed"
            control={formRHF.control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isClosed"
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                />
                <Label htmlFor="isClosed">
                  Form is closed (stop accepting responses)
                </Label>
              </div>
            )}
          />
          <div className="bg-destructive/30 py-2 px-1">
            <Controller
              name="archived"
              control={formRHF.control}
              render={({ field }) => (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="archived"
                    checked={field.value}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                  />
                  <Label htmlFor="archived">
                    Archive form (hide from dashboard, keep data)
                  </Label>
                </div>
              )}
            />
          </div>
        </fieldset>

        {formRHF.formState.errors.root && (
          <p className="text-sm text-destructive" role="alert">
            {formRHF.formState.errors.root.message}
          </p>
        )}

        <Button type="submit" disabled={formRHF.formState.isSubmitting}>
          {formRHF.formState.isSubmitting ? "Saving…" : "Save settings"}
        </Button>
      </form>
    </div>
  );
}
