import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LibraryCard } from '../LibraryCard';
import type { Library } from '../../types/library';

const mockLibrary: Library = {
  id: 'lib-1',
  name: 'National Library of the Philippines',
  type: 'Public',
  location: 'T.M. Kalaw St, Ermita, Manila',
  city: 'Manila',
  region: 'NCR',
  description: 'Official national library of the Philippines.',
  website: 'https://web.nlp.gov.ph',
  librarianAndStaff: '120+ staff',
  operatingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  openTime: '08:00',
  closeTime: '17:00',
  openNow: true,
  amenities: ['Wi-Fi'],
  images: [],
  geometry: { type: 'Point', coordinates: [120.9774, 14.58] },
  author: { id: 'u-1', username: 'librarian' },
  reviews: [],
  reviewCount: 42,
  avgRating: 4.7,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('LibraryCard', () => {
  it('renders library metadata and triggers onSelect', () => {
    const onSelect = vi.fn();
    render(<LibraryCard library={mockLibrary} selected={false} onSelect={onSelect} />);

    expect(screen.getByText('National Library of the Philippines')).toBeInTheDocument();
    expect(screen.getByText('Public · Manila')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByText('4.7')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith(mockLibrary);
  });
});
