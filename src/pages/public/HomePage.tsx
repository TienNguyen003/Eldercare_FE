import { useNavigate } from "react-router-dom";
import { Box, Container, Typography, Button, Grid, Card, CardContent, Avatar, Chip, Stack } from "@mui/material";
import {
  Favorite,
  MonitorHeart,
  LocalPharmacy,
  Assignment,
  Groups,
  VerifiedUser,
  AccessTime,
  ArrowForward,
  Star,
  Phone,
  CheckCircle,
  Security,
} from "@mui/icons-material";
import { useI18n } from "../../i18n";
import SmartImage from "../../components/public/SmartImage";

type Translate = (key: string, vars?: Record<string, string | number>) => string;

function getServices(t: Translate) {
  return [
    {
      icon: <MonitorHeart />,
      title: t("pages.home.service.health"),
      desc: t("pages.home.service.healthDesc"),
      color: "#557C68",
      bg: "rgba(79,122,103,0.12)",
    },
    {
      icon: <LocalPharmacy />,
      title: t("pages.home.service.medication"),
      desc: t("pages.home.service.medicationDesc"),
      color: "#D99736",
      bg: "rgba(245,158,11,0.14)",
    },
    {
      icon: <Assignment />,
      title: t("pages.home.service.carePlan"),
      desc: t("pages.home.service.carePlanDesc"),
      color: "#739886",
      bg: "rgba(16,185,129,0.12)",
    },
    {
      icon: <Groups />,
      title: t("pages.home.service.team"),
      desc: t("pages.home.service.teamDesc"),
      color: "#5485B8",
      bg: "rgba(14,165,233,0.12)",
    },
  ];
}

function getSteps(t: Translate) {
  return [
    { title: t("public.step.register"), desc: t("public.step.registerDesc") },
    { title: t("public.step.plan"), desc: t("public.step.planDesc") },
    { title: t("public.step.track"), desc: t("public.step.trackDesc") },
  ];
}

function getStats(t: Translate) {
  return [
    { value: "500+", label: t("pages.home.stat.elderly"), icon: <Favorite /> },
    { value: "50+", label: t("pages.home.stat.staff"), icon: <Groups /> },
    { value: "24/7", label: t("pages.home.stat.support"), icon: <AccessTime /> },
    { value: "99%", label: t("pages.home.stat.satisfaction"), icon: <Star /> },
  ];
}

function getTestimonials(t: Translate) {
  return [
    {
      name: t("pages.home.testimonial.1.name"),
      role: t("pages.home.testimonial.1.role"),
      rating: 5,
      photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=70",
      content: t("pages.home.testimonial.1.content"),
    },
    {
      name: t("pages.home.testimonial.2.name"),
      role: t("pages.home.testimonial.2.role"),
      rating: 5,
      photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=70",
      content: t("pages.home.testimonial.2.content"),
    },
    {
      name: t("pages.home.testimonial.3.name"),
      role: t("pages.home.testimonial.3.role"),
      rating: 5,
      photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=70",
      content: t("pages.home.testimonial.3.content"),
    },
  ];
}

function getWhyPoints(t: Translate) {
  return [
    { icon: <VerifiedUser />, title: t("pages.home.why.1.title"), desc: t("pages.home.why.1.desc") },
    { icon: <MonitorHeart />, title: t("pages.home.why.2.title"), desc: t("pages.home.why.2.desc") },
    { icon: <Groups />, title: t("pages.home.why.3.title"), desc: t("pages.home.why.3.desc") },
    { icon: <Security />, title: t("pages.home.why.4.title"), desc: t("pages.home.why.4.desc") },
  ];
}

export default function HomePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const services = getServices(t);
  const steps = getSteps(t);
  const stats = getStats(t);
  const testimonials = getTestimonials(t);
  const whyPoints = getWhyPoints(t);

  return (
    <Box>
      {/* ============ HERO ============ */}
      <Box
        sx={{
          minHeight: "92vh",
          background: "linear-gradient(140deg,#1F332C 0%,#243D35 48%,#1F332C 100%)",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative glows */}
        <Box
          sx={{
            position: "absolute",
            top: "-6%",
            right: "4%",
            width: 460,
            height: 460,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(79,122,103,0.22) 0%, transparent 70%)",
            pointerEvents: "none",
            animation: "pulseGlow 8s ease-in-out infinite",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: "-10%",
            left: "2%",
            width: 380,
            height: 380,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(16,185,129,0.16) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            top: "30%",
            left: "40%",
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1, pt: { xs: 8, md: 4 }, pb: 8 }}>
          <Grid container spacing={5} alignItems="center">
            <Grid item xs={12} md={6}>
              <Chip
                icon={<VerifiedUser sx={{ fontSize: 15 }} />}
                label={t("public.hero.chip")}
                sx={{
                  bgcolor: "rgba(79,122,103,0.2)",
                  color: "#A9C7B8",
                  fontWeight: 600,
                  border: "1px solid rgba(94,234,212,0.25)",
                  "& .MuiChip-icon": { color: "#A9C7B8" },
                }}
              />
              <Typography
                variant="h2"
                fontWeight={800}
                sx={{ color: "#fff", lineHeight: 1.14, mb: 2, mt: 2, fontSize: { xs: 30, sm: 38, md: 44 } }}
              >
                {t("public.hero.line1")}
                <Box
                  component="span"
                  sx={{
                    background: "linear-gradient(135deg,#A9C7B8,#6EE7B7,#E7B86A)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {t("public.hero.line2")}
                </Box>
              </Typography>
              <Typography
                sx={{ color: "#7B8A84", fontWeight: 400, mb: 4, lineHeight: 1.8, fontSize: { xs: 15, md: 16.5 } }}
              >
                {t("public.hero.subtitle")}
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mb={3}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate("/register")}
                  sx={{
                    background: "linear-gradient(135deg,#557C68,#739886)",
                    px: 4,
                    py: 1.6,
                    fontSize: 15,
                    fontWeight: 700,
                    borderRadius: "10px",
                    boxShadow: "0 10px 30px rgba(79,122,103,0.45)",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      background: "linear-gradient(135deg,#3F6250,#378568)",
                      boxShadow: "0 14px 36px rgba(79,122,103,0.55)",
                    },
                  }}
                >
                  {t("public.hero.tryFree")}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<Phone />}
                  onClick={() => navigate("/contact")}
                  sx={{
                    borderColor: "rgba(255,255,255,0.25)",
                    color: "#3a614d",
                    px: 4,
                    py: 1.6,
                    fontSize: 15,
                    borderRadius: "10px",
                    "&:hover": { borderColor: "#A9C7B8", color: "#fff", bgcolor: "transparent" },
                  }}
                >
                  {t("public.hero.contact")}
                </Button>
              </Stack>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box sx={{ display: "flex" }}>
                  {["Nguyễn", "Trần", "Lê", "Phạm"].map((n, i) => (
                    <Avatar
                      key={n}
                      sx={{
                        width: 32,
                        height: 32,
                        ml: i ? -1 : 0,
                        border: "2px solid #1F332C",
                        background:
                          i % 2 ? "linear-gradient(135deg,#557C68,#739886)" : "linear-gradient(135deg,#D99736,#E7B86A)",
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {n[0]}
                    </Avatar>
                  ))}
                </Box>
                <Box>
                  <Typography sx={{ color: "#E4EAE5", fontWeight: 600, fontSize: 13 }}>
                    {t("public.hero.trusted")}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} sx={{ color: "#E7B86A", fontSize: 14 }} />
                    ))}
                    <Typography sx={{ color: "#68776F", fontSize: 12, ml: 0.5 }}>4.9/5</Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box sx={{ position: "relative", height: { xs: 400, md: 470 }, display: { xs: "none", md: "block" } }}>
                {/* Ảnh chính: nhân viên chăm sóc bên người cao tuổi */}
                <Box
                  sx={{
                    position: "absolute",
                    top: 30,
                    right: 0,
                    width: 330,
                    height: 410,
                    borderRadius: "18px",
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.16)",
                    boxShadow: "0 34px 70px rgba(0,0,0,0.5)",
                  }}
                >
                  <SmartImage
                    src="https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=75"
                    alt={t("pages.home.alt.caregiver")}
                    loading="eager"
                  />
                </Box>

                {/* Ảnh phụ: cặp vợ chồng cao tuổi hạnh phúc */}
                <Box
                  sx={{
                    position: "absolute",
                    bottom: -8,
                    left: 26,
                    width: 150,
                    height: 190,
                    borderRadius: "10px",
                    overflow: "hidden",
                    border: "4px solid rgba(11,18,32,0.95)",
                    boxShadow: "0 24px 48px rgba(0,0,0,0.5)",
                    animation: "floaty2 7s ease-in-out infinite",
                  }}
                >
                  <SmartImage
                    src="https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=400&q=75"
                    alt={t("pages.home.alt.couple")}
                  />
                </Box>

                {/* Glass card: chỉ số sức khỏe thời gian thực */}
                <Box
                  className="floaty"
                  sx={{
                    position: "absolute",
                    top: -6,
                    left: 0,
                    width: 268,
                    borderRadius: "10px",
                    bgcolor: "rgba(255,255,255,0.1)",
                    backdropFilter: "blur(18px)",
                    WebkitBackdropFilter: "blur(18px)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    p: 2.2,
                    boxShadow: "0 28px 56px rgba(0,0,0,0.48)",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 1.6 }}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: "8px",
                        background: "linear-gradient(135deg,#557C68,#739886)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <MonitorHeart sx={{ color: "#fff", fontSize: 18 }} />
                    </Box>
                    <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: 13.5 }}>
                      {t("pages.home.service.health")}
                    </Typography>
                    <Chip
                      label="LIVE"
                      size="small"
                      sx={{
                        ml: "auto",
                        bgcolor: "rgba(16,185,129,0.25)",
                        color: "#6EE7B7",
                        fontWeight: 800,
                        fontSize: 10,
                        height: 22,
                      }}
                    />
                  </Box>
                  <Stack spacing={1}>
                    {[
                      [t("public.hero.heartRate"), "78 bpm", "#E38383"],
                      [t("public.hero.bloodPressure"), "120/80", "#A9C7B8"],
                      ["SpO₂", "98%", "#6EE7B7"],
                    ].map(([k, v, c]) => (
                      <Box
                        key={k}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          px: 1.4,
                          py: 0.9,
                          borderRadius: "8px",
                          bgcolor: "rgba(255,255,255,0.07)",
                        }}
                      >
                        <Typography sx={{ color: "#B8C6D4", fontSize: 12 }}>{k}</Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                          <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>{v}</Typography>
                          <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: c }} />
                        </Box>
                      </Box>
                    ))}
                  </Stack>
                </Box>

                {/* Glass badge: nhắc thuốc */}
                <Box
                  className="floaty2"
                  sx={{
                    position: "absolute",
                    bottom: 34,
                    right: 36,
                    borderRadius: "10px",
                    bgcolor: "rgba(255,255,255,0.12)",
                    backdropFilter: "blur(16px)",
                    WebkitBackdropFilter: "blur(16px)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    px: 2.2,
                    py: 1.6,
                    boxShadow: "0 22px 44px rgba(0,0,0,0.45)",
                    display: "flex",
                    alignItems: "center",
                    gap: 1.2,
                  }}
                >
                  <Box
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: "10px",
                      bgcolor: "rgba(245,158,11,0.25)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <LocalPharmacy sx={{ color: "#E7B86A", fontSize: 17 }} />
                  </Box>
                  <Box>
                    <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: 12.5 }}>
                      {t("public.hero.medicationMorning")}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <CheckCircle sx={{ color: "#6EE7B7", fontSize: 14 }} />
                      <Typography sx={{ color: "#6EE7B7", fontSize: 11, fontWeight: 600 }}>
                        {t("public.hero.medicationTaken")}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ============ STATS ============ */}
      <Box sx={{ position: "relative", zIndex: 2, mt: { xs: -4, md: -12 } }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
              gap: 2.5,
              bgcolor: "#fff",
              borderRadius: "10px",
              boxShadow: "0 24px 60px rgba(11,18,32,0.14)",
              border: "1px solid #E4EAE5",
              p: { xs: 3, md: 4 },
            }}
          >
            {stats.map((s) => (
              <Box
                key={s.label}
                sx={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 0.9 }}
              >
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "15px",
                    background: "linear-gradient(135deg, rgba(79,122,103,0.12), rgba(16,185,129,0.12))",
                    color: "#557C68",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {s.icon}
                </Box>
                <Typography sx={{ color: "#24352E", fontWeight: 800, fontSize: { xs: 24, md: 30 }, lineHeight: 1.1 }}>
                  {s.value}
                </Typography>
                <Typography color="text.secondary" fontSize={13} fontWeight={500}>
                  {s.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ============ WHY US ============ */}
      <Box sx={{ py: { xs: 8, md: 10 }, bgcolor: "#fff" }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 5, md: 7 }} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box sx={{ position: "relative", pb: { xs: 3, md: 4 } }}>
                <Box sx={{ borderRadius: "24px", overflow: "hidden", boxShadow: "0 26px 60px rgba(11,18,32,0.16)" }}>
                  <SmartImage
                    src="https://images.unsplash.com/photo-1544027993-37dbfe43562a?auto=format&fit=crop&w=900&q=75"
                    alt={t("pages.home.alt.happy")}
                    sx={{ height: { xs: 300, md: 420 } }}
                  />
                </Box>
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    right: { xs: 12, md: -16 },
                    bgcolor: "#fff",
                    borderRadius: "10px",
                    p: 2.2,
                    boxShadow: "0 18px 44px rgba(11,18,32,0.16)",
                    border: "1px solid #E4EAE5",
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      borderRadius: "13px",
                      background: "linear-gradient(135deg,#557C68,#739886)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 8px 20px rgba(79,122,103,0.35)",
                    }}
                  >
                    <VerifiedUser sx={{ color: "#fff", fontSize: 22 }} />
                  </Box>
                  <Box>
                    <Typography fontWeight={800} fontSize={16} color="#24352E">
                      {t("public.hero.satisfaction")}
                    </Typography>
                    <Typography color="text.secondary" fontSize={12}>
                      {t("public.hero.satisfactionSub")}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Chip
                label={t("public.whyUs.chip")}
                sx={{ bgcolor: "rgba(79,122,103,0.1)", color: "#557C68", fontWeight: 700, mb: 2 }}
              />
              <Typography
                variant="h3"
                fontWeight={800}
                mb={1.5}
                sx={{ fontSize: { xs: 26, md: 32 }, color: "#24352E" }}
              >
                {t("public.whyUs.title")}
              </Typography>
              <Typography color="text.secondary" fontSize={15} lineHeight={1.8} mb={3.5}>
                {t("public.whyUs.subtitle")}
              </Typography>
              <Stack spacing={2.2}>
                {whyPoints.map((point) => (
                  <Box key={point.title} sx={{ display: "flex", alignItems: "flex-start", gap: 1.8 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        flexShrink: 0,
                        borderRadius: "13px",
                        bgcolor: "rgba(79,122,103,0.1)",
                        color: "#557C68",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        "& svg": { fontSize: 21 },
                      }}
                    >
                      {point.icon}
                    </Box>
                    <Box>
                      <Typography fontWeight={700} fontSize={14.5} color="#24352E" mb={0.3}>
                        {point.title}
                      </Typography>
                      <Typography color="text.secondary" fontSize={13} lineHeight={1.65}>
                        {point.desc}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ============ SERVICES ============ */}
      <Box sx={{ py: 9, bgcolor: "#F7F8F5" }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Chip
              label={t("public.services.chip")}
              sx={{ bgcolor: "rgba(79,122,103,0.1)", color: "#557C68", fontWeight: 700, mb: 2 }}
            />
            <Typography variant="h3" fontWeight={800} sx={{ color: "#24352E" }}>
              {t("public.services.title")}
            </Typography>
            <Typography color="text.secondary" fontSize={15.5} mt={1}>
              {t("public.services.subtitle")}
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {services.map((service) => (
              <Grid item xs={12} sm={6} md={3} key={service.title}>
                <Card
                  sx={{
                    height: "100%",
                    p: 2,
                    borderRadius: "10px",
                    border: "1px solid #E4EAE5",
                    textAlign: "center",
                    transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
                    "&:hover": {
                      transform: "translateY(-6px)",
                      boxShadow: "0 20px 45px rgba(79,122,103,0.14)",
                      borderColor: "rgba(79,122,103,0.35)",
                    },
                  }}
                >
                  <CardContent sx={{ p: 1 }}>
                    <Box
                      sx={{
                        width: 58,
                        height: 58,
                        borderRadius: "17px",
                        background: `${service.bg}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        mx: "auto",
                        mb: 2,
                        transition: "transform 0.3s",
                      }}
                    >
                      <Box sx={{ color: service.color, display: "flex" }}>{service.icon}</Box>
                    </Box>
                    <Typography fontWeight={700} fontSize={15.5} mb={1}>
                      {service.title}
                    </Typography>
                    <Typography color="text.secondary" fontSize={12.5} lineHeight={1.6}>
                      {service.desc}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ============ HOW IT WORKS ============ */}
      <Box sx={{ py: 9, bgcolor: "#fff" }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Chip
              label={t("public.how.chip")}
              sx={{ bgcolor: "rgba(245,158,11,0.12)", color: "#C4852A", fontWeight: 700, mb: 2 }}
            />
            <Typography variant="h3" fontWeight={800} sx={{ color: "#24352E" }}>
              {t("public.how.title")}
            </Typography>
          </Box>
          <Grid container spacing={4}>
            {steps.map((step, i) => (
              <Grid item xs={12} md={4} key={step.title}>
                <Box sx={{ position: "relative", textAlign: "center", px: 2 }}>
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: "10px",
                      background: "linear-gradient(135deg,#557C68,#739886)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mx: "auto",
                      mb: 2.5,
                      boxShadow: "0 12px 28px rgba(79,122,103,0.35)",
                      position: "relative",
                    }}
                  >
                    <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 24 }}>{i + 1}</Typography>
                    <Box
                      sx={{
                        position: "absolute",
                        top: -6,
                        right: -6,
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "#E7B86A",
                        color: "#7C2D12",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        fontSize: 11.5,
                        border: "2px solid #fff",
                      }}
                    >
                      {i + 1}
                    </Box>
                  </Box>
                  <Typography fontWeight={700} fontSize={17} mb={1}>
                    {step.title}
                  </Typography>
                  <Typography color="text.secondary" fontSize={13.5} lineHeight={1.7}>
                    {step.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ============ TESTIMONIALS ============ */}
      <Box sx={{ py: 9, bgcolor: "#F7F8F5" }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Chip
              label={t("public.testimonials.chip")}
              sx={{ bgcolor: "rgba(79,122,103,0.1)", color: "#557C68", fontWeight: 700, mb: 2 }}
            />
            <Typography variant="h3" fontWeight={800} sx={{ color: "#24352E" }}>
              {t("public.testimonials.title")}
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {testimonials.map((item) => (
              <Grid item xs={12} md={4} key={item.name}>
                <Card
                  sx={{
                    height: "100%",
                    borderRadius: "10px",
                    border: "1px solid #E4EAE5",
                    p: 1,
                    position: "relative",
                    transition: "all 0.3s ease",
                    "&:hover": { transform: "translateY(-5px)", boxShadow: "0 18px 40px rgba(79,122,103,0.12)" },
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1.5 }}>
                      {[...Array(item.rating)].map((_, i) => (
                        <Star key={i} sx={{ color: "#E7B86A", fontSize: 18 }} />
                      ))}
                    </Box>
                    <Typography color="text.secondary" fontSize={14} lineHeight={1.8} mb={2.5} fontStyle="italic">
                      "{item.content}"
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Avatar
                        src={item.photo}
                        sx={{ background: "linear-gradient(135deg,#557C68,#739886)", fontSize: 14, fontWeight: 700 }}
                      >
                        {item.name[0]}
                      </Avatar>
                      <Box>
                        <Typography fontWeight={600} fontSize={14}>
                          {item.name}
                        </Typography>
                        <Typography color="text.secondary" fontSize={12}>
                          {item.role}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ============ CTA ============ */}
      <Box
        sx={{
          py: 9,
          background: "linear-gradient(135deg,#1F332C 0%,#243D35 60%,#1F332C 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: "-60px",
            left: "30%",
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(79,122,103,0.2) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <Container maxWidth="md" sx={{ textAlign: "center", position: "relative", zIndex: 1 }}>
          <Chip
            label={t("public.freeTrial.chip")}
            sx={{ bgcolor: "rgba(245,158,11,0.15)", color: "#E7B86A", fontWeight: 700, mb: 2.5 }}
          />
          <Typography variant="h3" fontWeight={800} color="#fff" mb={2}>
            {t("public.freeTrial.title")}
          </Typography>
          <Typography color="#7B8A84" fontSize={16} mb={4} lineHeight={1.7}>
            {t("public.freeTrial.subtitle")}
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="center">
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate("/register")}
              sx={{
                background: "linear-gradient(135deg,#557C68,#739886)",
                py: 1.8,
                px: 5,
                fontSize: 16,
                fontWeight: 700,
                borderRadius: "10px",
                boxShadow: "0 12px 32px rgba(79,122,103,0.5)",
                "&:hover": { transform: "translateY(-2px)", background: "linear-gradient(135deg,#3F6250,#378568)" },
              }}
            >
              {t("public.freeTrial.button")}
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<Phone />}
              onClick={() => navigate("/contact")}
              sx={{
                borderColor: "rgba(255,255,255,0.3)",
                color: "#3a614d",
                py: 1.8,
                px: 5,
                fontSize: 16,
                borderRadius: "10px",
                "&:hover": { borderColor: "#A9C7B8", color: "#A9C7B8", bgcolor: "rgba(94,234,212,0.06)" },
              }}
            >
              {t("public.hero.contact")}
            </Button>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
