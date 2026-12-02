import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/svelte';
import Checkbox from './Checkbox.svelte';

describe('Checkbox component', () => {
  it('renders with label and toggles checked state', async () => {
    const { getByRole } = render(Checkbox, {
      props: {
        label: 'Setuju syarat dan ketentuan',
        name: 'consent'
      }
    });

    const checkbox = getByRole('checkbox') as HTMLInputElement;
    expect(checkbox).toBeInTheDocument();
    expect(checkbox.checked).toBe(false);

    await fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  it('renders required indicator when required', () => {
    const { getByText } = render(Checkbox, {
      props: {
        label: 'Persetujuan Privasi',
        required: true
      }
    });

    expect(getByText('*')).toBeInTheDocument();
  });

  it('displays error message and sets aria-invalid', () => {
    const { getByRole, getByText } = render(Checkbox, {
      props: {
        label: 'Persetujuan Privasi',
        error: 'Persetujuan privasi wajib disetujui.'
      }
    });

    const checkbox = getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(getByText('Persetujuan privasi wajib disetujui.')).toBeInTheDocument();
  });

  it('respects disabled attribute', () => {
    const { getByRole } = render(Checkbox, {
      props: {
        label: 'Checkbox nonaktif',
        disabled: true
      }
    });

    const checkbox = getByRole('checkbox');
    expect(checkbox).toBeDisabled();
  });
});
