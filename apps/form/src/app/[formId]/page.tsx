import { FormFiller, type PublicForm } from "@/components/FormFiller";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ formId: string }>;
};

async function fetchFormMeta(formId: string): Promise<PublicForm | null> {
  const base = (
    process.env.NEXT_PUBLIC_FORM_API_URL ?? "http://localhost:4001"
  ).replace(/\/$/, "");
  try {
    const res = await fetch(`${base}/f/${encodeURIComponent(formId)}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicForm | null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { formId } = await params;
  const form = await fetchFormMeta(formId);
  return {
    title: form?.title ?? "Naiveform",
    description:
      form?.description ??
      "Naiveform is a form builder that allows you to create forms in minutes.",
  };
}

export default async function FormPage({ params }: Props) {
  const { formId } = await params;
  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <FormFiller formIdOrSlug={formId} />
    </div>
  );
}
