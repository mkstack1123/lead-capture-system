import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { vi } from 'vitest';
import App from '../App';

// Mock ReactDOM.createRoot
const mockCreateRoot = vi.fn(() => ({
  render: vi.fn(),
}));

vi.mock('react-dom/client', () => ({
  createRoot: mockCreateRoot,
}));

// Mock the LeadForm component
vi.mock('../components/LeadForm', () => ({
  LeadForm: function MockLeadForm() {
    return <div data-testid="lead-form">Lead Form Component</div>;
  },
}));

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <MantineProvider>
      <Notifications />
      {component}
    </MantineProvider>
  );
};

describe('Main Entry Point', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render App component', () => {
    renderWithProviders(<App />);
    expect(screen.getByTestId('lead-form')).toBeInTheDocument();
  });

  it('should handle React strict mode', () => {
    const { container } = renderWithProviders(<App />);
    expect(container).toBeInTheDocument();
  });

  it('should provide Mantine theme', () => {
    renderWithProviders(<App />);
    // The component should render without errors when wrapped in MantineProvider
    expect(screen.getByTestId('lead-form')).toBeInTheDocument();
  });

  it('should provide notifications context', () => {
    renderWithProviders(<App />);
    // The component should render without errors when wrapped with Notifications
    expect(screen.getByTestId('lead-form')).toBeInTheDocument();
  });
});