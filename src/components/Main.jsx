import React, { useCallback, useState } from 'react'
import axios from 'axios'
import Header from './Header'
import Content from './Content'
import Error from './Error'
import DateTime from './DateTime'
import Dropdown from './Dropdown'
import WeatherCardContainer from './WeatherCardContainer'
import WeatherContext from '../Contexts/WeatherContext'

const Main = () => {

  const [weatherData, setWeatherData] = useState(null);
  const [error, setError] = useState(null);

  const api_call = useCallback(async (city, signal) => {
    if (!city) {
      setError("Please enter the name of the city");
      setWeatherData([]);
      return;
    }

    setError(null);
    setWeatherData(null);
    const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim();
    if (!apiKey) {
      setError('OpenWeather API anahtarı tanımlanmadı.');
      setWeatherData([]);
      return;
    }

    const url = new URL('https://api.openweathermap.org/data/4.0/onecall/timeline/1day');
    url.search = new URLSearchParams({
      lat: city.latitude,
      lon: city.longitude,
      appid: apiKey,
      units: 'metric',
      lang: 'tr',
    }).toString();
    try {
      const response = await axios.get(url.toString(), { signal });
      if (signal?.aborted) return;
      if (!Array.isArray(response.data?.data)) {
        throw new TypeError('Invalid OpenWeather daily forecast response');
      }
      if (!signal?.aborted) {
        setWeatherData(response.data.data)
      }
    } catch (requestError) {
      if (signal?.aborted || requestError.code === 'ERR_CANCELED') return;
      setWeatherData([]);
      setError(requestError.response?.status === 401
        ? 'OpenWeather erişimi reddetti (401). API anahtarını ve One Call API erişimini kontrol edin.'
        : 'Hava durumu alınamadı. Lütfen daha sonra tekrar deneyin.');
    }
  }, []);

  return (
    <div>
      <Header />
      <Content>
        <WeatherContext.Provider value={{ api_call, weatherData }}>
          <Dropdown />
          {weatherData !== null && <WeatherCardContainer />}
        </WeatherContext.Provider>
        {error !== null && <Error error={error} />}
        <DateTime />
        <a href="https://www.flaticon.com/free-icons/humidity" title="humidity icons">Humidity icons created by Freepik - Flaticon</a>
      </Content>
    </div>
  )
}

export default Main;
