
'use client';

import { useState, useEffect, useRef } from 'react';
import { generateSpeech } from '@/ai/flows/tts';
import { Volume2, Loader2, PlayCircle, AlertTriangle } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { audioQueue } from '@/lib/audio-queue';

interface AudioPlayerProps {
  text?: string;
  language?: string;
  audioDataUri?: string;
  autoPlay?: boolean;
}

export function AudioPlayer({ text, language, audioDataUri, autoPlay = false }: AudioPlayerProps) {
  const [audioSrc, setAudioSrc] = useState<string | null>(audioDataUri || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

   useEffect(() => {
    // If an external audio source is provided, use it.
    if (audioDataUri) {
      setAudioSrc(audioDataUri);
      setError(false);
    }
  }, [audioDataUri]);

  useEffect(() => {
    // Create or update the Audio object when audioSrc changes.
    if (audioSrc) {
      audioRef.current = new Audio(audioSrc);
      // Auto-play immediately when audio is available
      setTimeout(() => playAudio(), 100);
    }
  }, [audioSrc]);

  useEffect(() => {
    // Auto-generate and play audio when text is provided
    if (text && language && !audioSrc && !loading) {
      handleGenerateAndPlayAudio();
    }
  }, [text, language]);


  const handleGenerateAndPlayAudio = async () => {
    if (!text || !language) return;

    setLoading(true);
    setError(false);
    try {
      const response = await generateSpeech({ text, language });
      setAudioSrc(response.audio); // This will trigger the useEffect to create a new Audio object and play
    } catch (err) {
      console.error('Failed to generate speech:', err);
      setError(true);
      toast({
        variant: 'destructive',
        title: 'Audio Generation Failed',
        description: 'The text-to-speech service is currently unavailable. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  const playAudio = () => {
    if (audioRef.current) {
      audioQueue.add(async () => {
        return new Promise<void>((resolve, reject) => {
          if (!audioRef.current) {
            reject(new Error('No audio available'));
            return;
          }
          
          audioRef.current.onended = () => resolve();
          audioRef.current.onerror = () => reject(new Error('Audio playback failed'));
          
          audioRef.current.play().catch(e => {
            console.error("Audio playback failed", e);
            toast({
              variant: 'destructive',
              title: 'Playback Error',
              description: 'Audio couldn\'t play automatically. Please interact with the page and try again.',
            });
            reject(e);
          });
        });
      });
    }
  };

  const handleClick = () => {
    if (loading) return;

    if (error) {
        handleGenerateAndPlayAudio();
        return;
    }
    
    if (audioSrc && audioRef.current) {
      playAudio();
    }
  };
  
  if (loading) {
    return (
      <Button variant="ghost" size="icon" className="ml-2 h-6 w-6" disabled>
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  if (error) {
     return (
      <Button variant="ghost" size="icon" onClick={handleClick} className="ml-2 h-6 w-6 text-destructive" aria-label="Retry audio generation">
        <AlertTriangle className="h-4 w-4" />
      </Button>
    );
  }

  const Icon = audioSrc ? Volume2 : PlayCircle;

  return (
    <Button variant="ghost" size="icon" onClick={handleClick} className="ml-2 h-6 w-6" aria-label="Play audio">
      <Icon className="h-4 w-4" />
    </Button>
  );
}
