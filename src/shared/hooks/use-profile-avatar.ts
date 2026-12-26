/* eslint-disable react-hooks/set-state-in-effect */
import { useRef, useState, useEffect } from "react";
import { useAuth } from "./use-auth"; 

/**
 * Avatar picker with a local preview.
 *
 * @param onFileSelect - When given, the file is only handed to the caller, who uploads it later
 * (e.g. before the account exists). Otherwise it is uploaded as soon as it is picked.
 */
export function useProfileAvatar(onFileSelect?: (file: File) => void) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { updateUserAvatar, user } = useAuth();

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    user?.user_metadata?.avatar_url ?? null
  );

  
  useEffect(() => {
    if (user?.user_metadata?.avatar_url && !previewUrl?.startsWith("blob:")) {
      setPreviewUrl(user.user_metadata.avatar_url);
    }
  }, [user, previewUrl]);

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    if (onFileSelect) {
        onFileSelect(file);
    } else if (user) {
        await updateUserAvatar(file);
    }
  }

  return {
    avatarUrl: previewUrl,
    fileInputRef,
    openFilePicker,
    handleFileChange,
  };
}