import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Alert,
  CircularProgress,
  Rating,
  Typography,
  Box,
  IconButton,
  Divider,
  alpha,
} from "@mui/material";
import { Close, StarRate, CheckCircle } from "@mui/icons-material";
import { useForm, Controller } from "react-hook-form";
import { useCreateFeedbackMutation, useGetCaregiversQuery } from "../../store/api/apiSlice";
import { useAppSelector } from "../../hooks/redux";
import { useI18n } from "../../i18n";

interface Props {
  open: boolean;
  onClose: () => void;
}

// Dialog gửi đánh giá chất lượng dịch vụ (public - không cần đăng nhập)
export default function FeedbackDialog({ open, onClose }: Props) {
  const { t } = useI18n();
  const [create, { isLoading }] = useCreateFeedbackMutation();
  const { data: cgData } = useGetCaregiversQuery({ page: 0, size: 50 });
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const user = useAppSelector((s) => s.auth.user);
  const { register, handleSubmit, control, reset, setValue } = useForm();

  const caregivers = cgData?.data?.content ?? [];

  useEffect(() => {
    if (open) {
      reset({ rating: 5, authorName: user?.username ?? "" });
      setSuccess(false);
      setErrorMsg("");
    }
  }, [open, reset, user, setValue]);

  const onSubmit = async (values: any) => {
    setErrorMsg("");
    try {
      await create({ ...values, caregiverId: Number(values.caregiverId) }).unwrap();
      setSuccess(true);
    } catch (e: any) {
      setErrorMsg(e?.data?.message || t("feedback.error"));
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setErrorMsg("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "10px",
          overflow: "hidden",
          border: "1px solid #E4EAE5",
          boxShadow: "0 30px 70px rgba(15,23,42,0.22)",
          backgroundImage: "none",
        },
      }}
    >
      <DialogTitle sx={{ p: 0, borderBottom: "1px solid #E4EAE5" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 3, py: 2.4, bgcolor: "#F7F9F7" }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: "10px",
              background: "linear-gradient(135deg,#D99736,#E7B86A)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 6px 16px rgba(245,158,11,0.32)",
              flexShrink: 0,
            }}
          >
            <StarRate sx={{ color: "#fff", fontSize: 20 }} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography fontWeight={800} fontSize={16.5} lineHeight={1.25}>
              {t("feedback.title")}
            </Typography>
            <Typography fontSize={12.5} color="text.secondary">
              {t("feedback.subtitle")}
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={handleClose}
            sx={{
              bgcolor: "#F4F7F5",
              color: "#68776F",
              "&:hover": { bgcolor: alpha("#D65C5C", 0.1), color: "#D65C5C" },
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ px: 3, pt: "22px !important", pb: 2.5 }}>
        {success ? (
          <Box sx={{ textAlign: "center", py: 2 }}>
            <Box
              sx={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                bgcolor: alpha("#739886", 0.1),
                border: "1px solid rgba(16,185,129,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2.2,
              }}
            >
              <CheckCircle sx={{ color: "#378568", fontSize: 34 }} />
            </Box>
            <Typography fontWeight={800} fontSize={17} mb={0.8}>
              {t("feedback.successTitle")}
            </Typography>
            <Typography color="text.secondary" fontSize={14} lineHeight={1.8}>
              {t("feedback.successDesc")}
            </Typography>
          </Box>
        ) : (
          <form id="feedback-form" onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={2}>
              {errorMsg && (
                <Grid item xs={12}>
                  <Alert severity="error">{errorMsg}</Alert>
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <Controller
                  name="caregiverId"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <TextField select fullWidth label={t("feedback.caregiver")} {...field}>
                      {caregivers.map((c) => (
                        <MenuItem key={c.id} value={c.id}>
                          {c.fullName}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label={t("feedback.yourName")} {...register("authorName", { required: true })} />
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Typography fontSize={14} fontWeight={600}>
                    {t("feedback.satisfaction")}
                  </Typography>
                  <Controller
                    name="rating"
                    control={control}
                    render={({ field }) => (
                      <Rating
                        value={Number(field.value) || 0}
                        onChange={(_, v) => field.onChange(v ?? 5)}
                        size="large"
                        sx={{ color: "#D99736" }}
                      />
                    )}
                  />
                </Box>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t("feedback.comment")}
                  multiline
                  rows={3}
                  {...register("comment")}
                  placeholder={t("feedback.commentPlaceholder")}
                />
              </Grid>
            </Grid>
          </form>
        )}
      </DialogContent>
      <Divider sx={{ borderColor: "#E4EAE5" }} />
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button
          onClick={handleClose}
          variant="outlined"
          sx={{ borderRadius: "8px", borderColor: "#E4EAE5", color: "#68776F", fontWeight: 600, px: 3 }}
        >
          {success ? t("common.close") : t("common.cancel")}
        </Button>
        {!success && (
          <Button
            variant="contained"
            type="submit"
            form="feedback-form"
            disabled={isLoading}
            sx={{
              background: "linear-gradient(135deg,#557C68,#739886)",
              borderRadius: "8px",
              fontWeight: 700,
              px: 3.5,
              boxShadow: "0 6px 18px rgba(79,122,103,0.3)",
              "&:hover": { background: "linear-gradient(135deg,#3F6250,#378568)" },
            }}
          >
            {isLoading ? <CircularProgress size={20} color="inherit" /> : t("feedback.submit")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
