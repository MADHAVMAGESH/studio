"use client";

import Image from 'next/image';
import type { Movie } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bookmark, Clock, Eye, Calendar, Tv } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MovieCardProps {
  movie: Movie;
  isWatchlisted: boolean;
  onWatchlistToggle: (movieId: string) => void;
  onViewDetails: (movie: Movie) => void;
}

export function MovieCard({ movie, isWatchlisted, onWatchlistToggle, onViewDetails }: MovieCardProps) {
  const isWebSeries = movie.duration.includes('Seasons');
  
  return (
    <Card className="overflow-hidden group transition-all duration-300 hover:shadow-primary/20 hover:shadow-lg hover:-translate-y-1">
      <CardContent className="p-0">
        <div className="relative">
          <Image
            src={movie.image}
            alt={movie.title}
            width={400}
            height={600}
            className="w-full h-auto object-cover aspect-[2/3] transition-transform duration-300 group-hover:scale-105"
            data-ai-hint={`${movie.genre.toLowerCase()} ${isWebSeries ? 'series' : 'movie'} poster`}
          />
          <div className="absolute top-2 right-2 flex flex-col gap-2">
            <Button
              size="icon"
              variant={isWatchlisted ? 'default' : 'secondary'}
              className="rounded-full h-10 w-10 bg-black/50 hover:bg-primary backdrop-blur-sm"
              onClick={(e) => {
                e.stopPropagation();
                onWatchlistToggle(movie.id);
              }}
              aria-label={isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
            >
              <Bookmark className={isWatchlisted ? 'fill-primary-foreground' : ''} />
            </Button>
          </div>
           <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <h3 className="text-lg font-bold font-headline text-primary-foreground truncate">{movie.title}</h3>
              <div className="flex justify-between items-center text-xs text-muted-foreground mt-1">
                 <Badge variant="secondary" className="bg-background/70 text-foreground backdrop-blur-sm">{movie.genre}</Badge>
                 <div className="flex items-center gap-2 text-primary-foreground">
                    <div className="flex items-center gap-1">
                        <Calendar size={12}/>
                        <span>{movie.releaseYear}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        {isWebSeries ? <Tv size={12} /> : <Clock size={12} />}
                        <span>{movie.duration}</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
        <div className="p-4 bg-card-foreground/5">
           <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">{movie.description}</p>
           <Button variant="outline" className="w-full" onClick={() => onViewDetails(movie)} disabled={isWebSeries}>
              <Eye className="mr-2 h-4 w-4" /> View Details
           </Button>
        </div>
      </CardContent>
    </Card>
  );
}
