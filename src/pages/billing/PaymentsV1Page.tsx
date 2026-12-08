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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { AccountBalanceWallet, Add, OpenInNew, Payment, ReceiptLong, Refresh } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, StatCard } from "../../components/v1/ui";
import { createInvoice, createPayment, getPayments } from "../../api/payments";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatVnDateTime, formatVnd } from "../../utils/datetime";
import type { Payment as PaymentModel, PaymentMethod } from "../../types/eldercare";

export default function PaymentsV1Page() {
  const { t } = useI18n();
  const { elderlies, isFamily } = useElderlyOptions();
  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [rows, setRows] = useState<PaymentModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    amount: "",
    method: "CASH" as PaymentMethod,
    description: "",
    servicePackageId: "",
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<unknown>(null);
  const [invoiceBusy, setInvoiceBusy] = useState<number | null>(null);

  const METHOD_LABELS: Record<string, string> = {
    CASH: t("pages.payments.method.cash"),
    BANK_TRANSFER: t("pages.payments.method.transfer"),
    CARD: t("pages.payments.method.card"),
    MOMO: "MoMo",
    ZALOPAY: "ZaloPay",
    VNPAY: "VNPay",
  };
  const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: t("status.PENDING"), color: "#C4852A", bg: "#FBF7EE" },
    PAID: { label: t("status.PAID"), color: "#378568", bg: "#EEF7F2" },
    FAILED: { label: t("status.CANCELLED"), color: "#D65C5C", bg: "#FBF1F1" },
    REFUNDED: { label: t("pages.invoices.status.refunded"), color: "#5485B8", bg: "#EEF4F8" },
  };
  function PaymentStatusChip({ status }: { status: string }) {
    const meta = STATUS_META[status] ?? { label: status, color: "#68776F", bg: "#F4F7F5" };
    return (
      <Chip
        size="small"
        label={meta.label}
        sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, fontSize: 11, borderRadius: "9px" }}
      />
    );
  }

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId]);

  const load = useCallback(async () => {
    if (!elderlyId) return;
    setLoading(true);
    setError(null);
    try {
      setRows((await getPayments(Number(elderlyId))) ?? []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [elderlyId]);
  useEffect(() => {
    load();
  }, [load]);

  const totalPaid = rows.filter((r) => r.status === "PAID").reduce((s, r) => s + Number(r.amount ?? 0), 0);
  const totalPending = rows.filter((r) => r.status === "PENDING").reduce((s, r) => s + Number(r.amount ?? 0), 0);

  const openCreate = () => {
    setForm({ amount: "", method: "CASH", description: "", servicePackageId: "" });
    setFormError(null);
    setDialogOpen(true);
  };
  const save = async () => {
    if (!elderlyId) {
      setFormError(t("pages.paymentsv1.needElderly"));
      return;
    }
    if (!form.amount || Number(form.amount) <= 0) {
      setFormError(t("pages.paymentsv1.amountInvalid"));
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const created = await createPayment({
        elderlyId: Number(elderlyId),
        amount: Number(form.amount),
        method: form.method,
        description: form.description || undefined,
        servicePackageId: form.servicePackageId ? Number(form.servicePackageId) : null,
      });
      setDialogOpen(false);
      setNotice(
        t("pages.paymentsv1.created", {
          code: created.paymentCode ? `#${created.paymentCode}` : `#${created.id}`,
          amount: formatVnd(created.amount),
        }),
      );
      await load();
    } catch (err) {
      setFormError(err);
    } finally {
      setSaving(false);
    }
  };
  const makeInvoice = async (payment: PaymentModel) => {
    setInvoiceBusy(payment.id);
    setError(null);
    try {
      const invoice = await createInvoice(payment.id);
      setNotice(t("pages.paymentsv1.invoiceCreated", { invoiceNo: invoice.invoiceNo, id: payment.id }));
      await load();
    } catch (err) {
      setError(err);
    } finally {
      setInvoiceBusy(null);
    }
  };

  return (
    <PageHeader
      title={t("pages.paymentsv1.title")}
      subtitle={t("pages.paymentsv1.subtitle")}
      badge="F04"
      action={isFamily ? undefined : { label: t("pages.paymentsv1.create"), onClick: openCreate, icon: <Add /> }}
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

      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={6} md={3}>
          <StatCard label={t("pages.paymentsv1.total")} value={rows.length} icon={<Payment />} />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.paymentsv1.paid")}
            value={formatVnd(totalPaid)}
            icon={<AccountBalanceWallet />}
            color="#378568"
            bg="#EEF7F2"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.paymentsv1.pending")}
            value={formatVnd(totalPending)}
            icon={<Payment />}
            color="#C4852A"
            bg="#FBF7EE"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            label={t("pages.paymentsv1.invoices")}
            value={rows.filter((r) => r.invoiceId).length}
            icon={<ReceiptLong />}
            color="#5485B8"
            bg="#EEF4F8"
          />
        </Grid>
      </Grid>

      {error !== null && <FormError error={error} />}
      {notice && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "10px" }} onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}

      <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", overflow: "hidden" }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#F7F9F7" }}>
                {[
                  t("pages.paymentsv1.code"),
                  t("pages.paymentsv1.amount"),
                  t("pages.paymentsv1.method"),
                  t("common.status"),
                  t("pages.paymentsv1.createdAt"),
                  t("pages.paymentsv1.invoice"),
                  t("pages.paymentsv1.link"),
                ].map((h) => (
                  <TableCell
                    key={h}
                    sx={{
                      fontWeight: 700,
                      fontSize: 11.5,
                      color: "#68776F",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">{t("common.loading")}</Typography>
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">{t("pages.paymentsv1.empty")}</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Typography fontWeight={700} fontSize={13}>
                        {row.paymentCode || `#${row.id}`}
                      </Typography>
                      {row.description && (
                        <Typography fontSize={11.5} color="text.secondary" noWrap sx={{ maxWidth: 220 }}>
                          {row.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight={700} fontSize={13}>
                        {formatVnd(row.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={13}>{METHOD_LABELS[row.method] ?? row.method}</Typography>
                    </TableCell>
                    <TableCell>
                      <PaymentStatusChip status={row.status} />
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={12.5}>{formatVnDateTime(row.paymentDate || row.paidAt)}</Typography>
                    </TableCell>
                    <TableCell>
                      {row.invoiceId ? (
                        <Chip
                          size="small"
                          label={`#${row.invoiceId}`}
                          sx={{ bgcolor: "#EDF3EF", color: "#557C68", fontWeight: 700 }}
                        />
                      ) : isFamily ? (
                        <Typography fontSize={12} color="text.disabled">
                          —
                        </Typography>
                      ) : (
                        <Button
                          size="small"
                          disabled={invoiceBusy === row.id}
                          onClick={() => makeInvoice(row)}
                          sx={{ textTransform: "none", fontSize: 12 }}
                        >
                          {invoiceBusy === row.id
                            ? t("pages.paymentsv1.creatingInvoice")
                            : t("pages.paymentsv1.createInvoice")}
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      {row.paymentUrl ? (
                        <Button
                          size="small"
                          endIcon={<OpenInNew sx={{ fontSize: 14 }} />}
                          href={row.paymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ textTransform: "none", fontSize: 12 }}
                        >
                          {t("pages.paymentsv1.payLink")}
                        </Button>
                      ) : (
                        <Typography fontSize={12} color="text.disabled">
                          —
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={800}>{t("pages.paymentsv1.create")}</DialogTitle>
        <DialogContent dividers>
          {formError !== null && <FormError error={formError} />}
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
                fullWidth
                type="number"
                label={t("pages.paymentsv1.amountVnd")}
                value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label={t("pages.paymentsv1.method")}
                value={form.method}
                onChange={(e) => setForm((p) => ({ ...p, method: e.target.value as PaymentMethod }))}
              >
                {Object.entries(METHOD_LABELS).map(([key, label]) => (
                  <MenuItem key={key} value={key}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label={t("pages.paymentsv1.packageId")}
                value={form.servicePackageId}
                onChange={(e) => setForm((p) => ({ ...p, servicePackageId: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                label={t("pages.paymentsv1.note")}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: "#68776F" }}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={save}
            disabled={saving}
            sx={{ borderRadius: "8px", background: "linear-gradient(135deg,#557C68,#739886)" }}
          >
            {saving ? t("common.saving") : t("pages.paymentsv1.create")}
          </Button>
        </DialogActions>
      </Dialog>
    </PageHeader>
  );
}
