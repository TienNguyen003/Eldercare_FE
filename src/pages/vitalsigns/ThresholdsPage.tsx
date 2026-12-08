import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, Grid, MenuItem, TextField, Typography } from "@mui/material";
import { Refresh, Save, Tune } from "@mui/icons-material";
import type { ChangeEvent } from "react";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError } from "../../components/v1/ui";
import { getVitalSignThresholds, updateVitalSignThresholds } from "../../api/vitalSigns";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatVnDateTime } from "../../utils/datetime";
import type { VitalSignThreshold } from "../../types/eldercare";

type NumericKey =
  | "systolicMin"
  | "systolicMax"
  | "diastolicMin"
  | "diastolicMax"
  | "heartRateMin"
  | "heartRateMax"
  | "temperatureMin"
  | "temperatureMax"
  | "oxygenMin"
  | "bloodSugarMin"
  | "bloodSugarMax"
  | "weightMin"
  | "weightMax";

type FormState = Record<NumericKey, string>;

const EMPTY: FormState = {
  systolicMin: "",
  systolicMax: "",
  diastolicMin: "",
  diastolicMax: "",
  heartRateMin: "",
  heartRateMax: "",
  temperatureMin: "",
  temperatureMax: "",
  oxygenMin: "",
  bloodSugarMin: "",
  bloodSugarMax: "",
  weightMin: "",
  weightMax: "",
};

const toForm = (t: VitalSignThreshold | null): FormState => {
  if (!t) return EMPTY;
  const next = { ...EMPTY };
  (Object.keys(EMPTY) as NumericKey[]).forEach((key) => {
    const value = t[key];
    next[key] = value === null || value === undefined ? "" : String(value);
  });
  return next;
};

export default function ThresholdsPage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [threshold, setThreshold] = useState<VitalSignThreshold | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState("");

  const FIELDS: { group: string; items: { key: NumericKey; label: string; step?: string }[] }[] = [
    {
      group: t("pages.vitals.thresholds.bp"),
      items: [
        { key: "systolicMin", label: t("pages.vitals.thresholds.systolicMin") },
        { key: "systolicMax", label: t("pages.vitals.thresholds.systolicMax") },
        { key: "diastolicMin", label: t("pages.vitals.thresholds.diastolicMin") },
        { key: "diastolicMax", label: t("pages.vitals.thresholds.diastolicMax") },
      ],
    },
    {
      group: t("pages.vitals.thresholds.hr"),
      items: [
        { key: "heartRateMin", label: t("pages.vitals.thresholds.min") },
        { key: "heartRateMax", label: t("pages.vitals.thresholds.max") },
      ],
    },
    {
      group: t("pages.vitals.thresholds.temp"),
      items: [
        { key: "temperatureMin", label: t("pages.vitals.thresholds.min"), step: "0.1" },
        { key: "temperatureMax", label: t("pages.vitals.thresholds.max"), step: "0.1" },
      ],
    },
    {
      group: t("pages.vitals.thresholds.other"),
      items: [
        { key: "oxygenMin", label: t("pages.vitals.thresholds.oxygenMin") },
        { key: "bloodSugarMin", label: t("pages.vitals.thresholds.bloodSugarMin"), step: "0.1" },
        { key: "bloodSugarMax", label: t("pages.vitals.thresholds.bloodSugarMax"), step: "0.1" },
        { key: "weightMin", label: t("pages.vitals.thresholds.weightMin"), step: "0.1" },
        { key: "weightMax", label: t("pages.vitals.thresholds.weightMax"), step: "0.1" },
      ],
    },
  ];

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError(null);
    setNotice("");
    try {
      const data = await getVitalSignThresholds(Number(elderlyId));
      setThreshold(data);
      setForm(toForm(data));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [elderlyId]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (key: NumericKey) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const save = async () => {
    if (!elderlyId) return;
    setSaving(true);
    setError(null);
    setNotice("");
    try {
      const body = Object.fromEntries(
        (Object.keys(EMPTY) as NumericKey[]).map((key) => [key, form[key].trim() === "" ? null : Number(form[key])]),
      );
      const updated = await updateVitalSignThresholds(Number(elderlyId), body);
      setThreshold(updated);
      setForm(toForm(updated));
      setNotice(t("pages.vitals.thresholds.saved"));
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageHeader title={t("pages.vitals.thresholds.title")} subtitle={t("pages.vitals.thresholds.subtitle")} badge="F10">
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
                {t("pages.vitals.thresholds.reload")}
              </Button>
            </Grid>
            <Grid item xs={12} sm={4} md={6}>
              {threshold?.isDefault && (
                <Alert severity="info" sx={{ borderRadius: "10px" }}>
                  {t("pages.vitals.thresholds.default")}
                </Alert>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error !== null && <FormError error={error} />}
      {notice && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "10px" }} onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}

      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5" }}>
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Tune sx={{ color: "#557C68" }} />
            <Box sx={{ flex: 1 }}>
              <Typography fontWeight={800}>{t("pages.vitals.thresholds.config")}</Typography>
              <Typography fontSize={12} color="text.secondary">
                {threshold?.updatedBy
                  ? t("pages.vitals.thresholds.updatedBy", { name: threshold.updatedBy })
                  : t("pages.vitals.thresholds.noUpdate")}
                {threshold?.updatedAt ? ` · ${formatVnDateTime(threshold.updatedAt)}` : ""}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2.5}>
            {FIELDS.map((group) => (
              <Grid item xs={12} md={6} key={group.group}>
                <Box sx={{ border: "1px solid #E4EAE5", borderRadius: "10px", p: 2 }}>
                  <Typography fontWeight={700} fontSize={13.5} mb={1.5}>
                    {group.group}
                  </Typography>
                  <Grid container spacing={1.5}>
                    {group.items.map((item) => (
                      <Grid item xs={6} key={item.key}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label={item.label}
                          value={form[item.key]}
                          onChange={set(item.key)}
                          inputProps={{ step: item.step ?? "1" }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2.5 }}>
            <Button
              onClick={() => setForm(toForm(threshold))}
              disabled={loading || saving}
              sx={{ borderRadius: "8px", color: "#68776F" }}
            >
              {t("pages.vitals.thresholds.restore")}
            </Button>
            <Button
              variant="contained"
              onClick={save}
              disabled={saving || loading}
              startIcon={<Save />}
              sx={{ borderRadius: "8px", background: "linear-gradient(135deg,#557C68,#739886)", px: 3 }}
            >
              {saving ? t("common.saving") : t("pages.vitals.thresholds.save")}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </PageHeader>
  );
}
