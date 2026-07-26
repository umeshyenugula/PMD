import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { preferencesSchema, type PreferencesFormValues } from "@/features/preferences/schemas/preferences.schema";
import { usePreferencesStore } from "@/features/preferences/store/preferences.store";

export function usePreferencesForm() {
  const { compactSidebar, reduceMotion, setPreferences } = usePreferencesStore();

  const form = useForm<PreferencesFormValues>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: { compactSidebar, reduceMotion },
  });

  const onSubmit = form.handleSubmit((values) => {
    setPreferences(values);
    toast.success("Preferences saved");
  });

  return { form, onSubmit };
}
