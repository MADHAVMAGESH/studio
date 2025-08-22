"use client";

import { useState, useEffect, useMemo } from 'react';
import type { Movie, Genre, WebSeries } from '@/lib/types';
import { movies as allMovies, webSeries as allWebSeries } from '@/lib/data';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { MovieCard } from '@/components/movie-card';
import { MovieTableRow } from '@/components/movie-table-row';
import { MovieDetailsDialog } from '@/components/movie-details-dialog';
import { RecommendationsDialog } from '@/components/recommendations-dialog';
import { List, Rows, Film, Sparkles, Search, Calendar, Tv } from 'lucide-react';
import { GenreIcon } from '@/components/genre-icon';
import { Input } from '@/components/ui/input';

const genres: Genre[] = ['Action', 'Thriller', 'Comedy', 'Romance', 'Horror', 'Fantasy', 'Animation', 'Drama', 'Sci-Fi'];
const years = Array.from(new Set([...allMovies, ...allWebSeries].map(item => item.releaseYear))).sort((a, b) => b - a);

type ViewMode = 'list' | 'table';
type ContentType = 'movies' | 'series';

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [contentType, setContentType] = useState<ContentType>('movies');
  const [selectedGenre, setSelectedGenre] = useState<Genre | 'all'>('all');
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [watchlist, setWatchlist] = useState<Set<string>>(new Set());
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isRecommendationsOpen, setIsRecommendationsOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    setIsClient(true);
    const storedWatchlist = localStorage.getItem('reel-time-watchlist');
    if (storedWatchlist) {
      try {
        const parsed = JSON.parse(storedWatchlist);
        if (Array.isArray(parsed)) {
          setWatchlist(new Set(parsed));
        }
      } catch (e) {
        console.error("Failed to parse watchlist from localStorage", e);
        setWatchlist(new Set());
      }
    }
  }, []);

  useEffect(() => {
    if(isClient) {
      localStorage.setItem('reel-time-watchlist', JSON.stringify(Array.from(watchlist)));
    }
  }, [watchlist, isClient]);

  const handleWatchlistToggle = (itemId: string) => {
    setWatchlist(prev => {
      const newWatchlist = new Set(prev);
      if (newWatchlist.has(itemId)) {
        newWatchlist.delete(itemId);
      } else {
        newWatchlist.add(itemId);
      }
      return newWatchlist;
    });
  };

  const handleViewDetails = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsDetailsOpen(true);
  };
  
  const filteredContent = useMemo(() => {
    let items: (Movie | WebSeries)[] = contentType === 'movies' ? allMovies : allWebSeries;
    
    if (selectedGenre !== 'all') {
      items = items.filter(item => item.genre === selectedGenre);
    }
    if (selectedYear !== 'all') {
        items = items.filter(item => item.releaseYear === selectedYear);
    }
    if (searchQuery) {
        items = items.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return items;
  }, [contentType, selectedGenre, selectedYear, searchQuery]);

  const groupedContent = useMemo(() => {
    return filteredContent.reduce((acc, item) => {
      (acc[item.language] = acc[item.language] || []).push(item);
      return acc;
    }, {} as Record<string, (Movie | WebSeries)[]>);
  }, [filteredContent]);

  const sortedLanguageGroups = useMemo(() => {
    return Object.entries(groupedContent).sort(([langA], [langB]) => {
      if (langA === 'Tamil') return -1;
      if (langB === 'Tamil') return 1;
      if (langA === 'English') return -1;
      if (langB === 'English') return 1;
      if (langA === 'Hindi') return -1;
      if (langB === 'Hindi') return 1;
      if (langA === 'French') return -1;
      if (langB === 'French') return 1;
      if (langA === 'Spanish') return -1;
      if (langB === 'Spanish') return 1;
      if (langA === 'Japanese') return -1;
      if (langB === 'Japanese') return 1;
      return langA.localeCompare(langB);
    });
  }, [groupedContent]);

  const watchlistMovies = useMemo(() => {
    return allMovies.filter(movie => watchlist.has(movie.id));
  }, [watchlist]);

  if (!isClient) {
    return null;
  }

  const isMovie = (item: Movie | WebSeries): item is Movie => 'duration' in item;

  return (
    <>
      <div className="min-h-screen bg-background text-foreground">
        <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
          <div className="container mx-auto flex h-16 items-center space-x-4 px-4 sm:justify-between sm:space-x-0">
            <div className="flex gap-6 md:gap-10">
              <a href="#" className="flex items-center space-x-2">
                <Film className="h-6 w-6 text-primary" />
                <span className="inline-block font-bold text-xl font-headline">Reel Time</span>
              </a>
               <div className="p-1 bg-secondary rounded-md flex items-center">
                    <Button variant={contentType === 'movies' ? 'default' : 'ghost'} size="sm" onClick={() => setContentType('movies')} aria-label="Movies">
                        <Film className="h-4 w-4" />
                        <span className="ml-2 hidden sm:inline">Movies</span>
                    </Button>
                    <Button variant={contentType === 'series' ? 'default' : 'ghost'} size="sm" onClick={() => setContentType('series')} aria-label="Web Series">
                        <Tv className="h-4 w-4" />
                        <span className="ml-2 hidden sm:inline">Web Series</span>
                    </Button>
                </div>
            </div>

             <div className="flex flex-1 items-center justify-center px-4">
               <div className="w-full max-w-sm relative">
                 <Input
                    type="search"
                    placeholder={`Search for ${contentType}...`}
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                 />
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
            </div>

            <div className="flex items-center justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsRecommendationsOpen(true)} disabled={contentType === 'series'}>
                    <Sparkles className="mr-2 h-4 w-4" />
                    AI Recommends
                </Button>
                <div className="p-1 bg-secondary rounded-md flex items-center">
                    <Button variant={viewMode === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('list')} aria-label="List view">
                        <List className="h-4 w-4" />
                    </Button>
                    <Button variant={viewMode === 'table' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('table')} aria-label="Table view">
                        <Rows className="h-4 w-4" />
                    </Button>
                </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto p-4 md:p-8">
            <div className="mb-8">
                <h2 className="text-2xl font-bold font-headline mb-4">Filter by Genre</h2>
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant={selectedGenre === 'all' ? 'default' : 'outline'}
                        onClick={() => setSelectedGenre('all')}
                    >
                        All Genres
                    </Button>
                    {genres.map(genre => (
                        <Button
                            key={genre}
                            variant={selectedGenre === genre ? 'default' : 'outline'}
                            onClick={() => setSelectedGenre(genre)}
                            className="flex items-center gap-2"
                        >
                            <GenreIcon genre={genre} />
                            {genre}
                        </Button>
                    ))}
                </div>
            </div>
            
            <div className="mb-8">
                <h2 className="text-2xl font-bold font-headline mb-4">Filter by Year</h2>
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant={selectedYear === 'all' ? 'default' : 'outline'}
                        onClick={() => setSelectedYear('all')}
                    >
                        All Years
                    </Button>
                    {years.map(year => (
                        <Button
                            key={year}
                            variant={selectedYear === year ? 'default' : 'outline'}
                            onClick={() => setSelectedYear(year)}
                            className="flex items-center gap-2"
                        >
                            <Calendar className="h-4 w-4" />
                            {year}
                        </Button>
                    ))}
                </div>
            </div>

            {sortedLanguageGroups.length > 0 ? sortedLanguageGroups.map(([language, items]) => (
                <section key={language} className="mb-12">
                    <h2 className="text-3xl font-bold font-headline mb-6 border-b-2 border-primary pb-2">{language}</h2>
                    {viewMode === 'list' ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {items.map(item => (
                                isMovie(item) ? (
                                <MovieCard
                                    key={item.id}
                                    movie={item}
                                    isWatchlisted={watchlist.has(item.id)}
                                    onWatchlistToggle={handleWatchlistToggle}
                                    onViewDetails={handleViewDetails}
                                />
                                ) : (
                                 <MovieCard
                                    key={item.id}
                                    movie={{...item, duration: `${item.seasons} Seasons`}}
                                    isWatchlisted={watchlist.has(item.id)}
                                    onWatchlistToggle={handleWatchlistToggle}
                                    onViewDetails={() => { /* no details for web series yet */}}
                                />
                                )
                            ))}
                        </div>
                    ) : (
                        <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[70px]"></TableHead>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Genre</TableHead>
                                    <TableHead>Year</TableHead>
                                    <TableHead>{contentType === 'movies' ? 'Duration' : 'Seasons'}</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items.map(item => (
                                   isMovie(item) ? (
                                    <MovieTableRow
                                        key={item.id}
                                        movie={item}
                                        isWatchlisted={watchlist.has(item.id)}
                                        onWatchlistToggle={handleWatchlistToggle}
                                        onViewDetails={handleViewDetails}
                                    />
                                   ) : (
                                     <MovieTableRow
                                        key={item.id}
                                        movie={{...item, duration: `${item.seasons} Seasons`}}
                                        isWatchlisted={watchlist.has(item.id)}
                                        onWatchlistToggle={handleWatchlistToggle}
                                        onViewDetails={() => { /* no details for web series yet */}}
                                    />
                                   )
                                ))}
                            </TableBody>
                        </Table>
                        </div>
                    )}
                </section>
            )) : (
                 <div className="text-center py-20 text-muted-foreground">
                    <p className="text-lg">No {contentType} found.</p>
                    <p>Try adjusting your search or filters.</p>
                </div>
            )}
        </main>
      </div>

      <MovieDetailsDialog
        movie={selectedMovie}
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />
      
      <RecommendationsDialog
        isOpen={isRecommendationsOpen}
        onOpenChange={setIsRecommendationsOpen}
        watchlistMovies={watchlistMovies}
      />
    </>
  );
}
