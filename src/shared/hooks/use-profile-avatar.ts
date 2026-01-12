import { useRef, useState } from "react";
import { useAuth } from "./use-auth";

export function useProfileAvatar(onFileSelect?: (file: File) => void) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { updateUserAvatar, user } = useAuth();

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    user?.user_metadata?.avatar_url ?? null
  );

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    if (user) {
        await updateUserAvatar(file);
    } else {
        if (onFileSelect) {
            onFileSelect(file);
        }
    }
  }

  return {
    avatarUrl: previewUrl,
    fileInputRef,
    openFilePicker,
    handleFileChange,
  };
}