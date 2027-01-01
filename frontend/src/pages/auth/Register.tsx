import { Navigate } from "react-router-dom";
import AuthLayout from "../../features/auth/components/AuthLayout";
import RegisterForm from "../../features/auth/components/RegisterForm";
import { useAuth } from "../../features/auth/store";
import { toast } from "../../lib/toast";

export default function Register() {
  const user = useAuth((s) => s.user);

  const handleRegisterSuccess = () => {
    // Registration is handled inside RegisterForm; it redirects to /login on success.
    toast.success("Account created", "Log in to start your first streak.");
  };

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start turning your habits and goals into steady, visible progress."
    >
      <RegisterForm onSuccess={handleRegisterSuccess} />
    </AuthLayout>
  );
}
