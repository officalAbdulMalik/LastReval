import { z } from "zod";

import { AGE_RATINGS, GENRES, HIGHLIGHTS } from "@/features/catalog/schemas/catalog.schema";

const optionalInt = (min: number, max: number, message: string) =>
  z
    .string()
    .trim()
    .transform((value) => (value === "" ? null : Number(value)))
    .refine(
      (value) => value === null || (Number.isInteger(value) && value >= min && value <= max),
      message,
    );

/** The title form's fields as typed by the admin. Limits mirror firestore.rules. */
export const titleFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Give the title a name.")
      .max(120, "Keep it under 120 characters."),
    synopsis: z.string().trim().max(2000, "Keep it under 2,000 characters."),
    format: z.enum(["series", "film"]),
    genre: z.enum(GENRES),
    ageRating: z.enum(AGE_RATINGS),
    year: z.coerce
      .number()
      .int("Use a whole year.")
      .min(1900, "Check the year.")
      .max(2100, "Check the year."),
    rating: z.coerce.number().min(0, "0 to 5.").max(5, "0 to 5."),
    creatorName: z.string().trim().min(1, "Who made it?").max(80, "Keep it under 80 characters."),
    highlight: z.enum(["", ...HIGHLIGHTS]),
    featuredLabel: z.string().trim().max(40, "Keep it under 40 characters."),
    featuredOrder: optionalInt(1, 100, "1 to 100, or empty."),
    topRank: optionalInt(1, 10, "1 to 10, or empty."),
    spotlight: z.boolean(),
    runtimeMinutes: optionalInt(1, 600, "1 to 600 minutes."),
  })
  .refine((form) => form.format === "series" || form.runtimeMinutes !== null, {
    path: ["runtimeMinutes"],
    message: "Films need a runtime.",
  });

export type TitleFormInput = z.input<typeof titleFormSchema>;
export type TitleFormValues = z.output<typeof titleFormSchema>;
