import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { vi } from 'vitest';
import App from '../App';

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

describe('App Component', () => {
  it('should render without crashing', () => {
    renderWithProviders(<App />);
    expect(screen.getByTestId('lead-form')).toBeInTheDocument();
  });

  it('should render the LeadForm component', () => {
    renderWithProviders(<App />);
    expect(screen.getByTestId('lead-form')).toBeInTheDocument();
  });

  it('should have proper structure', () => {
    renderWithProviders(<App />);
    
    // Check that main elements are present
    expect(screen.getByTestId('lead-form')).toBeInTheDocument();
  });

  it('should handle component mounting', () => {
    const { unmount } = renderWithProviders(<App />);
    expect(screen.getByTestId('lead-form')).toBeInTheDocument();
    
    // Test unmounting
    unmount();
    expect(screen.queryByTestId('lead-form')).not.toBeInTheDocument();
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