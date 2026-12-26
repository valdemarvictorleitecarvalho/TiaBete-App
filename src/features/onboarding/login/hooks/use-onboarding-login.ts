import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@shared/hooks/use-auth";
import type { LoginFormValues } from "@shared/components/login-general-form/@types";

export const useOnboardingLogin = () => {
  const navigate = useNavigate();
  const { signInWithEmail, loading } = useAuth();

  const [formData, setFormData] = useState<LoginFormValues>({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);

  const handleManualEntry = () => {
    void navigate("/onboarding/profile");
  };

  const handleConnect = async () => {
    if (!formData.email || !formData.password) {
      setError("Preencha email e senha");
      return false;
    }

    const success = await signInWithEmail(formData.email, formData.password);

    if (!success) {
      setError("Credenciais incorretas");
      return false;
    }

    void navigate("/home");
    return true;
  };

  return {
    formData,
    setFormData,
    error,
    loading,
    handleConnect,
    handleManualEntry,
  };
};
