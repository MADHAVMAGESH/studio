export interface CastMember {
  name: string;
  role: string;
  avatar: string;
}

export interface CrewMember {
  name:string;
  role: string;
}

export type Genre = 'Action' | 'Thriller' | 'Comedy' | 'Romance' | 'Horror' | 'Fantasy' | 'Animation' | 'Drama' | 'Sci-Fi';

export interface Movie {
  id: string;
  title: string;
  image: string;
  duration: string;
  language: string;
  genre: Genre;
  description: string;
  cast: CastMember[];
  crew: CrewMember[];
  releaseYear: number;
}

export interface WebSeries {
  id: string;
  title: string;
  image: string;
  seasons: number;
  language: string;
  genre: Genre;
  description: string;
  cast: CastMember[];
  crew: CrewMember[];
  releaseYear: number;
}
