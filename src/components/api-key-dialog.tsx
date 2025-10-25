"use client";

import { useState, useEffect } from "react";
import { useApiKey } from "@/context/api-key-context";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, Check, CircleOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ApiKeyDialog() {
  const { apiKey, setApiKey, isApiKeyStored } = useApiKey();
  const [keyInput, setKeyInput] = useState(apiKey || "");
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  const handleSave = () => {
    setApiKey(keyInput);
    setIsOpen(false);
    toast({
      description: "API Key saved successfully!",
    });
  };

  const handleClear = () => {
    setApiKey("");
    setKeyInput("");
    setIsOpen(false);
    toast({
        variant: "destructive",
        description: "API Key cleared.",
      });
  }

  if (!isClient) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {isApiKeyStored ? (
            <Check className="text-green-500" />
          ) : (
            <KeyRound />
          )}
          <span className="ml-2 hidden sm:inline">API Key</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Set Your Gemini API Key</DialogTitle>
          <DialogDescription>
            You can get your own API key from Google AI Studio. The key will be stored securely in your browser's local storage.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="api-key" className="text-right">
              API Key
            </Label>
            <Input
              id="api-key"
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              className="col-span-3"
              placeholder="Paste your API key here"
            />
          </div>
        </div>
        <DialogFooter>
            {isApiKeyStored && (
                 <Button type="button" variant="destructive" onClick={handleClear} className="mr-auto">
                    <CircleOff className="mr-2" />
                    Clear Key
                </Button>
            )}
            <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
            </DialogClose>
          <Button type="button" onClick={handleSave} disabled={!keyInput}>
            Save Key
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
