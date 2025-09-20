'use client';

import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Mic, MicOff } from 'lucide-react';
import { transcribeAudio } from '@/ai/flows/stt';
import { useToast } from '@/hooks/use-toast';

interface VoiceInputProps {
  placeholder: string;
  value?: string;
  onChange: (value: string) => void;
  onComplete?: () => void;
  autoListen?: boolean;
  listenTime?: number;
}

export function VoiceInput({ 
  placeholder, 
  value, 
  onChange, 
  onComplete, 
  autoListen = false, 
  listenTime = 10000 
}: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const { toast } = useToast();
  const timeoutRef = useRef<NodeJS.Timeout>();

  const startListening = async () => {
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
              onChange(transcript.trim());
              onComplete?.();
            }
          } catch (error) {
            toast({
              variant: "destructive",
              title: "Voice Recognition Error",
              description: "Could not process voice input.",
            });
          }
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      setMediaRecorder(recorder);
      recorder.start();
      setIsListening(true);

      timeoutRef.current = setTimeout(() => {
        stopListening();
      }, listenTime);

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Microphone Error",
        description: "Could not access microphone.",
      });
    }
  };

  const stopListening = () => {
    if (mediaRecorder && isListening) {
      mediaRecorder.stop();
      setIsListening(false);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }
  };

  useEffect(() => {
    if (autoListen && !value) {
      const timer = setTimeout(() => {
        startListening();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [autoListen, value]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="flex gap-2 items-center">
      <Input
        placeholder={placeholder}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1"
      />
      <div className="flex items-center">
        {isListening && (
          <div className="flex items-center gap-2 text-red-500 text-sm">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            Listening...
          </div>
        )}
        <Mic className={`h-4 w-4 ml-2 ${isListening ? 'text-red-500' : 'text-gray-400'}`} />
      </div>
    </div>
  );
}