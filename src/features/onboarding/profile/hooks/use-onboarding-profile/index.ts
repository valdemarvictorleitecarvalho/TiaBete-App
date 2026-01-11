import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@shared/hooks/use-auth";
import type { ProfileFormData } from "./@types";

export function useOnBoardingProfile() {
  const navigate = useNavigate();
  const { signUpWithEmail, loading } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: "",
    birthDate: "",
    email: "",
    password: "",
  });

  async function handleContinue() {
    const { name, birthDate, email, password } = formData;

    if (!name || !birthDate || !email || !password) {
      setError("Preencha todos os campos");
      return;
    }

    const success = await signUpWithEmail(
      email,
      password,
      name,
      birthDate
    );

    if (!success) {
      setError("Erro ao criar conta");
      return;
    }

    navigate("/onboarding/sensor");
  }

  return {
    formData,
    setFormData,
    handleContinue,
    error,
    loading,
  };
}
