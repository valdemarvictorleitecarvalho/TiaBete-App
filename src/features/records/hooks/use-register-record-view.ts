import { useEffect } from "react";
import { useAuth } from "@shared/hooks/use-auth";
import { registerRecordView } from "../services/register-record-view";

/** Registers a visit to the records screen once the user is known. */
export function useRegisterRecordView() {
  const { user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (userId) void registerRecordView(userId);
  }, [userId]);
}
