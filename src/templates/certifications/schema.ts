import "server-only";
import { Schema } from "effect";
import {
  CERTIFICATION_NAME_MAX_LENGTH,
  isCertifications,
  ISSUER_MAX_LENGTH,
  MAX_BADGES_PER_ROW,
  MAX_CERTIFICATIONS,
  MIN_BADGES_PER_ROW,
  namedCertifications,
} from "@/src/templates/certifications/certifications";
import { flag, numberBetween, requiredText } from "@/src/server/schemaFields";
import { bannerFields, contentSize } from "@/src/templates/sharedSchemas";

/** Rows without a name are allowed, but one needs a name for the banner to show anything. */
const certifications = requiredText.check(
  Schema.makeFilter((value: string) => value === "" || isCertifications(value), {
    message: `Must be at most ${MAX_CERTIFICATIONS} certifications as name|issuer|year|slug, separated by ;, with names up to ${CERTIFICATION_NAME_MAX_LENGTH} and issuers up to ${ISSUER_MAX_LENGTH} characters`,
  }),
  Schema.makeFilter((value: string) => value === "" || namedCertifications(value).length > 0, {
    message: "Must have a certification with a name",
  }),
);

export const certificationsSchema = Schema.Struct({
  ...bannerFields,
  contentSize,
  certifications,
  badgesPerRow: numberBetween(MIN_BADGES_PER_ROW, MAX_BADGES_PER_ROW),
  showIssuer: flag,
  showYear: flag,
  showIconColors: flag,
});
