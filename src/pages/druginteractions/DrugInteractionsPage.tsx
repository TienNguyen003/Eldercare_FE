import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { CheckCircle, LocalPharmacy, Refresh, Science, Search, WarningAmber } from "@mui/icons-material";
import { useI18n } from "../../i18n";
import PageHeader from "../../components/common/PageHeader";
import { FormError, SeverityChip, StatCard } from "../../components/v1/ui";
import { checkDrugInteraction, getMedicationAlerts, searchDrugInteractions } from "../../api/drugInteractions";
import { errorMessage } from "../../api/client";
import { useElderlyOptions } from "../../hooks/useElderlyOptions";
import { formatVnDateTime } from "../../utils/datetime";
import type { DrugInteraction, DrugInteractionCheck, MedicationAlert, PagedData } from "../../types/eldercare";

export default function DrugInteractionsPage() {
  const { t } = useI18n();
  const { elderlies } = useElderlyOptions();
  const [tab, setTab] = useState(0);

  const [elderlyId, setElderlyId] = useState<number | "">("");
  const [medicationIds, setMedicationIds] = useState("");
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState("");
  const [result, setResult] = useState<DrugInteractionCheck | null>(null);

  const [alertElderlyId, setAlertElderlyId] = useState<number | "">("");
  const [alertStatus, setAlertStatus] = useState("");
  const [alerts, setAlerts] = useState<MedicationAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState("");

  const [query, setQuery] = useState("");
  const [library, setLibrary] = useState<PagedData<DrugInteraction> | null>(null);
  const [libraryPage, setLibraryPage] = useState(0);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryError, setLibraryError] = useState("");

  useEffect(() => {
    if (elderlyId === "" && elderlies.length > 0) setElderlyId(elderlies[0].id);
    if (alertElderlyId === "" && elderlies.length > 0) setAlertElderlyId(elderlies[0].id);
  }, [elderlies, elderlyId, alertElderlyId]);

  const runCheck = async () => {
    if (!elderlyId) {
      setCheckError(t("pages.drug.errSelect"));
      return;
    }
    const ids = medicationIds
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (ids.length === 0) {
      setCheckError(t("pages.drug.errIds"));
      return;
    }
    setChecking(true);
    setCheckError("");
    setResult(null);
    try {
      setResult(await checkDrugInteraction({ elderlyId: Number(elderlyId), medicationIds: ids }));
    } catch (err) {
      setCheckError(errorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  const loadAlerts = useCallback(async () => {
    if (!alertElderlyId) return;
    setAlertsLoading(true);
    setAlertsError("");
    try {
      setAlerts((await getMedicationAlerts(Number(alertElderlyId), alertStatus || undefined)) ?? []);
    } catch (err) {
      setAlertsError(errorMessage(err));
    } finally {
      setAlertsLoading(false);
    }
  }, [alertElderlyId, alertStatus]);
  useEffect(() => {
    if (tab === 1) loadAlerts();
  }, [tab, loadAlerts]);

  const loadLibrary = useCallback(async () => {
    setLibraryLoading(true);
    setLibraryError("");
    try {
      setLibrary(await searchDrugInteractions({ q: query || undefined, page: libraryPage, size: 10 }));
    } catch (err) {
      setLibraryError(errorMessage(err));
    } finally {
      setLibraryLoading(false);
    }
  }, [query, libraryPage]);
  useEffect(() => {
    if (tab === 2) loadLibrary();
  }, [tab, loadLibrary]);

  return (
    <PageHeader title={t("pages.drug.title")} subtitle={t("pages.drug.subtitle")} badge="F09">
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ mb: 2.5, "& .MuiTab-root": { textTransform: "none", fontWeight: 700 } }}
      >
        <Tab label={t("pages.drug.tab.check")} icon={<Science sx={{ fontSize: 18 }} />} iconPosition="start" />
        <Tab label={t("pages.drug.tab.alerts")} icon={<WarningAmber sx={{ fontSize: 18 }} />} iconPosition="start" />
        <Tab label={t("pages.drug.tab.library")} icon={<Search sx={{ fontSize: 18 }} />} iconPosition="start" />
      </Tabs>

      {tab === 0 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} lg={5}>
            <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5" }}>
              <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                  <LocalPharmacy sx={{ color: "#557C68" }} />
                  <Typography fontWeight={800}>{t("pages.drug.checkInfo")}</Typography>
                </Box>
                {checkError && <FormError error={checkError} />}
                <Grid container spacing={1.8}>
                  <Grid item xs={12}>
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
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label={t("pages.drug.medIds")}
                      value={medicationIds}
                      onChange={(e) => setMedicationIds(e.target.value)}
                      placeholder={t("pages.drug.medIdsPlaceholder")}
                      helperText={t("pages.drug.medIdsHelp")}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<Science />}
                      onClick={runCheck}
                      disabled={checking}
                      sx={{
                        borderRadius: "8px",
                        py: 1.2,
                        background: "linear-gradient(135deg,#557C68,#739886)",
                        fontWeight: 700,
                      }}
                    >
                      {checking ? t("pages.drug.checking") : t("pages.drug.checkBtn")}
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={7}>
            {checking ? (
              <Box sx={{ py: 8, display: "flex", justifyContent: "center" }}>
                <CircularProgress sx={{ color: "#557C68" }} />
              </Box>
            ) : !result ? (
              <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", p: 5, textAlign: "center" }}>
                <Science sx={{ fontSize: 42, color: "#7B8A84", mb: 1 }} />
                <Typography fontWeight={700}>{t("pages.drug.noResult")}</Typography>
                <Typography fontSize={13} color="text.secondary">
                  {t("pages.drug.noResultDesc")}
                </Typography>
              </Card>
            ) : (
              <>
                <Grid container spacing={2} mb={2}>
                  <Grid item xs={6} md={3}>
                    <StatCard
                      label={t("pages.drug.result.conclusion")}
                      value={result.safe ? t("pages.drug.result.safe") : t("pages.drug.result.risk")}
                      icon={result.safe ? <CheckCircle /> : <WarningAmber />}
                      color={result.safe ? "#378568" : "#D65C5C"}
                      bg={result.safe ? "#EEF7F2" : "#FBF1F1"}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <StatCard
                      label={t("pages.drug.result.severity")}
                      value={<SeverityChip severity={result.overallSeverity} />}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <StatCard
                      label={t("pages.drug.result.interactions")}
                      value={result.interactions.length}
                      icon={<Science />}
                      color="#C4852A"
                      bg="#FBF7EE"
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <StatCard
                      label={t("pages.drug.result.alertsCreated")}
                      value={result.alertsCreated}
                      icon={<WarningAmber />}
                      color="#5485B8"
                      bg="#EEF4F8"
                    />
                  </Grid>
                </Grid>
                {result.requiresReview && (
                  <Alert severity="warning" sx={{ mb: 2, borderRadius: "10px" }}>
                    {t("pages.drug.review")}
                  </Alert>
                )}
                <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2 }}>
                  <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                    <Typography fontWeight={800} mb={1.5}>
                      {t("pages.drug.details")}
                    </Typography>
                    {result.interactions.length === 0 ? (
                      <Typography fontSize={13} color="text.secondary">
                        {t("pages.drug.noInteractions")}
                      </Typography>
                    ) : (
                      result.interactions.map((item, idx) => (
                        <Box
                          key={`${item.medicationAId}-${item.medicationBId}-${idx}`}
                          sx={{ p: 1.5, border: "1px solid #E4EAE5", borderRadius: "10px", mb: 1 }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.4, flexWrap: "wrap" }}>
                            <Typography fontWeight={700} fontSize={13.5}>
                              {item.medicationAName} + {item.medicationBName}
                            </Typography>
                            <SeverityChip severity={item.severity} />
                          </Box>
                          <Typography fontSize={12.5} color="text.secondary">
                            {item.description}
                          </Typography>
                          <Typography fontSize={12.5} color="#557C68" mt={0.4}>
                            <b>{t("pages.drug.recommendation")}</b> {item.recommendation}
                          </Typography>
                        </Box>
                      ))
                    )}
                    {result.duplicates.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        <Typography fontWeight={700} fontSize={13} mb={0.5}>
                          {t("pages.drug.duplicates")}
                        </Typography>
                        {result.duplicates.map((d, idx) => (
                          <Typography key={idx} fontSize={12.5} color="#C4852A">
                            • {t("pages.drug.duplicateItem", { ids: d.medicationIds.join(", #"), reason: d.reason })}
                          </Typography>
                        ))}
                      </Box>
                    )}
                    {result.dosageWarnings.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        <Typography fontWeight={700} fontSize={13} mb={0.5}>
                          {t("pages.drug.dosageWarnings")}
                        </Typography>
                        {result.dosageWarnings.map((d, idx) => (
                          <Typography key={idx} fontSize={12.5} color="#D65C5C">
                            • {t("pages.drug.dosageItem", { id: d.medicationId, msg: d.message })}
                          </Typography>
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </Grid>
        </Grid>
      )}

      {tab === 1 && (
        <Box>
          <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2.5 }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Grid container spacing={1.5} alignItems="center">
                <Grid item xs={12} sm={4} md={3}>
                  <TextField
                    select
                    fullWidth
                    label={t("nav.elderly")}
                    value={alertElderlyId}
                    onChange={(e) => setAlertElderlyId(Number(e.target.value))}
                  >
                    {elderlies.map((e) => (
                      <MenuItem key={e.id} value={e.id}>
                        {e.fullName}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={4} md={3}>
                  <TextField
                    select
                    fullWidth
                    label={t("common.status")}
                    value={alertStatus}
                    onChange={(e) => setAlertStatus(e.target.value)}
                  >
                    <MenuItem value="">{t("common.all")}</MenuItem>
                    <MenuItem value="OPEN">{t("pages.drug.alertStatus.open")}</MenuItem>
                    <MenuItem value="ACKNOWLEDGED">{t("pages.drug.alertStatus.ack")}</MenuItem>
                    <MenuItem value="RESOLVED">{t("pages.drug.alertStatus.resolved")}</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={6} sm={3} md={2}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Refresh />}
                    onClick={loadAlerts}
                    sx={{ borderRadius: "8px" }}
                  >
                    {t("common.refresh")}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
          {alertsError && <FormError error={alertsError} />}
          <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", overflow: "hidden" }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#F7F9F7" }}>
                    {[
                      t("pages.drug.col.med"),
                      t("pages.drug.col.related"),
                      t("pages.drug.col.type"),
                      t("pages.drug.col.severity"),
                      t("pages.drug.col.content"),
                      t("common.status"),
                      t("pages.drug.col.time"),
                    ].map((h) => (
                      <TableCell
                        key={h}
                        sx={{ fontWeight: 700, fontSize: 11.5, color: "#68776F", textTransform: "uppercase" }}
                      >
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alertsLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">{t("common.loading")}</Typography>
                      </TableCell>
                    </TableRow>
                  ) : alerts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">{t("pages.drug.noAlerts")}</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    alerts.map((a) => (
                      <TableRow key={a.id} hover>
                        <TableCell>
                          <Typography fontSize={13} fontWeight={600}>
                            {a.medicationName || (a.medicationId ? `#${a.medicationId}` : "—")}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={12.5}>{a.relatedMedicationName || "—"}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={a.type}
                            sx={{ bgcolor: "#F4F7F5", color: "#68776F", fontSize: 10.5, fontWeight: 700 }}
                          />
                        </TableCell>
                        <TableCell>
                          <SeverityChip severity={a.severity} />
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={12.5} sx={{ maxWidth: 280 }}>
                            {a.message}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={a.status}
                            sx={{
                              bgcolor: a.status === "RESOLVED" ? "#EEF7F2" : "#FBF7EE",
                              color: a.status === "RESOLVED" ? "#378568" : "#C4852A",
                              fontSize: 10.5,
                              fontWeight: 700,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={12}>{formatVnDateTime(a.createdAt)}</Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Box>
      )}

      {tab === 2 && (
        <Box>
          <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", mb: 2.5 }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Grid container spacing={1.5} alignItems="center">
                <Grid item xs={12} sm={8} md={6}>
                  <TextField
                    fullWidth
                    label={t("pages.drug.searchLabel")}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setLibraryPage(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") loadLibrary();
                    }}
                    InputProps={{ startAdornment: <Search sx={{ color: "#7B8A84", mr: 1, fontSize: 18 }} /> }}
                  />
                </Grid>
                <Grid item xs={6} sm={4} md={2}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Search />}
                    onClick={loadLibrary}
                    sx={{ borderRadius: "8px" }}
                  >
                    {t("pages.drug.searchBtn")}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
          {libraryError && <FormError error={libraryError} />}
          <Card sx={{ borderRadius: "10px", border: "1px solid #E4EAE5", overflow: "hidden" }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#F7F9F7" }}>
                    {[
                      t("pages.drug.col.medA"),
                      t("pages.drug.col.medB"),
                      t("pages.drug.col.severity"),
                      t("pages.drug.col.desc"),
                      t("pages.drug.col.recommend"),
                      t("pages.drug.col.source"),
                    ].map((h) => (
                      <TableCell
                        key={h}
                        sx={{ fontWeight: 700, fontSize: 11.5, color: "#68776F", textTransform: "uppercase" }}
                      >
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {libraryLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">{t("common.loading")}</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (library?.content?.length ?? 0) === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">{t("pages.drug.noLibrary")}</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    library?.content.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <Typography fontSize={13} fontWeight={600}>
                            {item.medicationAName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={13} fontWeight={600}>
                            {item.medicationBName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <SeverityChip severity={item.severity} />
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={12.5} sx={{ maxWidth: 260 }}>
                            {item.description}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={12.5} sx={{ maxWidth: 260 }}>
                            {item.recommendation}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={12} color="text.secondary">
                            {item.source || item.evidenceLevel || "—"}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={library?.totalElements ?? 0}
              page={libraryPage}
              rowsPerPage={10}
              rowsPerPageOptions={[10]}
              onPageChange={(_, p) => setLibraryPage(p)}
              labelDisplayedRows={({ from: a, to: b, count }) => `${a}–${b} / ${count}`}
            />
          </Card>
        </Box>
      )}
    </PageHeader>
  );
}
