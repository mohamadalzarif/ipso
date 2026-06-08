import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Dashboard from '../components/Dashboard';

vi.mock('../components/PartnerMap', () => ({ default: () => <div data-testid="map">Map</div> }));

describe('Dashboard', () => {
  it('renders student-facing search and result count', () => {
    render(<Dashboard mode="public" partners={[{ id: '1', institutionName: 'Example University', country: 'Italy', city: 'Rome', region: 'Europe', studentLevel: [], terms: [], agreementScope: [], academicAreas: [], dataQualityFlags: [] }]} />);
    expect(screen.getByText('Study Abroad Explorer')).toBeTruthy();
    expect(screen.getByLabelText('Search partners')).toBeTruthy();
    expect(screen.getByText('Example University')).toBeTruthy();
  });
});
