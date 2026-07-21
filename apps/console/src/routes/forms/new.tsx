import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormFieldInput } from "@/components/form/form-field-input";
import { FormFieldTextArea } from "@/components/form/form-field-textarea";
import { getTemplateById } from "@/lib/templates.config";
import {
  createFormMutationFn,
  createFormSlugFromTitle,
  formsQueryKey,
} from "./~util";

const newFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
});

type NewFormValues = z.infer<typeof newFormSchema>;

export const Route = createFileRoute("/forms/new")({
  validateSearch: z.object({ templateId: z.string().optional() }),
  component: NewFormPage,
});

function NewFormPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { templateId } = Route.useSearch();
  const template = templateId ? getTemplateById(templateId) : undefined;

  const createMutation = useMutation({
    mutationFn: createFormMutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: formsQueryKey });
    },
  });

  const form = useForm<NewFormValues>({
    resolver: zodResolver(newFormSchema),
    defaultValues: {
      title: template?.form.title ?? "",
      description: template?.form.description ?? "",
    },
  });

  const {
    handleSubmit,
    control,
    formState: { isSubmitting },
    setError,
  } = form;

  const onSubmit = async (data: NewFormValues) => {
    try {
      const title = data.title.trim() || "Untitled form";
      const created = await createMutation.mutateAsync({
        title,
        description: data.description?.trim() || undefined,
        blocks: template?.form.blocks,
        slug: createFormSlugFromTitle(title),
      });
      navigate({
        to: "/forms/$formId",
        params: { formId: created.id },
      });
    } catch (err) {
      setError("root", {
        message:
          err instanceof Error ? err.message : "Failed to create form",
      });
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-foreground">Create a new form</h1>
      <p className="mt-1 text-muted-foreground">
        Give your form a title and optional description.
      </p>
      <form
        id="new-form"
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 space-y-4"
      >
        <Controller
          name="title"
          control={control}
          render={({ field, fieldState }) => (
            <FormFieldInput
              label="Form title"
              placeholder="Untitled form"
              required
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />
        <Controller
          name="description"
          control={control}
          render={({ field, fieldState }) => (
            <FormFieldTextArea
              label="Description (optional)"
              placeholder="Add a short description for respondents"
              rows={3}
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />
        {form.formState.errors.root && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.root.message}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating…" : "Create form"}
          </Button>
          <Button type="button" variant="outline" asChild disabled={isSubmitting}>
            <Link to="/">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
