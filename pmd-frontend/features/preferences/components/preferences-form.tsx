"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { usePreferencesForm } from "@/features/preferences/hooks/use-preferences-form";
import { LANGUAGE_OPTIONS, getTimezoneOptions } from "@/features/preferences/lib/locale-options";

export function PreferencesForm() {
  const { form, onSubmit } = usePreferencesForm();
  const timezones = useMemo(() => getTimezoneOptions(), []);

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Display</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            <FormField
              control={form.control}
              name="theme"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between gap-4 p-5">
                  <div className="space-y-0.5">
                    <FormLabel>Theme</FormLabel>
                    <FormDescription>Light, dark, or match your system setting.</FormDescription>
                  </div>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-36" aria-label="Theme">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="compactSidebar"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between gap-4 p-5">
                  <div className="space-y-0.5">
                    <FormLabel>Compact sidebar</FormLabel>
                    <FormDescription>Reduce spacing in the navigation sidebar.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Compact sidebar" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="reduceMotion"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between gap-4 p-5">
                  <div className="space-y-0.5">
                    <FormLabel>Reduce motion</FormLabel>
                    <FormDescription>Turn off entrance animations across the dashboard.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Reduce motion" />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Regional</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between gap-4 p-5">
                  <div className="space-y-0.5">
                    <FormLabel>Language</FormLabel>
                    <FormDescription>Used to format dates and numbers across the dashboard.</FormDescription>
                  </div>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-40" aria-label="Language">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LANGUAGE_OPTIONS.map((lang) => (
                          <SelectItem key={lang.value} value={lang.value}>
                            {lang.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between gap-4 p-5">
                  <div className="space-y-0.5">
                    <FormLabel>Timezone</FormLabel>
                    <FormDescription>Applied to timestamps like session activity and audit events.</FormDescription>
                  </div>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-56" aria-label="Timezone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {timezones.map((tz) => (
                          <SelectItem key={tz} value={tz}>
                            {tz}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            Save preferences
          </Button>
        </div>
      </form>
    </Form>
  );
}
