'use client';

import { useState, useEffect, useRef } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Mic, MicOff } from 'lucide-react';
import { transcribeAudio } from '@/ai/flows/stt';
import { useToast } from '@/hooks/use-toast';

interface VoiceSelectProps {
  options: string[];
  placeholder: string;
  value?: string;
  onValueChange: (value: string) => void;
  onComplete?: () => void;
  autoListen?: boolean;
  listenTime?: number;
}

export function VoiceSelect({ options, placeholder, value, onValueChange, onComplete, autoListen = false, listenTime = 10000 }: VoiceSelectProps) {
  const [isListening, setIsListening] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const { toast } = useToast();
  const timeoutRef = useRef<NodeJS.Timeout>();

  const findBestMatch = (transcript: string): string | null => {
    const lowerTranscript = transcript.toLowerCase();
    
    // Direct match
    const exactMatch = options.find(option => 
      option.toLowerCase() === lowerTranscript
    );
    if (exactMatch) return exactMatch;

    // Partial match
    const partialMatch = options.find(option => 
      option.toLowerCase().includes(lowerTranscript) || 
      lowerTranscript.includes(option.toLowerCase())
    );
    if (partialMatch) return partialMatch;

    // Fuzzy match for common variations
    const fuzzyMatch = options.find(option => {
      const optionWords = option.toLowerCase().split(' ');
      const transcriptWords = lowerTranscript.split(' ');
      return optionWords.some(word => transcriptWords.some(tWord => 
        word.includes(tWord) || tWord.includes(word)
      ));
    });
    
    return fuzzyMatch || null;
  };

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
              const match = findBestMatch(transcript);
              if (match) {
                onValueChange(match);
                onComplete?.();
                toast({
                  title: "Voice Input Recognized",
                  description: `Selected: ${match}`,
                });
              } else {
                toast({
                  variant: "destructive",
                  title: "No Match Found",
                  description: `Could not match "${transcript}" to available options.`,
                });
              }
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

      // Auto-stop after specified time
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
    <div className="flex gap-2">
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="flex-1">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem key={option} value={option}>{option}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center gap-2">
        {isListening && (
          <div className="flex items-center gap-2 text-red-500 text-sm">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            Listening...
          </div>
        )}
        <Mic className={`h-4 w-4 ${isListening ? 'text-red-500' : 'text-gray-400'}`} />
      </div>
    </div>
  );
}