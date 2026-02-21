import type { ArtworksApiResponse } from '../types/artwork';

const BASE_URL = 'https://api.artic.edu/api/v1/artworks';

export async function fetchArtworks(page: number, limit: number): Promise<ArtworksApiResponse> {
  const url = `${BASE_URL}?page=${page}&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch artworks: ${res.status}`);
  }
  return res.json() as Promise<ArtworksApiResponse>;
}
