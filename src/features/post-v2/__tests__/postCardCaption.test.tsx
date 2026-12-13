import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OutcomeStrip } from '../components/PostSuccessV2';

describe('PostSuccessV2 PostCard caption', () => {
  it('shows no caption or storage markup on the photo card (Brief 171)', () => {
    const { container } = render(
      <MemoryRouter>
        <OutcomeStrip
          snapshot={null}
          mode="live"
          result={{ caption: 'Great round with @[Ben Smith](u:3f2b1c9e-8a7d-4e6f-9b1a-2c3d4e5f6a7b)' } as never}
        />
      </MemoryRouter>,
    );
    expect(container.textContent).not.toContain('@[');
    expect(container.textContent).not.toContain('Great round');
  });
});
