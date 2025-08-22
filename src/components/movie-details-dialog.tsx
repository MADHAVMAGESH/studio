"use client";

import * as React from 'react';
import type { Movie } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Image from 'next/image';
import { Users, User, Clock, Film, Sparkles, Loader2, Calendar } from 'lucide-react';
import { Separator } from './ui/separator';
import { Button } from './ui/button';
import { generateMoviePoster } from '@/ai/flows/generate-movie-poster';
import { useToast } from '@/hooks/use-toast';


interface MovieDetailsDialogProps {
  movie: Movie | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function MovieDetailsDialog({ movie, isOpen, onOpenChange }: MovieDetailsDialogProps) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [generatedPoster, setGeneratedPoster] = React.useState<string | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    // Reset generated poster when the dialog is closed or the movie changes
    if (!isOpen) {
      setTimeout(() => setGeneratedPoster(null), 300);
    }
  }, [isOpen]);

  if (!movie) return null;

  const handleGeneratePoster = async () => {
    setIsGenerating(true);
    try {
      const result = await generateMoviePoster({
        title: movie.title,
        genre: movie.genre,
      });
      setGeneratedPoster(result.posterDataUri);
    } catch (error) {
      console.error("Failed to generate poster", error);
      toast({
        variant: 'destructive',
        title: 'Poster Generation Failed',
        description: 'Could not generate a new poster. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const currentImage = generatedPoster || movie.image;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold font-headline">{movie.title}</DialogTitle>
          <DialogDescription className="flex items-center gap-4 pt-2">
            <span className="flex items-center gap-1"><Film size={16} /> {movie.genre}</span>
            <Separator orientation="vertical" className="h-4" />
            <span className="flex items-center gap-1"><Calendar size={16} /> {movie.releaseYear}</span>
            <Separator orientation="vertical" className="h-4" />
            <span className="flex items-center gap-1"><Clock size={16} /> {movie.duration}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4">
          <div className="md:col-span-1 space-y-4">
            <div className="relative">
              <Image
                src={currentImage}
                alt={movie.title}
                width={300}
                height={450}
                className="rounded-lg object-cover w-full shadow-lg"
                data-ai-hint={`${movie.genre.toLowerCase()} movie poster`}
              />
            </div>
            <Button onClick={handleGeneratePoster} disabled={isGenerating} className="w-full">
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate AI Poster
                </>
              )}
            </Button>
          </div>
          <div className="md:col-span-2 space-y-6">
            <div>
              <h3 className="text-xl font-semibold font-headline mb-4">Description</h3>
              <p className="text-muted-foreground">{movie.description}</p>
            </div>
            <Separator />
            <div>
              <h3 className="text-xl font-semibold font-headline mb-4 flex items-center gap-2"><Users /> Cast</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {movie.cast.map((member) => (
                  <div key={member.name} className="text-center">
                    <Avatar className="h-20 w-20 mx-auto mb-2 border-2 border-primary/50">
                      <AvatarImage src={member.avatar} alt={member.name} data-ai-hint="person face" />
                      <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <p className="font-semibold text-sm">{member.name}</p>
                    <p className="text-xs text-muted-foreground">{member.role}</p>
                  </div>
                ))}
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="text-xl font-semibold font-headline mb-4 flex items-center gap-2"><User /> Crew</h3>
              <ul className="space-y-2">
                {movie.crew.map((member) => (
                  <li key={member.name} className="flex justify-between items-center">
                    <span className="font-semibold">{member.name}</span>
                    <span className="text-sm text-muted-foreground">{member.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
