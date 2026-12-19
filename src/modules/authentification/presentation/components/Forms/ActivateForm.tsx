import { appFormStyles } from "@/core/ui/components/appFormStyles";
import { useTheme } from "@mui/material/styles";
import { useState, useEffect } from "react";
import { Button, Typography, Box } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import ReactCodeInput from "react-code-input";
import authentificationService from "@/modules/authentification/composition/authentificationService";
import { notify } from "@/core/ui/components/NotifyToast";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";

const RESEND_INTERVAL = 120;

const ActivationForm = () => {
  const theme = useTheme();
  const { t } = useLanguage();
  const { email } = useParams<{ email: string }>();
  const [code, setCode] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const navigate = useNavigate();



  const handleActivate = async () => {
    if (!email || code.length < 6) return;

    try {
      await authentificationService.postActivateUser(
        code,
        decodeURIComponent(email),
      );
      notify.success(t("activation.messages.success"));
      navigate("/");
    } catch (error: any) {
      setAttemptsLeft((prev) => Math.max(prev - 1, 0));

      if (attemptsLeft <= 1) {
        notify.error(t("activation.messages.attemptsExceeded"));
        setCode("");
        navigate("/");
      } else {
        const msg =
          error.response?.data?.error ||
          `${t("activation.messages.invalidCode")} ${attemptsLeft - 1}`;
        notify.error(msg);
      }
    }
  };

  const handleResend = async () => {
    if (!email || resendTimer > 0) return;

    try {
      await authentificationService.postResendCode(decodeURIComponent(email));
      notify.success(t("activation.messages.codeResent"));
      setResendTimer(RESEND_INTERVAL);
      setAttemptsLeft(3);
      setCode("");
    } catch (error: any) {
      const msg =
        error.response?.data?.error || t("activation.messages.resendError");
      notify.error(msg);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };


    useEffect(() => {
    if (resendTimer > 0) {
      const timer = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [resendTimer]);

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      textAlign="center"
      minHeight="100vh"
      width="100vw"
      bgcolor="background.default"
      px={2}
    >
      <Box
        p={{ xs: 3, sm: 4 }}
        borderRadius={3}
        width={{ xs: "100%", sm: 440, md: 500 }}
        maxWidth={550}
        sx={{
          ...appFormStyles(theme),
          border: "1px solid",
          borderColor: "divider",
          boxShadow: { xs: "none", sm: "0 20px 40px rgba(0,0,0,0.15)" },
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "none",
            boxShadow: { xs: "none", sm: "0 25px 60px rgba(0,0,0,0.2)" },
          },
          background: theme.palette.background.paper,
        }}
      >
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          {t("activation.title")}
        </Typography>

        <Typography variant="body1" color="text.secondary" mb={2}>
          {t("activation.messages.sentTo")}: <br />
          <strong>{decodeURIComponent(email || "")}</strong>
        </Typography>

        <Typography variant="body2" color="error" mb={2}>
          {`${t("activation.messages.attemptsLeft")} ${attemptsLeft}`}
        </Typography>

        <Box display="flex" justifyContent="center" mb={3}>
          <ReactCodeInput
            name="activation-code"
            type="text"
            fields={6}
            onChange={(value: string) => setCode(value.replace(/\D/g, ""))}
            inputMode="numeric"
            pattern="[0-9]*"
            inputStyle={{
              fontFamily: "monospace",
              borderRadius: "8px",
              border: `1px solid ${theme.palette.divider}`,
              color: theme.palette.text.primary,
              backgroundColor: theme.palette.background.default,
              boxShadow: "0px 2px 4px rgba(0,0,0,0.05)",
              margin: "4px",
              width: "clamp(30px, 8vw, 46px)",
              height: "48px",
              fontSize: "22px",
              textAlign: "center",
            }}
          />
        </Box>

        <Button
          fullWidth
          variant="contained"
          color="primary"
          onClick={handleActivate}
          disabled={code.length < 6 || attemptsLeft <= 0}
          sx={{
            borderRadius: 3,
            fontWeight: 600,
            fontSize: "16px",
            color: "primary.contrastText",
            boxShadow: "0px 4px 12px rgba(0,0,0,0.15)",
            "&:hover": {
              transform: "scale(1.02)",
              boxShadow: "0 6px 16px rgba(0,0,0,0.2)",
            },
          }}
        >
          {t("activation.buttons.activate")}
        </Button>

        <Button
          fullWidth
          variant="text"
          sx={{ mt: 2, fontWeight: 600 }}
          onClick={handleResend}
          disabled={resendTimer > 0}
        >
          {resendTimer > 0
            ? `${t("activation.buttons.resendTimer")} ${formatTimer(resendTimer)}`
            : t("activation.buttons.resend")}
        </Button>
      </Box>
    </Box>
  );
};

export default ActivationForm;
