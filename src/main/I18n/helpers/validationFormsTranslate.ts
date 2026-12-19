// helpers/validationHelpers.ts
import * as yup from "yup";

export const required = (t: any, fieldKey: string) =>
  yup
    .string()
    .required(t("validates.required_validate", { field: t(fieldKey) }));

export const email = (t: any, fieldKey: string) =>
  yup
    .string()
    .email(t("validates.email_validate", { _field_: t(fieldKey) }))
    .required(t("validates.required_validate", { field: t(fieldKey) }));

export const confirmed = (t: any, fieldKey: string, refFieldKey: string) =>
  yup
    .string()
    .oneOf(
      [yup.ref(refFieldKey)],
      t("validates.confirmed_validate", { _field_: t(fieldKey) }),
    )
    .required(t("validates.required_validate", { field: t(fieldKey) }));

export const minmax = (t: any, fieldKey: string, min: number, max: number) =>
  yup
    .string()
    .min(
      min,
      t("validates.minmax_validate", { _field_: t(fieldKey), min, max }),
    )
    .max(
      max,
      t("validates.minmax_validate", { _field_: t(fieldKey), min, max }),
    );

export const numeric = (t: any) =>
  yup.number().typeError(t("validates.numeric_validate"));

export const fileRequired = (
  t: any,
  fieldKey: string,
  types: string[] = ["image/jpeg", "image/png", "image/jpg"],
) =>
  yup
    .mixed<File>()
    .required(t("validates.required_validate", { field: t(fieldKey) }))
    .test(
      "fileType",
      t("validates.alpha_dash_validate"),
      (value) =>
        value !== undefined && value !== null && types.includes(value.type),
    );
