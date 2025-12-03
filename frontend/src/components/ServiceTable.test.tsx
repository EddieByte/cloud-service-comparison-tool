import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { Service } from '../types/aws';
import { ServiceTable } from './ServiceTable';

const sampleServices: Service[] = [
  {
    id: 'ec2',
    name: 'Amazon EC2',
    category: 'Compute',
    summary: 'Compute service',
    key_features: ['Virtual servers'],
    pricing_notes: 'Notes',
    pricing_estimates: null,
    links: null
  },
  {
    id: 's3',
    name: 'Amazon S3',
    category: 'Storage',
    summary: 'Storage service',
    key_features: ['Object storage'],
    pricing_notes: 'Notes',
    pricing_estimates: null,
    links: null
  }
];

function renderTable() {
  const favorites = new Set<string>();
  const onToggleFavorite = vi.fn();
  const onChangeSort = vi.fn();

  render(
    <MemoryRouter>
      <ServiceTable
        services={sampleServices}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        sortKey="name"
        sortDirection="asc"
        onChangeSort={onChangeSort}
      />
    </MemoryRouter>
  );

  return { onToggleFavorite, onChangeSort };
}

it('renders service rows', () => {
  renderTable();
  expect(screen.getByText('Amazon EC2')).toBeInTheDocument();
  expect(screen.getByText('Amazon S3')).toBeInTheDocument();
});

it('invokes sort handler when column header clicked', () => {
  const { onChangeSort } = renderTable();
  fireEvent.click(screen.getByText(/Name/));
  expect(onChangeSort).toHaveBeenCalledWith('name');
});
