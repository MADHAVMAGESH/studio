"use client";

import type { Genre } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Swords, Clapperboard, Heart, Ghost, Laugh, Film } from 'lucide-react';

export function GenreIcon({ genre, className }: { genre: Genre, className?: string }) {
  const commonClasses = cn("h-4 w-4", className);
  switch (genre) {
    case 'Action':
      return <Swords className={commonClasses} />;
    case 'Thriller':
      return <Clapperboard className={commonClasses} />;
    case 'Comedy':
      return <Laugh className={commonClasses} />;
    case 'Romance':
      return <Heart className={commonClasses} />;
    case 'Horror':
      return <Ghost className={commonClasses} />;
    case 'Tamil':
      return <Film className={commonClasses} />;
    default:
      return <Film className={commonClasses} />;
  }
}
