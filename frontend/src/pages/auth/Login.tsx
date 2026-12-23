import { Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../../features/auth/components/AuthLayout";
import LoginForm, {
  type AuthUserPayload,
} from "../../features/auth/components/LoginForm";
import { useAuth } from "../../features/auth/store";
import { useGamification } from "../../features/gamification/store";

export default function Login() {
  const navigate = useNavigate();
  const login = useAuth((s) => s.login);
  const user = useAuth((s) => s.user);

  const handleLoginSuccess = (userData: AuthUserPayload) => {
    const authResponse = {
      user: {
        id: userData.id ?? userData._id ?? "",
        name: userData.name,
        email: userData.email,
        xp: userData.xp,
        level: userData.level,
        coins: userData.coins ?? 0,
        currentStreak: userData.currentStreak ?? 0,
        longestStreak: userData.longestStreak ?? 0,
        streakFreezes: userData.streakFreezes ?? 0,
        xpBoosts: userData.xpBoosts ?? 0,
        lastActivityDate: userData.lastActivityDate,
        joinedAt: userData.joinedAt ?? null,
        profile: userData.profile ?? null,
        profileComplete: Boolean(
          userData.profileComplete ?? userData.profile?.createdAt,
        ),
        equipped: userData.equipped,
      },
      token: userData.token,
    };

    login(authResponse);

    if (userData.badges) {
      useGamification.getState().loadBadgeData();
    }

    navigate("/dashboard");
  };

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Pick up where you left off and keep building momentum."
    >
      <LoginForm onSuccess={handleLoginSuccess} />
    </AuthLayout>
  );
}
