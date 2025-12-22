import { useEffect, useState } from "react";
import { ErrorMessage, useFormikContext, FormikProps, getIn } from "formik";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { TFunction } from "i18next";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";

interface FieldsProps {
  props: FormikProps<ProjectModel>;
  t: TFunction;
}

const MultiInputGroup = ({ t, props }: FieldsProps) => {
  const { values, setFieldValue, handleChange, touched, errors } = props;

  // add input
  const handleAddInput = () => {
    const lastInput = values.tags?.[values.tags.length - 1];
    if (lastInput && (!lastInput.name || !lastInput.color)) return;

    const updatedInputs = (values.tags || []).map((input) => ({
      ...input,
      disabled: true,
    }));

    setFieldValue("tags", [
      ...updatedInputs,
      { name: "", color: "", disabled: false },
    ]);
  };

  // remove input
  const handleRemoveInput = (index: number) => {
    const updatedInputs = (values.tags || []).filter((_, idx) => idx !== index);
    setFieldValue("tags", updatedInputs);
  };

  return (
    <Grid container>
      {values.tags?.map((input, index) => (
        <Box
          key={index}
          sx={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            gap: "10px",
          }}
        >
          <Grid item xs={12}>
            <TextField
              disabled={input.disabled}
              name={`tags[${index}].name`}
              label={t("Nombre")}
              InputLabelProps={{ shrink: Boolean(input.name) }}
              variant="outlined"
              fullWidth
              margin="dense"
              inputProps={{ maxLength: 300 }}
              value={input.name}
              onChange={handleChange}
              error={Boolean(
                getIn(touched, `tags[${index}].name`) &&
                  getIn(errors, `tags[${index}].name`)
              )}
              helperText={<ErrorMessage name={`tags[${index}].name`} />}
              sx={{ "& fieldset": { borderColor: "text.quaternary" } }}
            />
          </Grid>

          <Grid item xs={12} sm={3.6}>
            <TextField
              disabled={input.disabled}
              name={`tags[${index}].color`}
              label={t("Color")}
              type="color"
              variant="outlined"
              fullWidth
              margin="dense"
              inputProps={{ maxLength: 7 }}
              value={input.color}
              onChange={handleChange}
              error={Boolean(
                getIn(touched, `tags[${index}].color`) &&
                  getIn(errors, `tags[${index}].color`)
              )}
              helperText={<ErrorMessage name={`tags[${index}].color`} />}
              sx={{
                "& input[type='color']": {
                  padding: 0,
                  height: "40px",
                  cursor: "pointer",
                },
                "& fieldset": { borderColor: "text.quaternary" },
              }}
            />
          </Grid>

          <IconButton
            aria-label="delete"
            sx={{ color: "#DA3B3A" }}
            size="small"
            onClick={() => handleRemoveInput(index)}
          >
            <DeleteIcon fontSize="inherit" />
          </IconButton>
        </Box>
      ))}

      <Grid item xs={12}>
        <Button
          variant="text"
          fullWidth
          sx={{ border: "1px #4E83E3 dashed", textTransform: "none" }}
          onClick={handleAddInput}
          startIcon={<AddIcon />}
        >
          {t("audits.add_fill_findings")}
        </Button>
      </Grid>
    </Grid>
  );
};

export default MultiInputGroup;
