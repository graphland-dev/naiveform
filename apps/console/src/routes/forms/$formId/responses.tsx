import { createFileRoute, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { getFormBlocks, isInputBlock } from "@repo/types";
import type { FormResponseRecord } from "@/lib/forms-store";
import { formQueryOptions, formResponsesQueryOptions } from "./~util";

export const Route = createFileRoute("/forms/$formId/responses")({
  component: FormResponsesPage,
});

function escapeCsvCell(val: string): string {
  if (/[",\n\r]/.test(val)) return `"${val.replace(/"/g, '""')}"`;
  return val;
}

function formatAnswerForCsv(
  value: string | string[] | number | undefined,
): string {
  if (value === undefined) return "";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "number") {
    if (value > 1e12) {
      return new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
    return String(value);
  }
  return String(value);
}

function formatAnswer(value: string | string[] | number | undefined): string {
  return formatAnswerForCsv(value);
}

function FormResponsesPage() {
  const { formId } = useParams({ from: "/forms/$formId/responses" });
  const { data: form, isLoading: formLoading } = useQuery(
    formQueryOptions(formId ?? ""),
  );
  const { data: responses = [], isLoading: responsesLoading } = useQuery(
    formResponsesQueryOptions(formId ?? ""),
  );

  if (formLoading || responsesLoading) {
    return <div className="text-muted-foreground">Loading responses…</div>;
  }
  if (!form) {
    return <div className="text-destructive">Form not found.</div>;
  }

  const blocks = getFormBlocks(form);
  const inputBlocks = blocks.filter(isInputBlock);

  const exportCsv = () => {
    const headers = [
      "Submitted",
      ...inputBlocks.map((b) => b.title || "(Untitled)"),
    ];
    const rows = responses.map((r: FormResponseRecord) => [
      new Date(r.createdAt).toLocaleString(undefined, {
        dateStyle: "short",
        timeStyle: "short",
      }),
      ...inputBlocks.map((b) =>
        formatAnswerForCsv(r.answers[b.title] ?? r.answers[b.id]),
      ),
    ]);
    const csvContent = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) => row.map(escapeCsvCell).join(",")),
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${form.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-responses.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Responses</h2>
          <p className="text-muted-foreground text-sm">
            {responses.length}{" "}
            {responses.length === 1 ? "response" : "responses"}
          </p>
        </div>
        {responses.length > 0 && (
          <Button variant="outline" size="sm" onClick={exportCsv}>
            Export CSV
          </Button>
        )}
      </div>

      {responses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
          No responses yet. Share your form to start collecting.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-foreground">
                  Submitted
                </th>
                {inputBlocks.map((b) => (
                  <th
                    key={b.id}
                    className="px-4 py-3 text-left font-medium text-foreground"
                  >
                    {b.title || "(Untitled)"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {responses.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-border last:border-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(r.createdAt).toLocaleString(undefined, {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                  {inputBlocks.map((b) => (
                    <td
                      key={b.id}
                      className="px-4 py-3 text-foreground max-w-[200px] truncate"
                      title={formatAnswer(
                        r.answers[b.title] ?? r.answers[b.id],
                      )}
                    >
                      {formatAnswer(r.answers[b.title] ?? r.answers[b.id])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
