import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProductCard from '../src/components/ProductCard';

const mockNavigate = vi.fn();
const mockAddToCart = vi.fn();
const mockToggleFavorite = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../src/context/AppContext', () => ({
  useAppContext: () => ({
    addToCart: mockAddToCart,
    favoriteIds: ['prod-fav'],
    toggleFavorite: mockToggleFavorite,
  }),
}));

describe('ProductCard component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders product name, category, formatted price, and no-ratings fallback', () => {
    const product = {
      _id: 'prod-1',
      name: 'Astrox 100 ZZ Kurenai',
      category: 'RACKET',
      price: 229,
      rating: 0,
      numReviews: 0,
      isFeatured: true,
      images: ['https://example.com/racket.webp'],
    };

    render(
      <MemoryRouter>
        <ProductCard product={product} />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Astrox 100 ZZ Kurenai' })).toBeInTheDocument();
    expect(screen.getByText('RACKET')).toBeInTheDocument();
    expect(screen.getByText('$229.00')).toBeInTheDocument();
    expect(screen.getByText('No ratings')).toBeInTheDocument();
    expect(screen.getByText('Hot')).toBeInTheDocument();
  });

  it('returns empty container when product prop is null', () => {
    const { container } = render(
      <MemoryRouter>
        <ProductCard product={null} />
      </MemoryRouter>
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('triggers addToCart and toggleFavorite without navigating to detail page', () => {
    const product = {
      _id: 'prod-2',
      name: 'Thruster F Claw',
      category: 'RACKET',
      price: 205,
      rating: 4.5,
      numReviews: 3,
      images: ['https://example.com/claw.webp'],
    };

    render(
      <MemoryRouter>
        <ProductCard product={product} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByTitle('Add to Cart'));
    expect(mockAddToCart).toHaveBeenCalledWith('prod-2', 1);
    expect(mockNavigate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Add to wishlist'));
    expect(mockToggleFavorite).toHaveBeenCalledWith('prod-2');
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
