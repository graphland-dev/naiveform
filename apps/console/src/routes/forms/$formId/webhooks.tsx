import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HelpCircle, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formQueryKey,
  formQueryOptions,
  formWebhookLogsQueryOptions,
  formsQueryKey,
  updateFormMutationFn,
} from "./~util";

const WEBHOOK_PAYLOAD_EXAMPLE = {
  answers: {
    Email: "juqol@mailinator.com",
    "Full name": "Sit quasi quia quos ",
    "Phone number": "Inventore ut eos au",
  },
  formId: "j575b59bka9zt12b58xv2c8yfn81ddej",
  formTitle: "Event Registration",
  responseId: "j9703s523a2sr9kf2defzzy91581dq35",
  submittedAt: 1771452682412.579,
};

export const Route = createFileRoute("/forms/$formId/webhooks")({
  component: FormWebhooksPage,
});

function FormWebhooksPage() {
  const { formId } = useParams({ from: "/forms/$formId/webhooks" });
  const queryClient = useQueryClient();
  const { data: form, isLoading: formLoading } = useQuery(
    formQueryOptions(formId ?? ""),
  );
  const { data: logs = [], isLoading: logsLoading } = useQuery(
    formWebhookLogsQueryOptions(formId ?? ""),
  );
  const updateMutation = useMutation({
    mutationFn: updateFormMutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: formQueryKey(formId ?? ""),
      });
      void queryClient.invalidateQueries({ queryKey: formsQueryKey });
    },
  });
  const [webhookUrls, setWebhookUrls] = useState<string[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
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
    const urls = (
      Array.isArray(form.settings?.webhooks) ? form.settings.webhooks : []
    ) as string[];
    queueMicrotask(() => setWebhookUrls(urls));
  }, [form, formId]);

  const handleSaveWebhooks = async () => {
    if (!form) return;
    setSaveError(null);
    setSaving(true);
    const trimmed = webhookUrls.map((u) => u.trim()).filter((u) => u.length > 0);
    try {
      await updateMutation.mutateAsync({
        id: formId ?? "",
        patch: {
          settings: {
            ...form.settings,
            webhooks: trimmed,
          },
        },
      });
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save webhooks",
      );
    } finally {
      setSaving(false);
    }
  };

  if (formLoading || logsLoading) {
    return <div className="text-muted-foreground">Loading webhooks…</div>;
  }
  if (!form) {
    return <div className="text-destructive">Form not found.</div>;
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Webhook URLs</h2>
          <p className="text-sm text-muted-foreground">
            We&apos;ll POST the submission payload (form title, response ID,
            submitted at, answers) to each URL when someone submits the form.
          </p>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-1.5">
            <span className="block text-sm font-medium text-foreground">
              Endpoints
            </span>
            <span className="relative inline-flex group">
              <button
                type="button"
                className="rounded p-0.5 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Example webhook payload"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
              <span className="absolute left-0 bottom-full z-50 mb-1.5 hidden w-[min(400px,90vw)] rounded-md border border-border bg-popover px-3 py-2.5 shadow-md group-hover:block">
                <span className="text-xs font-medium text-foreground">
                  Example payload (POST body)
                </span>
                <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap wrap-break-word text-xs text-muted-foreground">
                  {JSON.stringify(WEBHOOK_PAYLOAD_EXAMPLE, null, 2)}
                </pre>
              </span>
            </span>
          </div>
          <div className="space-y-2">
            {webhookUrls.map((url, i) => (
              <div key={i} className="flex gap-2 items-start">
                <div className="flex-1 space-y-1.5">
                  <label
                    htmlFor={`webhook-${i}`}
                    className="block text-sm font-medium text-foreground"
                  >
                    Webhook {i + 1}
                  </label>
                  <Input
                    id={`webhook-${i}`}
                    type="text"
                    value={url}
                    onChange={(e) =>
                      setWebhookUrls((prev) => {
                        const next = [...prev];
                        next[i] = e.target.value;
                        return next;
                      })
                    }
                    placeholder="https://your-server.com/webhook"
                    className="w-full"
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-muted-foreground hover:text-destructive mt-8"
                  onClick={() =>
                    setWebhookUrls((prev) => prev.filter((_, j) => j !== i))
                  }
                  aria-label="Remove webhook"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setWebhookUrls((prev) => [...prev, ""])}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Add webhook URL
            </Button>
          </div>
          {saveError && (
            <p className="text-sm text-destructive" role="alert">
              {saveError}
            </p>
          )}
          <Button type="button" onClick={handleSaveWebhooks} disabled={saving}>
            {saving ? "Saving…" : "Save webhooks"}
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Delivery logs
          </h2>
          <p className="text-sm text-muted-foreground">
            Recent webhook delivery attempts for this form.
          </p>
        </div>
        {logs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No deliveries yet. Submissions will appear here once webhooks are
            configured and a response is submitted.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    Time
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    Response
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    URL
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-border last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString(undefined, {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-foreground">
                      {log.responseId.slice(-8)}
                    </td>
                    <td
                      className="px-4 py-3 text-foreground max-w-[280px] truncate"
                      title={log.url}
                    >
                      {log.url}
                    </td>
                    <td className="px-4 py-3">
                      {log.success ? (
                        <span className="text-green-600 dark:text-green-400">
                          {log.statusCode ?? "OK"}
                        </span>
                      ) : (
                        <span
                          className="text-destructive"
                          title={log.errorMessage}
                        >
                          {log.statusCode ?? "Error"}
                          {log.errorMessage && (
                            <span className="block truncate max-w-[220px] text-xs text-muted-foreground">
                              {log.errorMessage}
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
