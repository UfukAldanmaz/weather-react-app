import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import axios from 'axios';
import App from './App';
import CityData from './components/CityData.json';

vi.mock('axios', () => ({
  default: { get: vi.fn() },
}));

beforeEach(() => {
  vi.stubEnv('VITE_OPENWEATHER_API_KEY', 'test-api-key');
  axios.get.mockReset();
  axios.get.mockResolvedValue({ data: { data: [] } });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

test('renders the weather app and requests the initial city forecast', async () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: 'Hava Durumu' })).toBeInTheDocument();
  expect(screen.getByRole('combobox')).toHaveValue('1');

  await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(1));
  const request = new URL(axios.get.mock.calls[0][0]);
  expect(request.origin).toBe('https://api.openweathermap.org');
  expect(request.pathname).toBe('/data/4.0/onecall/timeline/1day');
  expect(request.searchParams.get('appid')).toBe('test-api-key');
  expect(request.searchParams.get('units')).toBe('metric');
  expect(request.searchParams.get('lat')).toBe(CityData.Cities[0].latitude);
  expect(request.searchParams.get('lon')).toBe(CityData.Cities[0].longitude);
});

test('requests the selected city and renders the returned forecast', async () => {
  const consoleError = vi.spyOn(console, 'error');
  render(<App />);
  await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(1));

  const selectedCity = CityData.Cities.find(city => city.id === 34);
  axios.get.mockResolvedValueOnce({
    data: {
      data: [{
        dt: 1796500800,
        temp: { day: 21.5 },
        humidity: 64,
        weather: [{ icon: '01d' }],
      }],
    },
  });
  fireEvent.change(screen.getByRole('combobox'), {
    target: { value: String(selectedCity.id) },
  });

  await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(2));
  const request = new URL(axios.get.mock.calls[1][0]);
  expect(request.searchParams.get('lat')).toBe(selectedCity.latitude);
  expect(request.searchParams.get('lon')).toBe(selectedCity.longitude);
  expect(screen.getByRole('combobox')).toHaveValue('34');
  expect(await screen.findByText(/21\.5/)).toBeInTheDocument();
  expect(screen.getByText('64')).toBeInTheDocument();
  expect(consoleError).not.toHaveBeenCalled();
});

test('shows a readable API error without crashing and recovers on city change', async () => {
  axios.get.mockRejectedValueOnce({ response: { status: 401 } });
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('401');
  expect(screen.getByRole('heading', { name: 'Hava Durumu' })).toBeInTheDocument();

  fireEvent.change(screen.getByRole('combobox'), { target: { value: '34' } });
  await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(2));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('ignores a late response for the previously selected city', async () => {
  let resolveFirstRequest;
  axios.get.mockReturnValueOnce(new Promise(resolve => { resolveFirstRequest = resolve; }));
  render(<App />);
  const firstSignal = axios.get.mock.calls[0][1].signal;

  fireEvent.change(screen.getByRole('combobox'), { target: { value: '34' } });
  await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(2));
  expect(firstSignal.aborted).toBe(true);

  await act(async () => {
    resolveFirstRequest({ data: { data: [{
      dt: 1796500800,
      temp: { day: 99.9 },
      humidity: 99,
      weather: [{ icon: '01d' }],
    }] } });
  });
  expect(screen.queryByText(/99\.9/)).not.toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('cancels the weather request when the app unmounts', async () => {
  let resolveRequest;
  axios.get.mockReturnValueOnce(new Promise(resolve => { resolveRequest = resolve; }));
  const { unmount } = render(<App />);
  const signal = axios.get.mock.calls[0][1].signal;

  expect(signal.aborted).toBe(false);
  unmount();
  expect(signal.aborted).toBe(true);
  await act(async () => resolveRequest({ data: { data: [] } }));
});

test('explains missing API configuration without sending a request', async () => {
  vi.stubEnv('VITE_OPENWEATHER_API_KEY', '   ');
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('OpenWeather API anahtarı tanımlanmadı.');
  expect(axios.get).not.toHaveBeenCalled();
  expect(screen.getByRole('combobox')).toBeInTheDocument();
});

test('shows a readable message for a network failure', async () => {
  axios.get.mockRejectedValueOnce(new TypeError('Network Error'));
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Hava durumu alınamadı.');
  expect(screen.getByRole('heading', { name: 'Hava Durumu' })).toBeInTheDocument();
});

test('rejects an unexpected API response without crashing', async () => {
  axios.get.mockResolvedValueOnce({ data: { message: 'Unexpected response' } });
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Hava durumu alınamadı.');
  expect(screen.getByRole('combobox')).toBeInTheDocument();
});
