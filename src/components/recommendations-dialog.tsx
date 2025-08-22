"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { recommendMovies, type RecommendMoviesOutput } from '@/ai/flows/recommend-movies';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles } from 'lucide-react';
import type { Movie, Genre } from '@/lib/types';

const genres: Genre[] = ['Action', 'Thriller', 'Comedy', 'Romance', 'Horror', 'Fantasy', 'Animation', 'Drama', 'Sci-Fi'];

const formSchema = z.object({
  viewingHistory: z.string().min(1, 'Please enter at least one movie you have watched.'),
  preferredGenres: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: 'You have to select at least one genre.',
  }),
});

interface RecommendationsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  watchlistMovies: Movie[];
}

export function RecommendationsDialog({ isOpen, onOpenChange, watchlistMovies }: RecommendationsDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendMoviesOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      viewingHistory: watchlistMovies.map((m) => m.title).join('\n'),
      preferredGenres: [],
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setRecommendations(null);
    try {
      const result = await recommendMovies({
        viewingHistory: values.viewingHistory.split('\n').filter(Boolean),
        preferredGenres: values.preferredGenres,
        count: 5,
      });
      setRecommendations(result);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get recommendations. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset({
         viewingHistory: watchlistMovies.map((m) => m.title).join('\n'),
         preferredGenres: [],
      });
      setRecommendations(null);
    }
    onOpenChange(open);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>AI Movie Recommendations</DialogTitle>
          <DialogDescription>
            Tell us what you like, and we'll suggest movies for you. Your watchlist is pre-filled.
          </DialogDescription>
        </DialogHeader>
        {!recommendations ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="viewingHistory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Movies you've watched</FormLabel>
                    <FormControl>
                      <Textarea placeholder="The Matrix\nInception\nThe Dark Knight" {...field} rows={5} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="preferredGenres"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel className="text-base">Preferred Genres</FormLabel>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                    {genres.map((genre) => (
                      <FormField
                        key={genre}
                        control={form.control}
                        name="preferredGenres"
                        render={({ field }) => {
                          return (
                            <FormItem key={genre} className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(genre)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), genre])
                                      : field.onChange(field.value?.filter((value) => value !== genre));
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">{genre}</FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                  Get Recommendations
                </Button>
              </DialogFooter>
            </form>
          </Form>
        ) : (
          <div>
            <h3 className="text-lg font-semibold mb-4">Here are your recommendations:</h3>
            <ul className="space-y-2 list-disc list-inside bg-secondary p-4 rounded-md">
              {recommendations.recommendations.map((movie, index) => (
                <li key={index}>{movie}</li>
              ))}
            </ul>
            <DialogFooter className="mt-4">
               <Button onClick={() => setRecommendations(null)}>Get New Recommendations</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
