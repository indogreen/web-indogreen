import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/svelte';
import SearchOverlay from './SearchOverlay.svelte';

describe('SearchOverlay component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when isOpen is false', () => {
    const { queryByTestId } = render(SearchOverlay, {
      props: {
        isOpen: false,
        onClose: vi.fn()
      }
    });

    expect(queryByTestId('search-overlay')).toBeNull();
  });

  it('renders modal with input and quick suggestions when isOpen is true', () => {
    const { getByTestId, getByText } = render(SearchOverlay, {
      props: {
        isOpen: true,
        onClose: vi.fn()
      }
    });

    expect(getByTestId('search-overlay')).toBeInTheDocument();
    expect(getByTestId('search-overlay-input')).toBeInTheDocument();
    expect(getByText('Pencarian Cepat')).toBeInTheDocument();
    expect(getByText('Helios')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const onClose = vi.fn();
    const { getByTestId } = render(SearchOverlay, {
      props: {
        isOpen: true,
        onClose
      }
    });

    const closeBtn = getByTestId('search-overlay-close-btn');
    await fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when Escape key is pressed', async () => {
    const onClose = vi.fn();
    render(SearchOverlay, {
      props: {
        isOpen: true,
        onClose
      }
    });

    await fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('executes search and displays results', async () => {
    const mockResults = {
      products: [
        { id: 1, name: 'PJU Two-In-One Helios Series', slug: 'pju-two-in-one-helios-series' }
      ],
      solutions: [{ id: 1, name: 'PLTS On-Grid System', slug: 'plts-on-grid' }],
      categories: []
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResults)
    });

    const { getByTestId, getByText } = render(SearchOverlay, {
      props: {
        isOpen: true,
        onClose: vi.fn()
      }
    });

    const input = getByTestId('search-overlay-input');
    await fireEvent.input(input, { target: { value: 'Helios' } });

    await waitFor(
      () => {
        expect(getByText('PJU Two-In-One Helios Series')).toBeInTheDocument();
        expect(getByText('PLTS On-Grid System')).toBeInTheDocument();
      },
      { timeout: 1000 }
    );
  });
});
