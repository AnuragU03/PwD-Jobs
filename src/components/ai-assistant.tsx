'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Mic, Send, X, Loader2, MicOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet"
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { multiLingualAssistant } from '@/ai/flows/multi-lingual-assistant';
import { transcribeAudio } from '@/ai/flows/stt';
import { generateSpeech } from '@/ai/flows/tts';
import { useToast } from '@/hooks/use-toast';
import { AudioPlayer } from './audio-player';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
}

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your AI assistant. How can I help you navigate the form today?",
      sender: 'bot',
    },
  ]);
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
        // A bit of a hack to scroll to bottom of the div
        const viewport = scrollAreaRef.current.querySelector('div');
        if (viewport) {
          viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent, inputText?: string) => {
    e.preventDefault();
    const messageText = inputText || userInput;
    if (!messageText.trim() || loading) return;

    const newUserMessage: Message = {
      id: Date.now(),
      text: messageText,
      sender: 'user',
    };
    setMessages(prev => [...prev, newUserMessage]);
    setUserInput('');
    setLoading(true);

    try {
      const response = await multiLingualAssistant({
        language: 'English',
        step: 'Onboarding',
        userInput: messageText,
      });

      const newBotMessage: Message = {
        id: Date.now() + 1,
        text: response.response,
        sender: 'bot',
      };
      setMessages(prev => [...prev, newBotMessage]);
    } catch (error) {
        toast({
            variant: "destructive",
            title: "AI Assistant Error",
            description: "Sorry, I'm having trouble responding right now."
        });
    } finally {
        setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          try {
            const { transcript } = await transcribeAudio({ audioData: base64Audio });
            if (transcript.trim()) {
              setUserInput(transcript);
              handleSendMessage(new Event('submit') as any, transcript);
            }
          } catch (error) {
            toast({
              variant: "destructive",
              title: "Voice Recognition Error",
              description: "Could not transcribe audio. Please try again."
            });
          }
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      setMediaRecorder(recorder);
      recorder.start();
      setIsRecording(true);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Microphone Error",
        description: "Could not access microphone. Please check permissions."
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 20,
            delay: 1,
          }}
        >
          <Button
            size="icon"
            className="rounded-full h-16 w-16 shadow-lg shadow-primary/30"
            onClick={() => setIsOpen(true)}
            aria-label="Open AI Assistant"
          >
            <Bot className="h-8 w-8" />
          </Button>
        </motion.div>
      </div>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="font-headline flex items-center gap-2">
              <Bot className="text-primary"/> AI Assistant
            </SheetTitle>
          </SheetHeader>
          <ScrollArea className="flex-1" ref={scrollAreaRef}>
             <div className="p-4 space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex items-end gap-2 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                  {message.sender === 'bot' && (
                    <Avatar className="h-8 w-8 bg-accent">
                      <AvatarFallback className="bg-accent text-accent-foreground"><Bot className="h-5 w-5"/></AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`rounded-lg px-4 py-2 max-w-[80%] break-words ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                    <p className="text-sm">{message.text}</p>
                    {message.sender === 'bot' && (
                      <AudioPlayer text={message.text} language="en" />
                    )}
                  </div>
                   {message.sender === 'user' && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {loading && (
                 <div className="flex items-end gap-2">
                    <Avatar className="h-8 w-8 bg-accent">
                      <AvatarFallback className="bg-accent text-accent-foreground"><Bot className="h-5 w-5"/></AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg px-4 py-2 bg-secondary text-secondary-foreground">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <SheetFooter className="p-4 border-t bg-background">
            <form onSubmit={handleSendMessage} className="w-full flex items-center gap-2">
              <Input
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1"
                disabled={loading}
              />
              <Button 
                type="button" 
                size="icon" 
                variant={isRecording ? "destructive" : "ghost"} 
                className={isRecording ? "" : "text-muted-foreground"} 
                aria-label={isRecording ? "Stop recording" : "Start voice input"} 
                onClick={isRecording ? stopRecording : startRecording}
                disabled={loading}
              >
                {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>
              <Button type="submit" size="icon" disabled={loading || !userInput.trim()}>
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
