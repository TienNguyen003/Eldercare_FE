import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Divider,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { AssignmentTurnedIn, CheckCircle, Refresh, Science } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, SeverityChip } from "../../components/v1/ui";
import { approveCarePlanProposals, getCarePlanProposals } from "../../api/carePlans";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatVnDate, todayApiDate } from "../../utils/datetime";
import type { CarePlanDetail, CarePlanProposal } from "../../types/eldercare";

export default function CarePlanProposalsPage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [proposals, setProposals] = useState<CarePlanProposal[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [startDate, setStartDate] = useState(todayApiDate());
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<CarePlanDetail | null>(null);

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError("");
    try {
      const data = await getCarePlanProposals(Number(elderlyId));
      setProposals(data ?? []);
      setSelected((data ?? []).filter((p) => p.priority === "HIGH").map((p) => p.proposalId));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [elderlyId]);
  useEffect(() => {
    load();
  }, [load]);

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const approve = async () => {
    if (!elderlyId) return;
    if (selected.length === 0) {
      setError(t("pages.careProposals.selectOne"));
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const detail = await approveCarePlanProposals(Number(elderlyId), {
        selectedProposalIds: selected,
        notes: notes || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setResult(detail);
      setNotice(t("pages.careProposals.approved", { count: selected.length }));
      setSelected([]);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const selectedProposals = proposals.filter((p) => selected.includes(p.proposalId));

  return (
    <PageHeader title={t("pages.careProposals.title")} subtitle={t("pages.careProposals.subtitle")} badge="F06">
      <Card sx={{ borderRadius: "20px", border: "1px solid #E5E7EB", mb: 2.5 }}>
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
                {t("pages.careProposals.load")}
              </Button>
            </Grid>
            <Grid item xs={12} sm={4} md={6}>
              <Typography fontSize={12.5} color="text.secondary">
                {loading
                  ? t("pages.careProposals.loading")
                  : t("pages.careProposals.count", { count: proposals.length, selected: selected.length })}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <FormError error={error} />}
      {notice && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "12px" }} onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          {loading ? (
            <Card sx={{ borderRadius: "20px", border: "1px solid #E5E7EB", p: 4, textAlign: "center" }}>
              <Typography color="text.secondary">{t("common.loading")}</Typography>
            </Card>
          ) : proposals.length === 0 ? (
            <Card sx={{ borderRadius: "20px", border: "1px solid #E5E7EB", p: 5, textAlign: "center" }}>
              <Science sx={{ fontSize: 42, color: "#94A3B8", mb: 1 }} />
              <Typography fontWeight={700}>{t("pages.careProposals.emptyTitle")}</Typography>
              <Typography fontSize={13} color="text.secondary" mt={0.5}>
                {t("pages.careProposals.emptyDesc")}
              </Typography>
            </Card>
          ) : (
            <Grid container spacing={2}>
              {proposals.map((p) => {
                const checked = selected.includes(p.proposalId);
                return (
                  <Grid item xs={12} key={p.proposalId}>
                    <Card
                      sx={{
                        borderRadius: "18px",
                        border: checked ? "1.5px solid #557C68" : "1px solid #E5E7EB",
                        bgcolor: checked ? "rgba(85,124,104,0.035)" : "#fff",
                        transition: "all 0.15s",
                      }}
                    >
                      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                        <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                          <Checkbox checked={checked} onChange={() => toggle(p.proposalId)} sx={{ p: 0.5, mt: 0.2 }} />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.5 }}>
                              <Typography fontWeight={800} fontSize={14}>
                                {p.title}
                              </Typography>
                              <SeverityChip severity={p.priority} label={p.severityLabel} />
                              <Chip
                                size="small"
                                label={p.category}
                                sx={{ bgcolor: "#F1F5F9", color: "#475569", fontSize: 10.5, fontWeight: 700 }}
                              />
                            </Box>
                            <Typography fontSize={13} color="text.secondary" mb={0.8}>
                              {p.description}
                            </Typography>
                            <Typography fontSize={12.5} color="text.secondary">
                              <b>{t("pages.careProposals.frequency")}</b> {p.frequency || "—"}
                            </Typography>
                            <Typography fontSize={12.5} color="text.secondary">
                              <b>{t("pages.careProposals.rationale")}</b> {p.rationale}
                            </Typography>
                            <Typography fontSize={11.5} color="text.disabled" mt={0.5}>
                              {t("pages.careProposals.source")} {p.sourceType}
                              {p.sourceId ? ` #${p.sourceId}` : ""}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ borderRadius: "20px", border: "1px solid #E5E7EB", position: { lg: "sticky" }, top: 88 }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                <AssignmentTurnedIn sx={{ color: "#557C68" }} />
                <Typography fontWeight={800}>{t("pages.careProposals.approve")}</Typography>
              </Box>
              <Typography fontSize={12.5} color="text.secondary" mb={2}>
                {t("pages.careProposals.selected", { selected: selected.length, total: proposals.length })}
              </Typography>
              {selectedProposals.length > 0 && (
                <Box sx={{ mb: 2, maxHeight: 140, overflow: "auto", pr: 0.5 }}>
                  {selectedProposals.map((p) => (
                    <Typography key={p.proposalId} fontSize={12.5} color="text.secondary" noWrap>
                      • {p.title}
                    </Typography>
                  ))}
                </Box>
              )}
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={1.5}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="date"
                    label={t("common.startDate")}
                    InputLabelProps={{ shrink: true }}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="date"
                    label={t("common.endDate")}
                    InputLabelProps={{ shrink: true }}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    label={t("pages.careProposals.notes")}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<CheckCircle />}
                    onClick={approve}
                    disabled={saving || selected.length === 0}
                    sx={{
                      borderRadius: "12px",
                      py: 1.2,
                      background: "linear-gradient(135deg,#557C68,#7FA38A)",
                      fontWeight: 700,
                    }}
                  >
                    {saving
                      ? t("pages.careProposals.approving")
                      : t("pages.careProposals.approveBtn", { count: selected.length })}
                  </Button>
                </Grid>
              </Grid>
              {result && (
                <Box sx={{ mt: 2, p: 1.5, bgcolor: "#ECFDF5", borderRadius: "12px" }}>
                  <Typography fontWeight={800} fontSize={13} color="#059669">
                    {result.title}
                  </Typography>
                  <Typography fontSize={12} color="text.secondary">
                    {t("common.status")}: {result.status}
                  </Typography>
                  <Typography fontSize={12} color="text.secondary">
                    {t("pages.careProposals.resultItems", { count: result.items?.length ?? 0 })}
                  </Typography>
                  {result.startDate && (
                    <Typography fontSize={12} color="text.secondary">
                      {t("common.startDate")}: {formatVnDate(result.startDate)}
                    </Typography>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </PageHeader>
  );
}
