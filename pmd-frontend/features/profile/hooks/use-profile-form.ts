import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileFormValues } from "@/features/profile/schemas/profile.schema";
import { useUpdateProfile } from "@/features/auth/hooks/use-update-profile";
import { useAuthStore } from "@/features/auth/store/auth.store";

export function useProfileForm() {
  const user = useAuthStore((state) => state.user);
  const updateProfileMutation = useUpdateProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: user?.full_name ?? "", avatar_url: user?.avatar_url ?? "" },
  });

  // The auth store's user hydrates asynchronously (silent refresh on load),
  // so seed the form once real data arrives rather than only on first render.
  useEffect(() => {
    if (user) {
      form.reset({ full_name: user.full_name, avatar_url: user.avatar_url });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const onSubmit = form.handleSubmit((values) => {
    updateProfileMutation.mutate(values);
  });

  return { form, onSubmit, isSaving: updateProfileMutation.isPending };
}
