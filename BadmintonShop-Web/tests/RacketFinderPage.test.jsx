import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RacketFinderPage from '../src/pages/RacketFinderPage';

const mockGetProducts = vi.fn();

vi.mock('../src/api/productApi', () => ({
  getProducts: (...args) => mockGetProducts(...args),
}));

vi.mock('../src/context/AppContext', () => ({
  useAppContext: () => ({
    addToCart: vi.fn(),
    favoriteIds: [],
    toggleFavorite: vi.fn(),
  }),
}));

const mockRackets = [
  {
    _id: 'r1',
    brand: 'Yonex',
    name: 'Astrox 100 ZZ Kurenai',
    price: 229,
    category: 'RACKET',
    balance: 'Head Heavy',
    stiffness: 'Extra Stiff',
    weight: '3U (Avg. 88g)',
    images: ['https://example.com/r1.webp'],
    rating: 4.9,
    numReviews: 12,
  },
  {
    _id: 'r2',
    brand: 'Victor',
    name: 'Thruster K CNY 2025',
    price: 180,
    category: 'RACKET',
    balance: 'Head Heavy',
    stiffness: 'Medium',
    weight: '4U (Avg. 83g)',
    images: ['https://example.com/r2.webp'],
    rating: 4.5,
    numReviews: 5,
  },
];

describe('RacketFinderPage component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetProducts.mockResolvedValue({ success: true, products: mockRackets });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('disables Next button on Step 1 until a playing style is selected', async () => {
    render(
      <MemoryRouter>
        <RacketFinderPage />
      </MemoryRouter>
    );

    await act(async () => {
      await Promise.resolve();
    });

    const nextBtn = screen.getByRole('button', { name: /Tiếp theo/i });
    expect(nextBtn).toBeDisabled();

    fireEvent.click(screen.getByText(/Tấn công \(Attacking\)/i));
    expect(nextBtn).toBeEnabled();
  });

  it('recommends exact matching racket after completing all 4 quiz steps', async () => {
    vi.useFakeTimers();

    render(
      <MemoryRouter>
        <RacketFinderPage />
      </MemoryRouter>
    );

    // Flush initial getProducts effect
    await act(async () => {
      await Promise.resolve();
    });

    // Step 1: Attacking
    fireEvent.click(screen.getByText(/Tấn công \(Attacking\)/i));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 2: Strong wrist
    fireEvent.click(screen.getByText(/Chơi tốt \/ Cổ tay khỏe/i));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 3: High budget (> $200)
    fireEvent.click(screen.getByText(/Cao cấp \(Trên \$200\)/i));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 4: Brand Yonex -> Submit
    fireEvent.click(screen.getByText('YONEX'));
    fireEvent.click(screen.getByRole('button', { name: /Xem kết quả/i }));

    // Advance recommendation timer (1000ms)
    await act(async () => {
      vi.advanceTimersByTime(1100);
    });

    expect(screen.getByRole('heading', { name: 'Astrox 100 ZZ Kurenai' })).toBeInTheDocument();
    expect(screen.getByText(/3U \(Avg\. 88g\)/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Thruster K CNY 2025' })).not.toBeInTheDocument();
  });

  it('shows fallback recommendation notice when no racket matches 100% of criteria', async () => {
    vi.useFakeTimers();

    render(
      <MemoryRouter>
        <RacketFinderPage />
      </MemoryRouter>
    );

    await act(async () => {
      await Promise.resolve();
    });

    // Step 1: Defensive (Head Light - none in mockRackets)
    fireEvent.click(screen.getByText(/Phòng thủ phản tạt \(Defensive\)/i));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 2: Weak wrist
    fireEvent.click(screen.getByText(/Mới chơi \/ Cổ tay trung bình yếu/i));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 3: Low budget (< $120)
    fireEvent.click(screen.getByText(/Tiết kiệm \(Dưới \$120\)/i));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 4: Submit with default brand All
    fireEvent.click(screen.getByRole('button', { name: /Xem kết quả/i }));

    await act(async () => {
      vi.advanceTimersByTime(1100);
    });

    expect(screen.getByText(/không tìm thấy cây vợt khớp 100%/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Astrox 100 ZZ Kurenai' })).toBeInTheDocument();
  });
});
