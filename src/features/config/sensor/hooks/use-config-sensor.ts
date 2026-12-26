import { useState, useEffect } from "react";
import { saveSensor, getMySensor } from "@shared/services/onboarding/sensor/sensor.service";
import type { SensorFormValues } from "@shared/components/sensor-general-form/@types";
import { useNavigate } from "react-router-dom";

/** Edits the LibreLinkUp account. Only the e-mail is read back; the password must be typed again to save. */
export const useConfigSensor = () => {
  const navigate = useNavigate();

  const [value, setValue] = useState<SensorFormValues>({
    emailLibreLinkUp: "",
    passwordLibreLinkUp: "",
  });

  const [loading, setLoading] = useState(true); 
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getMySensor();
        if (data) {
          setValue({
            emailLibreLinkUp: data.email,
            // The saved password never comes back to the browser.
            passwordLibreLinkUp: "",
          });
        }
      } catch {
        setError("Não foi possível carregar os dados do sensor");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const save = async () => {
    if (!value.emailLibreLinkUp || !value.passwordLibreLinkUp) {
      setError("Credenciais inválidas");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await saveSensor({
        email: value.emailLibreLinkUp,
        password: value.passwordLibreLinkUp,
      });

      void navigate(-1);
    } catch {
      setError("Não foi possível salvar o sensor");
    } finally {
      setSaving(false);
    }
  };

  return {
    value,
    setValue,
    save,
    loading,
    saving,
    error,
  };
};
