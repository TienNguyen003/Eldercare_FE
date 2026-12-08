import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { Add, CheckCircle, Description, Gavel, Lock, Refresh, Send } from "@mui/icons-material";
import { useSearchParams } from "react-router-dom";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError } from "../../components/v1/ui";
import { createConsent, getConsentsByElderly, signConsent } from "../../api/family";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatVnDateTime } from "../../utils/datetime";
import type { ConsentType, ElectronicConsent } from "../../types/eldercare";

export default function ConsentsPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const queryElderlyId = Number(searchParams.get("elderlyId") ?? "");
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | "">(
    Number.isFinite(queryElderlyId) && queryElderlyId > 0 ? queryElderlyId : "",
  );
  const [consents, setConsents] = useState<ElectronicConsent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    consentType: "CARE_PLAN_CHANGE",
    title: "",
    content: "",
    carePlanId: "",
    expiresAt: "",
    requireOtp: true,
  });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [signTarget, setSignTarget] = useState<ElectronicConsent | null>(null);
  const [otp, setOtp] = useState("");
  const [signedName, setSignedName] = useState("");
  const [signError, setSignError] = useState("");
  const [signing, setSigning] = useState(false);

  const consentTypes: Record<string, string> = {
    CARE_PLAN_CHANGE: t("pages.consents.type.carePlan"),
    SERVICE_TERMS: t("pages.consents.type.terms"),
    DATA_SHARING: t("pages.consents.type.data"),
    MEDICAL_TREATMENT: t("pages.consents.type.medical"),
    OTHER: t("pages.consents.type.other"),
  };
  const statusMeta: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: t("pages.consents.status.pending"), color: "#C4852A", bg: "#FBF7EE" },
    SIGNED: { label: t("pages.consents.status.signed"), color: "#378568", bg: "#EEF7F2" },
    EXPIRED: { label: t("pages.consents.status.expired"), color: "#D65C5C", bg: "#FBF1F1" },
    REVOKED: { label: t("pages.consents.status.revoked"), color: "#68776F", bg: "#F4F7F5" },
  };

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError("");
    try {
      setConsents((await getConsentsByElderly(Number(elderlyId))) ?? []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [elderlyId]);
  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setCreateForm({
      consentType: "CARE_PLAN_CHANGE",
      title: "",
      content: "",
      carePlanId: "",
      expiresAt: "",
      requireOtp: true,
    });
    setCreateError("");
    setCreateOpen(true);
  };

  const submitCreate = async () => {
    if (!elderlyId) {
      setCreateError(t("pages.consents.errSelect"));
      return;
    }
    if (!createForm.title.trim() || !createForm.content.trim()) {
      setCreateError(t("pages.consents.errContent"));
      return;
    }
    setCreating(true);
    setCreateError("");
    try {
      const created = await createConsent({
        elderlyId: Number(elderlyId),
        consentType: createForm.consentType as ConsentType,
        title: createForm.title.trim(),
        content: createForm.content.trim(),
        carePlanId: createForm.carePlanId ? Number(createForm.carePlanId) : null,
        expiresAt: createForm.expiresAt ? `${createForm.expiresAt}T23:59:59` : undefined,
        requireOtp: createForm.requireOtp,
      });
      setCreateOpen(false);
      setNotice(
        created.otpSentTo
          ? t("pages.consents.noticeOtp", { to: created.otpSentTo })
          : t("pages.consents.noticeCreated"),
      );
      await load();
    } catch (err) {
      setCreateError(errorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const openSign = (consent: ElectronicConsent) => {
    setSignTarget(consent);
    setOtp("");
    setSignedName(consent.signedName || "");
    setSignError("");
  };

  const submitSign = async () => {
    if (!signTarget) return;
    if (!otp.trim()) {
      setSignError(t("pages.consents.errOtp"));
      return;
    }
    setSigning(true);
    setSignError("");
    try {
      await signConsent(signTarget.id, { otp: otp.trim(), signedName: signedName || undefined });
      setSignTarget(null);
      setNotice(t("pages.consents.noticeSigned", { title: signTarget.title }));
      await load();
    } catch (err) {
      setSignError(errorMessage(err));
    } finally {
      setSigning(false);
    }
  };

  return (
    <PageHeader
      title={t("pages.consents.title")}
      subtitle={t("pages.consents.subtitle")}
      badge="F07"
      action={{ label: t("pages.consents.create"), onClick: openCreate, icon: <Add /> }}
    >
      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={5} md={4}>
              <TextField
                select
                fullWidth
                label={t("nav.elderly")}
                value={elderlyId}
                onChange={(e) => setElderlyId(Number(e.target.value))}
              >
                {elderlies.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.fullName}
                    {e.code ? ` (${e.code})` : ""}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <Button fullWidth variant="outlined" startIcon={<Refresh />} onClick={load} sx={{ borderRadius: "8px" }}>
                {t("common.refresh")}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}
      {notice && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "10px" }} onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        {loading ? (
          <Grid item xs={12}>
            <Typography color="text.secondary" py={4} textAlign="center">
              {t("common.loading")}
            </Typography>
          </Grid>
        ) : consents.length === 0 ? (
          <Grid item xs={12}>
            <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", p: 5, textAlign: "center" }}>
              <Gavel sx={{ fontSize: 42, color: "#7B8A84", mb: 1 }} />
              <Typography fontWeight={700}>{t("pages.consents.empty")}</Typography>
              <Typography fontSize={13} color="text.secondary">
                {t("pages.consents.emptyDesc")}
              </Typography>
            </Card>
          </Grid>
        ) : (
          consents.map((c) => {
            const sm = statusMeta[c.status] ?? { label: c.status, color: "#68776F", bg: "#F4F7F5" };
            return (
              <Grid item xs={12} md={6} key={c.id}>
                <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%" }}>
                  <CardContent sx={{ p: 2.2, "&:last-child": { pb: 2.2 } }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.6 }}>
                      <Description sx={{ fontSize: 18, color: "#557C68" }} />
                      <Typography fontWeight={800} fontSize={14} sx={{ flex: 1 }}>
                        {c.title}
                      </Typography>
                      <Chip
                        size="small"
                        label={sm.label}
                        sx={{ bgcolor: sm.bg, color: sm.color, fontWeight: 700, fontSize: 11, borderRadius: "9px" }}
                      />
                    </Box>
                    <Typography fontSize={12} color="text.disabled" mb={1}>
                      {consentTypes[c.consentType] ?? c.consentType} · {t("pages.consents.version", { v: c.version })} ·{" "}
                      {formatVnDateTime(c.createdAt)}
                    </Typography>
                    <Typography
                      fontSize={12.5}
                      color="text.secondary"
                      sx={{
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        mb: 1,
                      }}
                    >
                      {c.contentSnapshot}
                    </Typography>
                    {c.expiresAt && (
                      <Typography fontSize={11.5} color="text.disabled">
                        {t("pages.consents.expires", { time: formatVnDateTime(c.expiresAt) })}
                      </Typography>
                    )}
                    {c.signedName && (
                      <Typography fontSize={12} color="#378568">
                        {t("pages.consents.signedBy", { name: c.signedName, time: formatVnDateTime(c.signedAt) })}
                      </Typography>
                    )}
                    {c.signatureHash && (
                      <Typography fontSize={10.5} color="text.disabled" sx={{ wordBreak: "break-all", mt: 0.4 }}>
                        Hash: {c.signatureHash}
                      </Typography>
                    )}
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 1.5 }}>
                      {c.status === "PENDING" && (
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<Lock sx={{ fontSize: 15 }} />}
                          onClick={() => openSign(c)}
                          sx={{
                            textTransform: "none",
                            borderRadius: "10px",
                            background: "linear-gradient(135deg,#557C68,#739886)",
                          }}
                        >
                          {t("pages.consents.signOtp")}
                        </Button>
                      )}
                      {c.status === "SIGNED" && (
                        <Chip
                          size="small"
                          icon={<CheckCircle sx={{ fontSize: 14 }} />}
                          label={t("pages.consents.done")}
                          sx={{ bgcolor: "#EEF7F2", color: "#378568", fontWeight: 700 }}
                        />
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })
        )}
      </Grid>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>{t("pages.consents.createTitle")}</DialogTitle>
        <DialogContent dividers>
          {createError && <FormError error={createError} />}
          <Grid container spacing={1.8} sx={{ pt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label={t("nav.elderly")}
                value={elderlyId}
                onChange={(e) => setElderlyId(Number(e.target.value))}
              >
                {elderlies.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label={t("pages.consents.docType")}
                value={createForm.consentType}
                onChange={(e) => setCreateForm((p) => ({ ...p, consentType: e.target.value }))}
              >
                {Object.entries(consentTypes).map(([key, label]) => (
                  <MenuItem key={key} value={key}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t("pages.consents.titleField")}
                value={createForm.title}
                onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                minRows={4}
                label={t("pages.consents.content")}
                value={createForm.content}
                onChange={(e) => setCreateForm((p) => ({ ...p, content: e.target.value }))}
              />
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField
                fullWidth
                type="number"
                label={t("pages.consents.carePlanId")}
                value={createForm.carePlanId}
                onChange={(e) => setCreateForm((p) => ({ ...p, carePlanId: e.target.value }))}
              />
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField
                fullWidth
                type="date"
                label={t("pages.consents.expiry")}
                InputLabelProps={{ shrink: true }}
                value={createForm.expiresAt}
                onChange={(e) => setCreateForm((p) => ({ ...p, expiresAt: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label={t("pages.consents.otpAuth")}
                value={createForm.requireOtp ? "yes" : "no"}
                onChange={(e) => setCreateForm((p) => ({ ...p, requireOtp: e.target.value === "yes" }))}
              >
                <MenuItem value="yes">{t("pages.consents.otpYes")}</MenuItem>
                <MenuItem value="no">{t("pages.consents.otpNo")}</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCreateOpen(false)} sx={{ color: "#68776F" }}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            startIcon={<Send />}
            onClick={submitCreate}
            disabled={creating}
            sx={{ borderRadius: "8px", background: "linear-gradient(135deg,#557C68,#739886)" }}
          >
            {creating ? t("pages.consents.creating") : t("pages.consents.createSend")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(signTarget)} onClose={() => setSignTarget(null)} fullWidth maxWidth="xs">
        <DialogTitle fontWeight={800}>{t("pages.consents.signTitle")}</DialogTitle>
        <DialogContent dividers>
          {signError && <FormError error={signError} />}
          <Typography fontSize={13} fontWeight={700} mb={0.5}>
            {signTarget?.title}
          </Typography>
          <Typography fontSize={12} color="text.secondary" mb={2}>
            {signTarget?.otpSentTo
              ? t("pages.consents.otpSentTo", { to: signTarget.otpSentTo })
              : t("pages.consents.otpPrompt")}
          </Typography>
          <TextField
            fullWidth
            label={t("pages.consents.otpCode")}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            inputProps={{ inputMode: "numeric", maxLength: 8 }}
            sx={{ mb: 1.5 }}
            autoFocus
          />
          <TextField
            fullWidth
            label={t("pages.consents.signerName")}
            value={signedName}
            onChange={(e) => setSignedName(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSignTarget(null)} sx={{ color: "#68776F" }}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            startIcon={<Lock />}
            onClick={submitSign}
            disabled={signing}
            sx={{ borderRadius: "8px", background: "linear-gradient(135deg,#557C68,#739886)" }}
          >
            {signing ? t("pages.consents.signing") : t("pages.consents.confirmSign")}
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
