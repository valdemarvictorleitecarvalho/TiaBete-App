import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@shared/hooks/use-auth";
import type { ProfileFormData } from "./@types";

/** First onboarding step: creates the account. All fields but the avatar are required. */
export function useOnBoardingProfile() {
  const navigate = useNavigate();

  const { signUpWithEmail, loading } = useAuth();

  const [error, setError] = useState<string | null>(null);
  
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);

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
      birthDate,
      avatarFile 
    );

    if (!success) {
      setError("Erro ao criar conta");
      return;
    }

    void navigate("/onboarding/sensor");
  }

  return {
    formData,
    setFormData,
    setAvatarFile,
    handleContinue,
    error,
    loading,
  };
}