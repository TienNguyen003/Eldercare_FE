import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  TablePagination,
  TextField,
  Typography,
} from "@mui/material";
import { MonitorHeart, Refresh, Save, Speed, Thermostat, WaterDrop, WarningAmber } from "@mui/icons-material";
import { useSearchParams } from "react-router-dom";
import type { ChangeEvent, FormEvent } from "react";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, StatCard } from "../../components/v1/ui";
import { createVitalSign, getAbnormalVitalSigns } from "../../api/vitalSigns";
import { errorMessage, fieldErrors } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatVnDateTime, nowApiDateTime } from "../../utils/datetime";
import type { PagedData, VitalSign } from "../../types/eldercare";

interface FormState {
  systolic: string;
  diastolic: string;
  heartRate: string;
  temperature: string;
  oxygen: string;
  bloodSugar: string;
  weight: string;
  recordedAt: string;
  notes: string;
}

const EMPTY: FormState = {
  systolic: "",
  diastolic: "",
  heartRate: "",
  temperature: "",
  oxygen: "",
  bloodSugar: "",
  weight: "",
  recordedAt: nowApiDateTime(),
  notes: "",
};

const num = (v: string): number | null => (v.trim() === "" ? null : Number(v));

export default function VitalSignsMonitorPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const queryElderlyId = Number(searchParams.get("elderlyId") ?? "");
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | "">(
    Number.isFinite(queryElderlyId) && queryElderlyId > 0 ? queryElderlyId : "",
  );
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<VitalSign | null>(null);

  const [abnormal, setAbnormal] = useState<PagedData<VitalSign> | null>(null);
  const [page, setPage] = useState(0);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const loadAbnormal = useCallback(async () => {
    setListLoading(true);
    setListError("");
    try {
      const data = await getAbnormalVitalSigns({
        elderlyId: elderlyId || undefined,
        page,
        size: 10,
      });
      setAbnormal(data);
    } catch (err) {
      setListError(errorMessage(err));
    } finally {
      setListLoading(false);
    }
  }, [elderlyId, page]);

  useEffect(() => {
    loadAbnormal();
  }, [loadAbnormal]);

  const set = (key: keyof FormState) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!elderlyId) {
      setError(t("pages.vitals.monitor.selectElderly"));
      return;
    }
    setSaving(true);
    setError(null);
    setNotice("");
    setResult(null);
    try {
      const created = await createVitalSign({
        elderlyId: Number(elderlyId),
        bloodPressureSystolic: num(form.systolic),
        bloodPressureDiastolic: num(form.diastolic),
        heartRate: num(form.heartRate),
        temperature: num(form.temperature),
        oxygenSaturation: num(form.oxygen),
        bloodSugar: num(form.bloodSugar),
        weight: num(form.weight),
        recordedAt: form.recordedAt || nowApiDateTime(),
        notes: form.notes || undefined,
      });
      setResult(created);
      setNotice(t("pages.vitals.monitor.success"));
      setForm({ ...EMPTY, recordedAt: nowApiDateTime() });
      setPage(0);
      await loadAbnormal();
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const fieldError = (field: string) => {
    const message = fieldErrors(error)[field];
    return message ? { error: true, helperText: message } : {};
  };

  return (
    <PageHeader title={t("pages.vitals.monitor.title")} subtitle={t("pages.vitals.monitor.subtitle")} badge="F10">
      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5" }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                <MonitorHeart sx={{ color: "#557C68" }} />
                <Typography fontWeight={800}>{t("pages.vitals.monitor.formTitle")}</Typography>
              </Box>

              {error !== null && <FormError error={error} />}
              {notice && (
                <Alert severity="success" sx={{ mb: 2, borderRadius: "10px" }} onClose={() => setNotice("")}>
                  {notice}
                </Alert>
              )}
              {result?.abnormal && (
                <Alert severity="warning" icon={<WarningAmber />} sx={{ mb: 2, borderRadius: "10px" }}>
                  {t("pages.vitals.monitor.abnormal", {
                    details: result.abnormalDetails ? `: ${result.abnormalDetails}` : "",
                  })}
                </Alert>
              )}

              <Box component="form" onSubmit={submit}>
                <Grid container spacing={1.8}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label={t("nav.elderly")}
                      value={elderlyId}
                      onChange={(e) => setElderlyId(Number(e.target.value))}
                      required
                    >
                      {elderlies.map((e) => (
                        <MenuItem key={e.id} value={e.id}>
                          {e.fullName}
                          {e.code ? ` (${e.code})` : ""}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t("pages.vitals.monitor.recordedAt")}
                      type="datetime-local"
                      InputLabelProps={{ shrink: true }}
                      value={form.recordedAt}
                      onChange={set("recordedAt")}
                      required
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <TextField
                      fullWidth
                      label={t("pages.vitals.monitor.systolic")}
                      type="number"
                      value={form.systolic}
                      onChange={set("systolic")}
                      inputProps={{ min: 0 }}
                      {...fieldError("bloodPressureSystolic")}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <TextField
                      fullWidth
                      label={t("pages.vitals.monitor.diastolic")}
                      type="number"
                      value={form.diastolic}
                      onChange={set("diastolic")}
                      inputProps={{ min: 0 }}
                      {...fieldError("bloodPressureDiastolic")}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <TextField
                      fullWidth
                      label={t("pages.vitals.monitor.heartRate")}
                      type="number"
                      value={form.heartRate}
                      onChange={set("heartRate")}
                      inputProps={{ min: 0 }}
                      {...fieldError("heartRate")}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <TextField
                      fullWidth
                      label={t("pages.vitals.monitor.temperature")}
                      type="number"
                      value={form.temperature}
                      onChange={set("temperature")}
                      inputProps={{ step: "0.1" }}
                      {...fieldError("temperature")}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <TextField
                      fullWidth
                      label={t("pages.vitals.monitor.oxygen")}
                      type="number"
                      value={form.oxygen}
                      onChange={set("oxygen")}
                      inputProps={{ min: 0, max: 100 }}
                      {...fieldError("oxygenSaturation")}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <TextField
                      fullWidth
                      label={t("pages.vitals.monitor.bloodSugar")}
                      type="number"
                      value={form.bloodSugar}
                      onChange={set("bloodSugar")}
                      inputProps={{ step: "0.1" }}
                      {...fieldError("bloodSugar")}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <TextField
                      fullWidth
                      label={t("pages.vitals.monitor.weight")}
                      type="number"
                      value={form.weight}
                      onChange={set("weight")}
                      inputProps={{ step: "0.1" }}
                      {...fieldError("weight")}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      label={t("pages.vitals.monitor.notes")}
                      value={form.notes}
                      onChange={set("notes")}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                      <Button
                        onClick={() => setForm({ ...EMPTY, recordedAt: nowApiDateTime() })}
                        sx={{ borderRadius: "8px", color: "#68776F" }}
                      >
                        {t("pages.vitals.monitor.reset")}
                      </Button>
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={saving}
                        startIcon={<Save />}
                        sx={{ borderRadius: "8px", background: "linear-gradient(135deg,#557C68,#739886)", px: 3 }}
                      >
                        {saving ? t("pages.vitals.monitor.saving") : t("pages.vitals.monitor.save")}
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Grid container spacing={2.5}>
            <Grid item xs={6}>
              <StatCard
                label={t("pages.vitals.monitor.abnormalTotal")}
                value={abnormal?.totalElements ?? 0}
                icon={<WarningAmber />}
                color="#D65C5C"
                bg="#FBF1F1"
              />
            </Grid>
            <Grid item xs={6}>
              <StatCard
                label={t("pages.vitals.monitor.elderlyCount")}
                value={elderlies.length}
                icon={<MonitorHeart />}
              />
            </Grid>
            <Grid item xs={12}>
              <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5" }}>
                <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                    <Speed sx={{ color: "#C4852A" }} />
                    <Typography fontWeight={800} flex={1}>
                      {t("pages.vitals.monitor.recentAbnormal")}
                    </Typography>
                    <Button
                      size="small"
                      onClick={loadAbnormal}
                      startIcon={<Refresh sx={{ fontSize: 16 }} />}
                      sx={{ textTransform: "none" }}
                    >
                      {t("common.refresh")}
                    </Button>
                  </Box>
                  {listError && (
                    <Typography color="error.main" fontSize={12.5} mb={1}>
                      {listError}
                    </Typography>
                  )}
                  {listLoading ? (
                    <Typography fontSize={13} color="text.secondary" py={3} textAlign="center">
                      {t("common.loading")}
                    </Typography>
                  ) : (abnormal?.content?.length ?? 0) === 0 ? (
                    <Typography fontSize={13} color="text.secondary" py={3} textAlign="center">
                      {t("pages.vitals.monitor.emptyAbnormal")}
                    </Typography>
                  ) : (
                    abnormal?.content.map((v) => (
                      <Box key={v.id} sx={{ py: 1.2, borderBottom: "1px solid #F4F7F5" }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                          <Typography fontSize={13} fontWeight={700}>
                            #{v.elderlyId}
                          </Typography>
                          <Typography fontSize={11.5} color="text.disabled">
                            {formatVnDateTime(v.recordedAt)}
                          </Typography>
                        </Box>
                        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mt: 0.4 }}>
                          {v.bloodPressureSystolic != null && (
                            <Typography fontSize={12}>
                              <b>
                                {v.bloodPressureSystolic}/{v.bloodPressureDiastolic ?? "—"}
                              </b>{" "}
                              mmHg
                            </Typography>
                          )}
                          {v.heartRate != null && (
                            <Typography fontSize={12}>
                              <b>{v.heartRate}</b> bpm
                            </Typography>
                          )}
                          {v.temperature != null && (
                            <Typography fontSize={12}>
                              <Thermostat sx={{ fontSize: 13 }} /> {v.temperature}°C
                            </Typography>
                          )}
                          {v.oxygenSaturation != null && (
                            <Typography fontSize={12}>
                              <WaterDrop sx={{ fontSize: 13 }} /> {v.oxygenSaturation}%
                            </Typography>
                          )}
                        </Box>
                        {v.abnormalDetails && (
                          <Typography fontSize={11.5} color="#D65C5C" mt={0.3}>
                            {v.abnormalDetails}
                          </Typography>
                        )}
                      </Box>
                    ))
                  )}
                  <TablePagination
                    component="div"
                    count={abnormal?.totalElements ?? 0}
                    page={page}
                    rowsPerPage={10}
                    rowsPerPageOptions={[10]}
                    onPageChange={(_, p) => setPage(p)}
                    labelDisplayedRows={({ from, to, count }) => t("common.pagination", { from, to, count })}
                    sx={{ px: 0 }}
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </PageHeader>
  );
}
