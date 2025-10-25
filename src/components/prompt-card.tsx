"use client";

import { useState, useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { refinePromptAction } from "@/app/actions";
import type { Prompt } from "@/app/page";
import { useToast } from "@/hooks/use-toast";
import { useApiKey } from "@/context/api-key-context";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Copy, ClipboardCheck, Sparkles, Loader2 } from "lucide-react";

const refineFormSchema = z.object({
  feedback: z.string().min(10, "Please provide at least 10 characters of feedback.").max(500, "Feedback must be 500 characters or less."),
});

type PromptCardProps = {
  prompt: Prompt;
  onUpdate: (id: string, newText: string) => void;
};

export function PromptCard({ prompt, onUpdate }: PromptCardProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isRefineOpen, setIsRefineOpen] = useState(false);
  const [isRefining, startRefining] = useTransition();
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();
  const { apiKey } = useApiKey();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const form = useForm<z.infer<typeof refineFormSchema>>({
    resolver: zodResolver(refineFormSchema),
    defaultValues: { feedback: "" },
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt.text);
    setIsCopied(true);
    toast({
      description: "Prompt copied to clipboard!",
    });
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleRefineSubmit = (values: z.infer<typeof refineFormSchema>) => {
    if (!apiKey) {
      toast({
        variant: "destructive",
        title: "API Key Required",
        description: "Please enter your Gemini API key to refine prompts.",
      });
      return;
    }
    startRefining(async () => {
      try {
        const result = await refinePromptAction({ prompt: prompt.text, feedback: values.feedback, apiKey });
        if (result.error) {
          throw new Error(result.error);
        }
        if (result.refinedPrompt) {
          onUpdate(prompt.id, result.refinedPrompt);
          toast({
            description: "Prompt refined successfully!",
          });
          setIsRefineOpen(false);
          form.reset();
        }
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error Refining Prompt",
          description: error instanceof Error ? error.message : "An unknown error occurred.",
        });
      }
    });
  };

  if (!isMounted) {
    return null;
  }
  
  return (
    <Card className="flex flex-col justify-between transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
      <CardContent className="p-6 pb-2">
        <p className="text-card-foreground/90">{prompt.text}</p>
      </CardContent>
      <CardFooter className="p-4 pt-4 flex justify-end gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy prompt">
                {isCopied ? (
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Copy to clipboard</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <Dialog open={isRefineOpen} onOpenChange={setIsRefineOpen}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Refine prompt">
                  <Sparkles className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Refine prompt</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Refine Prompt</DialogTitle>
              <DialogDescription>
                Provide feedback to refine the AI-generated prompt.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground border-l-2 border-primary pl-3 py-2 bg-muted/30 rounded-r-md">
                {prompt.text}
              </p>
            </div>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleRefineSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="feedback"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Feedback</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 'Make it more futuristic', 'Add a touch of fantasy', 'Focus on a specific character'"
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">Cancel</Button>
                  </DialogClose>
                  <Button type="submit" disabled={isRefining} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    {isRefining && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Refine Prompt
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}
