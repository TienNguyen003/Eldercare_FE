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
  Box,
  Typography,
  IconButton,
  Divider,
  alpha,
} from "@mui/material";
import { Close, EventAvailable, CheckCircle } from "@mui/icons-material";
import { useForm, Controller } from "react-hook-form";
import { useCreateServiceBookingMutation, useGetServicePackagesQuery } from "../../store/api/apiSlice";
import { useI18n } from "../../i18n";

interface Props {
  open: boolean;
  onClose: () => void;
  preselectedPackageId?: number;
}

export default function BookingDialog({ open, onClose, preselectedPackageId }: Props) {
  const { t } = useI18n();
  const [create, { isLoading }] = useCreateServiceBookingMutation();
  const { data: pkgData } = useGetServicePackagesQuery({ page: 0, size: 50 });
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { register, handleSubmit, control, reset, setValue } = useForm();

  const packages = pkgData?.data?.content ?? [];

  useEffect(() => {
    if (open) {
      reset();
      setSuccess(false);
      setErrorMsg("");
      if (preselectedPackageId) setValue("servicePackageId", String(preselectedPackageId));
    }
  }, [open, preselectedPackageId, reset, setValue]);

  const onSubmit = async (values: any) => {
    setErrorMsg("");
    try {
      await create({
        ...values,
        servicePackageId: values.servicePackageId ? Number(values.servicePackageId) : undefined,
      }).unwrap();
      setSuccess(true);
      reset();
    } catch (e: any) {
      setErrorMsg(e?.data?.message || t("booking.error"));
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
              background: "linear-gradient(135deg,#557C68,#739886)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 6px 16px rgba(79,122,103,0.32)",
              flexShrink: 0,
            }}
          >
            <EventAvailable sx={{ color: "#fff", fontSize: 20 }} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography fontWeight={800} fontSize={16.5} lineHeight={1.25}>
              {t("booking.title")}
            </Typography>
            <Typography fontSize={12.5} color="text.secondary">
              {t("booking.subtitle")}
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
              {t("booking.successTitle")}
            </Typography>
            <Typography color="text.secondary" fontSize={14} lineHeight={1.8}>
              {t("booking.successDesc")}
            </Typography>
          </Box>
        ) : (
          <form id="booking-form" onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={2}>
              {errorMsg && (
                <Grid item xs={12}>
                  <Alert severity="error">{errorMsg}</Alert>
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label={`${t("common.name")} *`} {...register("fullName", { required: true })} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label={`${t("common.phone")} *`} {...register("phone", { required: true })} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label={t("common.email")} {...register("email")} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label={t("booking.careAddress")} {...register("address")} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="servicePackageId"
                  control={control}
                  render={({ field }) => (
                    <TextField select fullWidth label={t("booking.package")} {...field}>
                      <MenuItem value="">{t("booking.notSelected")}</MenuItem>
                      {packages
                        .filter((p) => p.isActive)
                        .map((p) => (
                          <MenuItem key={p.id} value={p.id}>
                            {p.name}
                          </MenuItem>
                        ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("booking.desiredDate")}
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  {...register("preferredDate")}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t("booking.notes")}
                  multiline
                  rows={3}
                  {...register("notes")}
                  placeholder={t("booking.notesPlaceholder")}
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
            form="booking-form"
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
            {isLoading ? <CircularProgress size={20} color="inherit" /> : t("booking.submit")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
