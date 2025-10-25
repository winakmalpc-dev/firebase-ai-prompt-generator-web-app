"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Wand2, Loader2 } from "lucide-react";

const formSchema = z.object({
  theme: z.string().min(2, "Theme must be at least 2 characters."),
});

type PromptFormProps = {
  onSubmit: (theme: string) => void;
  isLoading: boolean;
};

export function PromptForm({ onSubmit, isLoading }: PromptFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { theme: "" },
  });

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onSubmit(values.theme);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="w-full max-w-2xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <FormField
            control={form.control}
            name="theme"
            render={({ field }) => (
              <FormItem className="flex-grow">
                <FormControl>
                  <Input 
                    placeholder="e.g., 'cyberpunk city at night', 'enchanted forest', 'space opera'" 
                    {...field} 
                    className="h-12 text-base"
                  />
                </FormControl>
                <FormMessage className="pl-2" />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading} className="h-12 w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground text-base font-semibold px-6">
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-5 w-5" />
            )}
            <span>Generate</span>
          </Button>
        </div>
      </form>
    </Form>
  );
}
