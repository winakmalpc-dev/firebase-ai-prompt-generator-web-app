"use client";

import { useState } from "react";
import { generatePromptsAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/logo";
import { PromptForm } from "@/components/prompt-form";
import { PromptCard } from "@/components/prompt-card";
import { BrainCircuit } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiKey } from "@/context/api-key-context";
import { ApiKeyDialog } from "@/components/api-key-dialog";

export interface Prompt {
  id: string;
  text: string;
}

export default function Home() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { apiKey } = useApiKey();

  const handleGeneratePrompts = async (theme: string) => {
    if (!apiKey) {
      toast({
        variant: "destructive",
        title: "API Key Required",
        description: "Please enter your Gemini API key to generate prompts.",
      });
      return;
    }
    setIsLoading(true);
    setPrompts([]);
    try {
      const result = await generatePromptsAction({ theme, apiKey });
      if (result.error) {
        throw new Error(result.error);
      }
      setPrompts(
        result.prompts?.map((p, i) => ({ id: `${Date.now()}-${i}`, text: p })) || []
      );
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error Generating Prompts",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePrompt = (id: string, newText: string) => {
    setPrompts((currentPrompts) =>
      currentPrompts.map((p) => (p.id === id ? { ...p, text: newText } : p))
    );
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-border/40 bg-background/95 px-4 md:px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-2 font-semibold">
          <Logo />
          <h1 className="text-xl tracking-tight">PromptForge</h1>
        </div>
        <ApiKeyDialog />
      </header>
      <main className="flex flex-1 flex-col items-center gap-8 p-4 md:p-8">
        <div className="w-full max-w-2xl text-center space-y-2">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tighter bg-gradient-to-br from-primary from-20% via-accent to-purple-600 text-transparent bg-clip-text">Unleash Your Creativity</h2>
            <p className="text-muted-foreground md:text-lg">
                Enter a theme or keyword to generate unique AI prompts for your next project.
            </p>
        </div>
        
        <PromptForm onSubmit={handleGeneratePrompts} isLoading={isLoading} />
        
        <div className="w-full max-w-4xl">
          {isLoading && (
            <div className="grid gap-4 md:grid-cols-2 animate-pulse">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex flex-col space-y-3 rounded-lg border p-4 bg-card">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Skeleton className="h-9 w-9" />
                    <Skeleton className="h-9 w-9" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && prompts.length > 0 && (
             <div className="grid gap-4 md:grid-cols-2">
                {prompts.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} onUpdate={handleUpdatePrompt} />
                ))}
            </div>
          )}

          {!isLoading && prompts.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-border rounded-lg mt-8">
                <BrainCircuit className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold">Your AI Prompts Await</h3>
                <p className="text-muted-foreground mt-2">Start by entering a theme above and let the magic happen!</p>
            </div>
          )}
        </div>
      </main>
      <footer className="py-6 px-4 md:px-6 border-t border-border/40 text-center text-muted-foreground text-sm">
        <p>Built with AI by Firebase Studio.</p>
      </footer>
    </div>
  );
}
