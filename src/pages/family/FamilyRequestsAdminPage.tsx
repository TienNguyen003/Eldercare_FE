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
import { Cancel, PendingActions, Refresh, ThumbUp, TaskAlt } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, StatCard } from "../../components/v1/ui";
import { getFamilyRequests, getFamilyRequestSummary, respondFamilyRequest } from "../../api/family";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatVnDateTime } from "../../utils/datetime";
import type { FamilyRequest, FamilyRequestSummary, PagedData } from "../../types/eldercare";
import { FamilyRequestStatusChip } from "./FamilyHubPage";

export default function FamilyRequestsAdminPage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const [status, setStatus] = useState("");
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PagedData<FamilyRequest> | null>(null);
  const [summary, setSummary] = useState<FamilyRequestSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [target, setTarget] = useState<FamilyRequest | null>(null);
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED">("APPROVED");
  const [responseNote, setResponseNote] = useState("");
  const [saving, setSaving] = useState(false);

  const typeLabels: Record<string, string> = {
    SERVICE_CHANGE: t("pages.familyRequests.type.serviceChange"),
    SHIFT_INCREASE: t("pages.familyRequests.type.shiftIncrease"),
    SHIFT_DECREASE: t("pages.familyRequests.type.shiftDecrease"),
    FEEDBACK: t("pages.familyRequests.type.feedback"),
    OTHER: t("pages.familyRequests.type.other"),
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [pageData, summaryData] = await Promise.all([
        getFamilyRequests({ status: status || undefined, elderlyId: elderlyId || undefined, page, size: 10 }),
        getFamilyRequestSummary(),
      ]);
      setData(pageData);
      setSummary(summaryData);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, elderlyId, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openRespond = (request: FamilyRequest, next: "APPROVED" | "REJECTED") => {
    setTarget(request);
    setDecision(next);
    setResponseNote("");
  };

  const submit = async () => {
    if (!target) return;
    setSaving(true);
    setError("");
    try {
      await respondFamilyRequest(target.id, { status: decision, responseNote: responseNote || undefined });
      setNotice(
        t("pages.familyRequests.notice", {
          action:
            decision === "APPROVED"
              ? t("pages.familyRequests.actionApproved")
              : t("pages.familyRequests.actionRejected"),
          title: target.title,
        }),
      );
      setTarget(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const rows = data?.content ?? [];

  return (
    <PageHeader title={t("pages.familyRequests.title")} subtitle={t("pages.familyRequests.subtitle")} badge="F07">
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.familyRequests.pending")}
            value={summary?.pending ?? 0}
            icon={<PendingActions />}
            color="#C4852A"
            bg="#FBF7EE"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.familyRequests.inReview")}
            value={summary?.inReview ?? 0}
            icon={<Refresh />}
            color="#5485B8"
            bg="#EEF4F8"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.familyRequests.approved")}
            value={summary?.approved ?? 0}
            icon={<ThumbUp />}
            color="#378568"
            bg="#EEF7F2"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard label={t("pages.familyRequests.total")} value={summary?.total ?? 0} icon={<TaskAlt />} />
        </Grid>
      </Grid>

      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2.5 }}>
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField
                select
                fullWidth
                label={t("common.status")}
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                <MenuItem value="PENDING">{t("pages.familyRequests.pending")}</MenuItem>
                <MenuItem value="IN_REVIEW">{t("pages.familyRequests.inReview")}</MenuItem>
                <MenuItem value="APPROVED">{t("pages.familyRequests.approved")}</MenuItem>
                <MenuItem value="REJECTED">{t("pages.familyRequests.rejected")}</MenuItem>
                <MenuItem value="CANCELLED">{t("pages.familyRequests.cancelled")}</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <TextField
                select
                fullWidth
                label={t("nav.elderly")}
                value={elderlyId}
                onChange={(e) => {
                  setElderlyId(e.target.value ? Number(e.target.value) : "");
                  setPage(0);
                }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {elderlies.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.fullName}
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

      {loading ? (
        <Typography color="text.secondary" py={4} textAlign="center">
          {t("common.loading")}
        </Typography>
      ) : rows.length === 0 ? (
        <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", p: 5, textAlign: "center" }}>
          <Typography fontWeight={700}>{t("pages.familyRequests.empty")}</Typography>
          <Typography fontSize={13} color="text.secondary">
            {t("pages.familyRequests.emptyDesc")}
          </Typography>
        </Card>
      ) : (
        rows.map((r) => (
          <Card key={r.id} sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 1.5 }}>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ flex: 1, minWidth: 240 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.4 }}>
                    <Typography fontWeight={800} fontSize={14}>
                      {r.title}
                    </Typography>
                    <FamilyRequestStatusChip status={r.status} />
                    <Chip
                      size="small"
                      label={typeLabels[r.type] ?? r.type}
                      sx={{ bgcolor: "#F4F7F5", color: "#68776F", fontSize: 10.5, fontWeight: 700 }}
                    />
                  </Box>
                  <Typography fontSize={13} color="text.secondary" mb={0.5}>
                    {r.content}
                  </Typography>
                  <Typography fontSize={11.5} color="text.disabled">
                    {r.elderlyName} · {t("pages.familyRequests.sentAt", { time: formatVnDateTime(r.createdAt) })}
                    {r.desiredDate
                      ? ` · ${t("pages.familyRequests.desired", { time: formatVnDateTime(r.desiredDate) })}`
                      : ""}
                  </Typography>
                  {r.responseNote && (
                    <Typography fontSize={12} color={r.status === "APPROVED" ? "#378568" : "#D65C5C"} mt={0.5}>
                      {t("pages.familyRequests.response", { note: r.responseNote })}
                      {r.respondedBy ? ` (${r.respondedBy})` : ""}
                    </Typography>
                  )}
                </Box>
                {(r.status === "PENDING" || r.status === "IN_REVIEW") && (
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="success"
                      startIcon={<ThumbUp sx={{ fontSize: 15 }} />}
                      onClick={() => openRespond(r, "APPROVED")}
                      sx={{ textTransform: "none", borderRadius: "10px" }}
                    >
                      {t("pages.familyRequests.approve")}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<Cancel sx={{ fontSize: 15 }} />}
                      onClick={() => openRespond(r, "REJECTED")}
                      sx={{ textTransform: "none", borderRadius: "10px" }}
                    >
                      {t("pages.familyRequests.reject")}
                    </Button>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        ))
      )}

      {data && data.totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", gap: 1, mt: 2 }}>
          <Button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
            {t("pages.familyRequests.prev")}
          </Button>
          <Typography sx={{ alignSelf: "center", fontSize: 13 }}>
            {t("pages.familyRequests.page", { page: page + 1, total: data.totalPages })}
          </Typography>
          <Button disabled={page + 1 >= data.totalPages} onClick={() => setPage((p) => p + 1)}>
            {t("pages.familyRequests.next")}
          </Button>
        </Box>
      )}

      <Dialog open={Boolean(target)} onClose={() => setTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>
          {decision === "APPROVED" ? t("pages.familyRequests.approveTitle") : t("pages.familyRequests.rejectTitle")}
        </DialogTitle>
        <DialogContent dividers>
          <Typography fontSize={13.5} fontWeight={700} mb={0.5}>
            {target?.title}
          </Typography>
          <Typography fontSize={13} color="text.secondary" mb={2}>
            {target?.content}
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label={t("pages.familyRequests.responseLabel")}
            value={responseNote}
            onChange={(e) => setResponseNote(e.target.value)}
            placeholder={
              decision === "APPROVED"
                ? t("pages.familyRequests.approvePlaceholder")
                : t("pages.familyRequests.rejectPlaceholder")
            }
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setTarget(null)} sx={{ color: "#68776F" }}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            color={decision === "APPROVED" ? "success" : "error"}
            onClick={submit}
            disabled={saving}
            sx={{ borderRadius: "8px" }}
          >
            {saving
              ? t("pages.familyRequests.sending")
              : decision === "APPROVED"
                ? t("pages.familyRequests.confirmApprove")
                : t("pages.familyRequests.confirmReject")}
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
