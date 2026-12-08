import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { AccountBalance, CheckCircle, ErrorOutline, Payments, Refresh, WarningAmber } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, StatCard } from "../../components/v1/ui";
import { getDebtSummary } from "../../api/payments";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatRate, formatVnd, formatVnDate } from "../../utils/datetime";
import type { DebtSummary } from "../../types/eldercare";

export default function DebtPage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [summary, setSummary] = useState<DebtSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError("");
    try {
      setSummary(await getDebtSummary(Number(elderlyId)));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [elderlyId]);

  useEffect(() => {
    load();
  }, [load]);

  const paidRate = summary && summary.totalBilled > 0 ? (summary.totalPaid / summary.totalBilled) * 100 : 0;
  const outstandingRate =
    summary && summary.totalBilled > 0 ? (summary.totalOutstanding / summary.totalBilled) * 100 : 0;

  return (
    <PageHeader title={t("pages.debt.title")} subtitle={t("pages.debt.subtitle")} badge="F04">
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

      {summary && (
        <>
          {summary.overdueAmount > 0 && (
            <Alert severity="error" icon={<WarningAmber />} sx={{ mb: 2.5, borderRadius: "10px" }}>
              {t("pages.debt.overdueAlert", { amount: formatVnd(summary.overdueAmount) })}
            </Alert>
          )}

          <Grid container spacing={2.5} mb={3}>
            <Grid item xs={6} md={3}>
              <StatCard label={t("pages.debt.billed")} value={formatVnd(summary.totalBilled)} icon={<Payments />} />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                label={t("pages.debt.paid")}
                value={formatVnd(summary.totalPaid)}
                icon={<CheckCircle />}
                color="#378568"
                bg="#EEF7F2"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                label={t("pages.debt.outstanding")}
                value={formatVnd(summary.totalOutstanding)}
                icon={<AccountBalance />}
                color="#C4852A"
                bg="#FBF7EE"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                label={t("pages.debt.overdue")}
                value={formatVnd(summary.overdueAmount)}
                icon={<ErrorOutline />}
                color="#D65C5C"
                bg="#FBF1F1"
              />
            </Grid>
          </Grid>

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={7}>
              <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5" }}>
                <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>
                    {t("pages.debt.progress")}
                  </Typography>
                  <Box sx={{ mb: 2.5 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography fontSize={13}>{t("pages.debt.paidLabel")}</Typography>
                      <Typography fontWeight={800} color="#378568">
                        {formatRate(paidRate)}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, Math.max(0, paidRate))}
                      sx={{
                        height: 10,
                        borderRadius: 5,
                        bgcolor: "#EEF7F2",
                        "& .MuiLinearProgress-bar": { bgcolor: "#378568", borderRadius: 5 },
                      }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography fontSize={13}>{t("pages.debt.outstandingLabel")}</Typography>
                      <Typography fontWeight={800} color="#C4852A">
                        {formatRate(outstandingRate)}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, Math.max(0, outstandingRate))}
                      sx={{
                        height: 10,
                        borderRadius: 5,
                        bgcolor: "#FBF7EE",
                        "& .MuiLinearProgress-bar": { bgcolor: "#C4852A", borderRadius: 5 },
                      }}
                    />
                  </Box>
                  {loading && (
                    <Typography fontSize={12} color="text.disabled" mt={2}>
                      {t("pages.debt.refreshing")}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={5}>
              <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", height: "100%" }}>
                <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                  <Typography fontWeight={800} mb={2}>
                    {t("pages.debt.details")}
                  </Typography>
                  {[
                    [t("pages.debt.invoiceCount"), String(summary.invoiceCount)],
                    [t("pages.debt.unpaidCount"), String(summary.unpaidInvoiceCount)],
                    [
                      t("pages.debt.lastPayment"),
                      summary.lastPaymentDate ? formatVnDate(summary.lastPaymentDate) : "—",
                    ],
                  ].map(([label, value]) => (
                    <Box
                      key={label}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        py: 1,
                        borderBottom: "1px solid #F4F7F5",
                      }}
                    >
                      <Typography fontSize={13} color="text.secondary">
                        {label}
                      </Typography>
                      <Typography fontSize={13} fontWeight={700}>
                        {value}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </PageHeader>
  );
}
