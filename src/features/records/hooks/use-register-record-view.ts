import { useEffect } from "react";
import { useAuth } from "@shared/hooks/use-auth";
import { registerRecordView } from "../services/register-record-view";

export function useRegisterRecordView() {
  const { user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (userId) registerRecordView(userId);
  }, [userId]);
}
