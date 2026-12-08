import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Divider,
  Chip,
  Stack,
  Avatar,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Favorite,
  ArrowBack,
  CheckCircle,
  MonitorHeart,
  LocalPharmacy,
  Assignment,
  Groups,
} from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { login, verifyTwoFactor } from "../../api/auth";
import { errorMessage } from "../../api/client";
import type { AuthResponse } from "../../types/eldercare";
import { setCredentials } from "../../store/slices/authSlice";
import { useAppDispatch } from "../../hooks/redux";
import { useI18n } from "../../i18n";

type Translate = (key: string) => string;

const makeSchema = (t: Translate) =>
  yup.object({
    username: yup.string().required(t("auth.usernameRequired")),
    password: yup.string().required(t("auth.passwordRequired")),
  });

function getFeatures(t: Translate) {
  return [
    { icon: <MonitorHeart />, text: t("auth.feature.health"), color: "#A9C7B8", bg: "rgba(79,122,103,0.18)" },
    { icon: <LocalPharmacy />, text: t("auth.feature.medication"), color: "#E7B86A", bg: "rgba(245,158,11,0.16)" },
    { icon: <Assignment />, text: t("auth.feature.carePlan"), color: "#6EE7B7", bg: "rgba(16,185,129,0.16)" },
    { icon: <Groups />, text: t("auth.feature.family"), color: "#7AA3CC", bg: "rgba(14,165,233,0.16)" },
  ];
}

/** Ảnh đại diện thật của khách hàng dùng trong khối "social proof" */
const communityAvatars = [
  { src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=70", fallback: "A" },
  { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=70", fallback: "B" },
  { src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&q=70", fallback: "C" },
];

const socialButtonSx = {
  borderColor: "#E4EAE5",
  color: "#24352E",
  fontWeight: 600,
  fontSize: 13.5,
  py: 1.3,
  borderRadius: "10px",
  textTransform: "none" as const,
  "&:hover": { borderColor: "#CBD5E1", bgcolor: "#F7F9F7" },
};

export default function LoginPage() {
  const { t } = useI18n();
  const features = getFeatures(t);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(makeSchema(t)) });

  const finishLogin = (auth: AuthResponse) => {
    if (!auth.accessToken || !auth.refreshToken) {
      setError(t("auth.noToken"));
      return;
    }
    dispatch(
      setCredentials({
        user: auth.user,
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
      }),
    );
    // Điều hướng theo vai trò: ADMIN → Dashboard, CAREGIVER → Ngày làm việc, FAMILY → Cổng gia đình
    const roles = auth.user.roles?.map((r) => r.name) ?? [];
    if (roles.includes("ADMIN") || roles.includes("SUPER_ADMIN")) navigate("/");
    else if (roles.includes("CAREGIVER") || roles.includes("DOCTOR") || roles.includes("STAFF")) navigate("/my-day");
    else navigate("/my-family");
  };

  const onSubmit = async (values: { username: string; password: string }) => {
    setError("");
    setIsLoading(true);
    try {
      const auth = await login(values);
      if (auth.requiresTwoFactor && auth.twoFactorChallengeToken) {
        // Không lưu token khi còn bước 2FA.
        setChallengeToken(auth.twoFactorChallengeToken);
        setOtp("");
        return;
      }
      finishLogin(auth);
    } catch (err) {
      setError(errorMessage(err) || t("auth.badCredentials"));
    } finally {
      setIsLoading(false);
    }
  };

  const onVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;
    setError("");
    setIsVerifying(true);
    try {
      const auth = await verifyTwoFactor({ challengeToken, otp: otp.trim() });
      setChallengeToken(null);
      finishLogin(auth);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        background: "linear-gradient(140deg,#1F332C 0%,#243D35 55%,#1F332C 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative */}
      <Box
        sx={{
          position: "absolute",
          top: "-8%",
          left: "12%",
          width: 380,
          height: 380,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(79,122,103,0.2) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "pulseGlow 9s ease-in-out infinite",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: "-10%",
          right: "6%",
          width: 320,
          height: 320,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Left brand panel */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flex: 1,
          flexDirection: "column",
          justifyContent: "center",
          px: { md: 6, lg: 8 },
          position: "relative",
          zIndex: 1,
          maxWidth: 600,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" mb={5}>
          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: "10px",
              background: "linear-gradient(135deg,#557C68,#739886)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 30px rgba(79,122,103,0.5)",
            }}
          >
            <Favorite sx={{ color: "#fff", fontSize: 23 }} />
          </Box>
          <Box>
            <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 21, lineHeight: 1.1 }}>ElderCare</Typography>
            <Typography
              sx={{
                color: "#A9C7B8",
                fontSize: 10.5,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              {t("common.tagline")}
            </Typography>
          </Box>
        </Stack>

        <Chip
          label={t("auth.welcomeBack")}
          sx={{
            bgcolor: "rgba(79,122,103,0.2)",
            color: "#A9C7B8",
            fontWeight: 600,
            alignSelf: "flex-start",
            mb: 2,
            border: "1px solid rgba(94,234,212,0.25)",
          }}
        />
        <Typography variant="h2" fontWeight={800} sx={{ color: "#fff", lineHeight: 1.2, mb: 2, fontSize: 36 }}>
          {t("auth.hero.line1")}
          <Box
            component="span"
            sx={{
              background: "linear-gradient(135deg,#A9C7B8,#6EE7B7)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {t("auth.hero.line2")}
          </Box>
        </Typography>
        <Typography sx={{ color: "#7B8A84", fontSize: 16, lineHeight: 1.8, maxWidth: 420, mb: 4 }}>
          {t("auth.loginDescription")}
        </Typography>

        <Stack spacing={2}>
          {features.map((f) => (
            <Stack key={f.text} direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: "8px",
                  background: `${f.bg}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: `${f.color}`,
                }}
              >
                {f.icon}
              </Box>
              <Typography sx={{ color: "#CBD5E1", fontSize: 14 }}>{f.text}</Typography>
              <CheckCircle sx={{ color: "#739886", fontSize: 17, ml: "auto" }} />
            </Stack>
          ))}
        </Stack>

        <Box
          sx={{
            mt: 5,
            p: 2,
            borderRadius: "10px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(10px)",
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex" }}>
            {communityAvatars.map((a, i) => (
              <Avatar
                key={a.src}
                src={a.src}
                sx={{
                  width: 30,
                  height: 30,
                  ml: i > 0 ? -1 : 0,
                  border: "2px solid #1F332C",
                  bgcolor: "#557C68",
                  fontSize: 12,
                }}
              >
                {a.fallback}
              </Avatar>
            ))}
          </Box>
          <Typography sx={{ color: "#E4EAE5", fontSize: 12.5, fontWeight: 600 }}>{t("auth.caredCount")}</Typography>
        </Box>
      </Box>

      {/* Right login form */}
      <Box
        sx={{
          flex: { xs: 1, md: "0 0 500px" },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 3,
          position: "relative",
          zIndex: 1,
        }}
      >
        <Card
          sx={{
            width: "100%",
            maxWidth: 440,
            p: { xs: 3, sm: 4 },
            borderRadius: "18px",
            boxShadow: "0 40px 90px rgba(0,0,0,0.5)",
            border: "1px solid rgba(255,255,255,0.12)",
            bgcolor: "rgba(255,255,255,0.97)",
            position: "relative",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -14,
              right: 28,
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: "linear-gradient(135deg,#D99736,#E7B86A)",
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 24px rgba(245,158,11,0.45)",
            }}
          >
            <Favorite sx={{ color: "#fff", fontSize: 26 }} />
          </Box>

          <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1, mb: 2 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: "8px",
                background: "linear-gradient(135deg,#557C68,#739886)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Favorite sx={{ color: "#fff", fontSize: 19 }} />
            </Box>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: 17,
                background: "linear-gradient(135deg,#557C68,#739886)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              ElderCare
            </Typography>
          </Box>

          {challengeToken ? (
            <>
              <Typography variant="h5" fontWeight={800} mb={0.5}>
                {t("auth.twoFactor")}
              </Typography>
              <Typography color="text.secondary" fontSize={13.5} mb={3}>
                {t("auth.twoFactorDesc")}
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: "10px" }}>
                  {error}
                </Alert>
              )}

              <form onSubmit={onVerifyOtp}>
                <TextField
                  fullWidth
                  label={t("auth.otpCode")}
                  margin="normal"
                  autoFocus
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputProps={{
                    inputMode: "numeric",
                    maxLength: 6,
                    style: { letterSpacing: 6, fontSize: 20, textAlign: "center" },
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
                <Button
                  fullWidth
                  variant="contained"
                  type="submit"
                  size="large"
                  disabled={isVerifying || otp.trim().length < 6}
                  sx={{
                    mt: 2.5,
                    py: 1.6,
                    fontWeight: 700,
                    fontSize: 15,
                    borderRadius: "13px",
                    background: "linear-gradient(135deg,#557C68,#739886)",
                    boxShadow: "0 8px 24px rgba(79,122,103,0.35)",
                  }}
                >
                  {isVerifying ? <CircularProgress size={22} color="inherit" /> : t("auth.verify")}
                </Button>
                <Button
                  fullWidth
                  onClick={() => {
                    setChallengeToken(null);
                    setOtp("");
                    setError("");
                  }}
                  sx={{ mt: 1.2, color: "#68776F", textTransform: "none" }}
                >
                  {t("common.backToLogin")}
                </Button>
              </form>
            </>
          ) : (
            <>
              <Typography variant="h5" fontWeight={800} mb={0.5}>
                {t("auth.loginTitle")}
              </Typography>
              <Typography color="text.secondary" fontSize={13.5} mb={3}>
                {t("auth.loginSubtitle")}
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: "10px" }}>
                  {error}
                </Alert>
              )}

              <form onSubmit={handleSubmit(onSubmit)}>
                <TextField
                  fullWidth
                  label={t("auth.username")}
                  margin="normal"
                  {...register("username")}
                  error={!!errors.username}
                  helperText={errors.username?.message}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
                <TextField
                  fullWidth
                  label={t("auth.password")}
                  margin="normal"
                  type={showPass ? "text" : "password"}
                  {...register("password")}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPass(!showPass)} size="small">
                          {showPass ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Box sx={{ textAlign: "right", mt: 0.5 }}>
                  <Link
                    to="/forgot-password"
                    style={{ color: "#557C68", fontWeight: 600, textDecoration: "none", fontSize: 13 }}
                  >
                    {t("auth.forgotPassword")}
                  </Link>
                </Box>
                <Button
                  fullWidth
                  variant="contained"
                  type="submit"
                  size="large"
                  disabled={isLoading}
                  sx={{
                    mt: 2.5,
                    py: 1.6,
                    fontWeight: 700,
                    fontSize: 15,
                    borderRadius: "13px",
                    background: "linear-gradient(135deg,#557C68,#739886)",
                    boxShadow: "0 8px 24px rgba(79,122,103,0.35)",
                    "&:hover": { transform: "translateY(-1px)", background: "linear-gradient(135deg,#3F6250,#378568)" },
                  }}
                >
                  {isLoading ? <CircularProgress size={22} color="inherit" /> : t("auth.loginTitle")}
                </Button>
              </form>
            </>
          )}

          {!challengeToken && (
            <>
              <Divider sx={{ my: 2.5 }}>
                <Typography fontSize={12} color="text.secondary">
                  {t("common.or")}
                </Typography>
              </Divider>

              {/* Đăng nhập nhanh — logo thật của Google / Facebook / Apple */}
              <Stack spacing={1.5} my={2.5}>
                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  startIcon={
                    <Box component="span" sx={{ width: 18, height: 18, display: "inline-flex", alignItems: "center" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a11.98 11.98 0 0 0 0 10.76l3.98-3.09z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.97 11.97 0 0 0 12 0 11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
                        />
                      </svg>
                    </Box>
                  }
                  sx={socialButtonSx}
                >
                  {t("auth.loginWithGoogle")}
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  startIcon={
                    <Box component="span" sx={{ width: 18, height: 18, display: "inline-flex", alignItems: "center" }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#1877F2"
                          d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z"
                        />
                      </svg>
                    </Box>
                  }
                  sx={socialButtonSx}
                >
                  {t("auth.loginWithFacebook")}
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  startIcon={
                    <Box component="span" sx={{ width: 18, height: 18, display: "inline-flex", alignItems: "center" }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#000"
                          d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701z"
                        />
                      </svg>
                    </Box>
                  }
                  sx={socialButtonSx}
                >
                  {t("auth.loginWithApple")}
                </Button>
              </Stack>

              <Box sx={{ textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  {t("auth.noAccount")}{" "}
                  <Link to="/register" style={{ color: "#557C68", fontWeight: 700, textDecoration: "none" }}>
                    {t("auth.registerNow")}
                  </Link>
                </Typography>
              </Box>
            </>
          )}

          <Box sx={{ textAlign: "center", mt: 2 }}>
            <Button
              startIcon={<ArrowBack fontSize="small" />}
              onClick={() => navigate("/home")}
              sx={{ color: "#7B8A84", fontSize: 13, textTransform: "none", "&:hover": { color: "#68776F" } }}
            >
              {t("auth.backHome")}
            </Button>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}
