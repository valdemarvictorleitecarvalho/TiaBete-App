import { useState, useEffect } from "react";
import { useAuth } from "@shared/hooks/use-auth";
import { useNavigate } from "react-router-dom";
import type { ProfileFormData } from "@features/onboarding/profile/hooks/use-onboarding-profile/@types";

export const useConfigProfile = () => {
  const navigate = useNavigate();
  const { user, updateUserMetadata } = useAuth();

  const [formData, setFormData] = useState<ProfileFormData>({
    name: "",
    birthDate: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    setFormData({
      name: user.user_metadata?.name ?? "",
      birthDate: user.user_metadata?.birthDate ?? "",
      email: user.email ?? "",
      password: "",
    });

    setLoading(false);
  }, [user]);

  const save = async () => {
    try {
      setSaving(true);
      setError(null);

      await updateUserMetadata({
        name: formData.name,
        birthDate: formData.birthDate,
      });

      navigate(-1);
    } catch {
      setError("Não foi possível salvar o perfil");
    } finally {
      setSaving(false);
    }
  };

  return {
    formData,
    setFormData,
    save,
    loading,
    saving,
    error,
  };
};
