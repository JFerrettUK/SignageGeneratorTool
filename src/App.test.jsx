import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as emailApi from './lib/email';
import * as exporters from './lib/exporters';

vi.mock('./lib/exporters', async () => {
  const actual = await vi.importActual('./lib/exporters');

  return {
    ...actual,
    exportNodeAsJpg: vi.fn(() => Promise.resolve()),
    exportNodeAsPdf: vi.fn(() => Promise.resolve()),
    nodeToAssetDataUrl: vi.fn(() => Promise.resolve('data:image/jpeg;base64,signage')),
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
    expect(screen.getAllByTestId('qr-placeholder')[0]).toBeInTheDocument();
  });

  test('updates the live preview as the user types', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(
      screen.getByLabelText('Broadcast Name'),
      'Main Hall Hearing Support',
    );
    await user.type(screen.getByLabelText('Broadcast ID'), 'DE51E9');

    expect(
      screen.getAllByText(/Broadcast Name:\s*Main Hall Hearing Support/i)[0],
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/Broadcast ID:\s*DE51E9/i)[0],
    ).toBeInTheDocument();
    expect(screen.getAllByTestId('qr-code')[0]).toBeInTheDocument();
  });

  test('shows inline validation after blur for invalid email', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Delivery Email'), 'invalid-email');
    await user.tab();

    expect(
      screen.getByText('Enter a valid email address for the send flow.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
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
  });

  test('exports standard signage as JPG when the format is switched', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('radio', { name: 'JPG' }));
    await user.click(screen.getByRole('button', { name: 'Download Standard Signage' }));

    await waitFor(() => {
      expect(exporters.exportNodeAsJpg).toHaveBeenCalledTimes(1);
    });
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

  test('requires Janos-style transmitter fields in advanced BAU mode before enabling QR export', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('radio', { name: 'Advanced setup' }));

    const qrButton = screen.getByRole('button', { name: 'Download QR Code' });
    expect(qrButton).toBeDisabled();

    await user.type(screen.getByLabelText('Broadcast Name'), 'Gallery Tour');
    await user.type(screen.getByLabelText('Broadcast ID'), 'DE51E9');
    await user.type(screen.getByLabelText('Advertiser Address'), 'AA-BB-CC-00-11-22');
    await user.type(screen.getByLabelText('Advertising SID'), '1');

    expect(qrButton).toBeEnabled();
  });

  test('sends the placeholder email payload after generating signage assets', async () => {
    const user = userEvent.setup();
    const sendSpy = vi
      .spyOn(emailApi, 'sendSignageEmail')
      .mockResolvedValue({ status: 'queued' });

    render(<App />);

    await user.type(screen.getByLabelText('Broadcast Name'), 'Cinema 4');
    await user.type(screen.getByLabelText('Broadcast ID'), 'DE51E9');
    await user.type(screen.getByLabelText('Delivery Email'), 'ops@example.com');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => {
      expect(sendSpy).toHaveBeenCalledWith({
        email: 'ops@example.com',
        broadcastName: 'Cinema 4',
        broadcastId: 'DE51E9',
        signageAsset: 'data:image/jpeg;base64,signage',
        qrAsset: 'data:image/png;base64,qr',
      });
    });

    expect(
      screen.getByText(/Signage pack queued for ops@example.com/i),
    ).toBeInTheDocument();
  });

  test('surfaces placeholder email failures cleanly', async () => {
    const user = userEvent.setup();
    vi.spyOn(emailApi, 'sendSignageEmail').mockRejectedValue(
      new Error('Placeholder API is unavailable.'),
    );

    render(<App />);

    await user.type(screen.getByLabelText('Broadcast Name'), 'Studio A');
    await user.type(screen.getByLabelText('Broadcast ID'), 'DE51E9');
    await user.type(screen.getByLabelText('Delivery Email'), 'ops@example.com');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(
      await screen.findByText('Placeholder API is unavailable.'),
    ).toBeInTheDocument();
  });

  test('switches between custom and standard preview modes', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getAllByText('Select the broadcast name listed above')[0],
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Standard signage' }));

    expect(
      screen.getAllByText('Select the broadcast ID listed above')[0],
    ).toBeInTheDocument();
  });
});
