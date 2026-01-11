import { useRef, useState } from "react";
import { useAuth } from "./use-auth";

export function useProfileAvatar() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { updateUserAvatar, user } = useAuth();

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    user?.user_metadata?.avatar_url ?? null
  );

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    await updateUserAvatar(file);
  }

  return {
    avatarUrl: previewUrl,
    fileInputRef,
    openFilePicker,
    handleFileChange,
  };
}
