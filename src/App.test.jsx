import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as exporters from './lib/exporters';

vi.mock('./lib/exporters', async () => {
  const actual = await vi.importActual('./lib/exporters');

  return {
    ...actual,
    exportNodeAsJpg: vi.fn(() => Promise.resolve()),
    exportNodeAsPdf: vi.fn(() => Promise.resolve()),
    qrCanvasToDataUrl: vi.fn(() => 'data:image/png;base64,qr'),
    triggerDownload: vi.fn(),
  };
});

describe('Contacta Signage Generator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders the headline and default action states', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Contacta Signage Generator' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Download Custom Signage' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Download Standard Signage' }),
    ).toBeEnabled();
    expect(screen.getByText('210 x 297 mm')).toBeInTheDocument();
    expect(screen.getAllByTestId('qr-placeholder')[0]).toBeInTheDocument();
  });

  test('updates the live preview as the user types', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(
      screen.getByLabelText('Broadcast Name'),
      'Main Hall',
    );
    await user.type(screen.getByLabelText('Broadcast ID'), 'DE51E9');

    const customSign = screen.getAllByTestId('custom-signage')[0];
    expect(within(customSign).getByText('Broadcast Name:')).toBeInTheDocument();
    expect(
      within(customSign).getByRole('heading', { name: 'Main Hall' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Broadcast ID:\s*DE51E9/i)).not.toBeInTheDocument();
    expect(screen.getAllByTestId('qr-code')[0]).toBeInTheDocument();
  });

  test('limits broadcast name and Broadcast ID input lengths', async () => {
    const user = userEvent.setup();
    render(<App />);

    const broadcastNameInput = screen.getByLabelText('Broadcast Name');
    const broadcastIdInput = screen.getByLabelText('Broadcast ID');

    expect(
      screen.getByText(
        'People using hearing assistance will see this name when connecting on their device. Maximum 16 characters.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'This 6 digit ID is unique to each device and can be found within your installation documents.',
      ),
    ).toBeInTheDocument();

    await user.type(broadcastNameInput, 'Main Hall Hearing Support');
    await user.type(broadcastIdInput, 'DE51E9123');

    expect(broadcastNameInput).toHaveValue('Main Hall Hearin');
    expect(broadcastIdInput).toHaveValue('DE51E9');
  });

  test('clears the QR when a required field is removed', async () => {
    const user = userEvent.setup();
    render(<App />);

    const broadcastNameInput = screen.getByLabelText('Broadcast Name');
    const broadcastIdInput = screen.getByLabelText('Broadcast ID');

    await user.type(broadcastNameInput, 'Reception Desk');
    await user.type(broadcastIdInput, 'DE51E9');
    expect(screen.getAllByTestId('qr-code')[0]).toBeInTheDocument();

    await user.clear(broadcastIdInput);

    expect(screen.getAllByTestId('qr-placeholder')[0]).toBeInTheDocument();
  });

  test('exports custom signage as PDF by default', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Broadcast Name'), 'Boardroom');
    await user.click(screen.getByRole('button', { name: 'Download Custom Signage' }));

    await waitFor(() => {
      expect(exporters.exportNodeAsPdf).toHaveBeenCalledTimes(1);
    });
    expect(exporters.exportNodeAsJpg).not.toHaveBeenCalled();
    expect(exporters.exportNodeAsPdf).toHaveBeenCalledWith(
      expect.anything(),
      expect.stringContaining('-a4.pdf'),
      'a4',
    );
  });

  test('exports standard signage as JPG when the format is switched', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('radio', { name: 'JPG' }));
    await user.click(screen.getByRole('button', { name: 'Download Standard Signage' }));

    await waitFor(() => {
      expect(exporters.exportNodeAsJpg).toHaveBeenCalledTimes(1);
    });
    expect(exporters.exportNodeAsPdf).not.toHaveBeenCalled();
  });

  test('downloads the standalone QR asset only when the inputs are valid', async () => {
    const user = userEvent.setup();
    render(<App />);

    const qrButton = screen.getByRole('button', { name: 'Download QR Code' });
    expect(qrButton).toBeDisabled();

    await user.type(screen.getByLabelText('Broadcast Name'), 'Gallery Tour');
    await user.type(screen.getByLabelText('Broadcast ID'), 'DE51E9');

    expect(qrButton).toBeEnabled();
    await user.click(qrButton);

    expect(exporters.triggerDownload).toHaveBeenCalledTimes(1);
  });

  test('switches between custom and standard preview modes', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getAllByText('Select the broadcast name listed above')[0],
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Standard signage' }));

    expect(
      screen.getAllByText('Select the available hearing assistance stream')[0],
    ).toBeInTheDocument();
    expect(
      within(screen.getAllByTestId('standard-signage')[0]).queryByText(/Broadcast Name:/i),
    ).not.toBeInTheDocument();
  });
});
