"use client";

import Image from 'next/image';
import type { Movie } from '@/lib/types';
import { TableRow, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Bookmark, Clock, Eye, Calendar, Tv } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { GenreIcon } from './genre-icon';

interface MovieTableRowProps {
  movie: Movie;
  isWatchlisted: boolean;
  onWatchlistToggle: (movieId: string) => void;
  onViewDetails: (movie: Movie) => void;
}

export function MovieTableRow({ movie, isWatchlisted, onWatchlistToggle, onViewDetails }: MovieTableRowProps) {
  const isWebSeries = movie.duration.includes('Seasons');

  return (
    <TableRow className="hover:bg-card-foreground/5 transition-colors duration-200">
      <TableCell>
        <Image
          src={movie.image}
          alt={movie.title}
          width={50}
          height={75}
          className="rounded-md object-cover"
          data-ai-hint={`${movie.genre.toLowerCase()} ${isWebSeries ? 'series' : 'movie'} poster`}
        />
      </TableCell>
      <TableCell className="font-medium font-headline">{movie.title}</TableCell>
      <TableCell>
        <Badge variant="outline" className="flex items-center w-fit gap-2">
            <GenreIcon genre={movie.genre} />
            {movie.genre}
        </Badge>
      </TableCell>
       <TableCell className="text-muted-foreground">
        <div className="flex items-center gap-1">
          <Calendar size={14} />
          {movie.releaseYear}
        </div>
      </TableCell>
      <TableCell className="text-muted-foreground">
        <div className="flex items-center gap-1">
          {isWebSeries ? <Tv size={14} /> : <Clock size={14} />}
          {movie.duration}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => onWatchlistToggle(movie.id)}
            aria-label={isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
          >
            <Bookmark className={isWatchlisted ? 'text-primary fill-primary' : 'text-muted-foreground'} />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onViewDetails(movie)}
            disabled={isWebSeries}
          >
             <Eye className="mr-2 h-4 w-4" />
            Details
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
