"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { TitleForm } from "@/features/admin/components/title-form";
import { createShow, slugify } from "@/features/admin/services/admin-catalog.client";
import { showFromForm } from "@/features/admin/services/title-form";
import { ROUTES } from "@/lib/constants";

/** Creates a draft title, then opens it to add the image and videos. */
export function NewTitle() {
  const router = useRouter();
  const [idTaken, setIdTaken] = useState(false);

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <header>
        <Link href={ROUTES.admin} className="text-sm font-semibold text-accent hover:underline">
          ← All titles
        </Link>
        <h1 className="font-display text-4xl font-extrabold tracking-tight">New title</h1>
        <p className="text-soft">
          It starts as a draft. Next you’ll add the background image and videos, then publish.
        </p>
      </header>
      {idTaken ? (
        <p role="alert" className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">
          A title with this name already exists. Choose a different name.
        </p>
      ) : null}
      <TitleForm
        submitLabel="Create title"
        onSubmit={async (values) => {
          // Titles in non-Latin scripts have no URL-safe letters; give them a generated id.
          const id = slugify(values.title) || `title-${Date.now().toString(36)}`;
          setIdTaken(false);
          try {
            await createShow(id, showFromForm(values));
          } catch (error) {
            if (error instanceof Error && error.message === "id-taken") {
              setIdTaken(true);
              return;
            }
            throw error;
          }
          router.push(`${ROUTES.adminTitle}/${id}`);
        }}
      />
    </div>
  );
}
