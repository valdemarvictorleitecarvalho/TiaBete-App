import { useState, useEffect, useRef } from "react";
import { useAuth } from "@shared/hooks/use-auth";
import { useNavigate } from "react-router-dom";
import type { ProfileFormData } from "@features/onboarding/profile/hooks/use-onboarding-profile/@types";

/**
 * Edits name, birth date and avatar. The avatar is uploaded first, so it stays saved even if the
 * metadata update then fails. `email` and `password` of the form are not saved.
 */
export const useConfigProfile = () => {
  const navigate = useNavigate();
  const { user, updateUserMetadata, updateUserAvatar } = useAuth();

  const [formData, setFormData] = useState<ProfileFormData>({
    name: "",
    birthDate: "",
    email: "",
    password: "",
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The user object is replaced by every update, including the avatar one in the middle of a save.
  const filledFor = useRef<string | null>(null);

  useEffect(() => {
    if (!user || filledFor.current === user.id) return;
    filledFor.current = user.id;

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

      if (avatarFile) {
        const uploadSuccess = await updateUserAvatar(avatarFile);
        if (!uploadSuccess) {
          throw new Error("Erro ao salvar a foto de perfil.");
        }
      }

      const updateSuccess = await updateUserMetadata({
        name: formData.name,
        birthDate: formData.birthDate,
      });

      if (!updateSuccess) {
         throw new Error("Erro ao salvar os dados do perfil.");
      }

      void navigate(-1); 
    } catch (error: unknown) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "Não foi possível salvar o perfil";
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  return {
    formData,
    setFormData,
    avatarFile,     
    setAvatarFile,  
    save,
    loading,
    saving,
    error,
  };
};