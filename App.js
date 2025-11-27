import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const API_KEY = '9deb7046d55130d1c711d2977b172cf1'; 

  // --- Fetch current weather ---
  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) {
      alert('Ju lutemi shkruani emrin e qytetit!');
      return;
    }
    try {
      setLoading(true);
      setWeather(null);
      setForecast([]);
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );

      if (!response.ok) throw new Error('Qyteti nuk u gjet. Ju lutemi provoni përsëri.');

      const data = await response.json();
      setWeather(data);
      fetchForecast(cityName); // fetch 5-day forecast
    } catch (error) {
      console.error('Gabim gjatë marrjes së motit:', error.message);
      alert(error.message);
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  // --- Fetch 5-day forecast ---
  const fetchForecast = async (cityName) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) throw new Error('Forecast nuk u gjet.');
      const data = await response.json();
      setForecast(parseForecast(data));
    } catch (error) {
      console.error(error.message);
      setForecast([]);
    }
  };

  // --- Parse forecast to get one per day (around 12:00) ---
  const parseForecast = (data) => {
    const daily = [];
    const map = {};
    data.list.forEach(item => {
      const date = item.dt_txt.split(' ')[0];
      const time = item.dt_txt.split(' ')[1];
      if (!map[date] || time === '12:00:00') map[date] = item;
    });
    for (let day in map) {
      daily.push(map[day]);
      if (daily.length === 5) break;
    }
    return daily;
  };

  // --- Dynamic background & text color ---
  const getBackgroundColor = () => {
    if (!weather) return '#ECEFF1';
    const main = weather.weather[0].main.toLowerCase();
    if (main.includes('rain')) return '#4A90E2';
    if (main.includes('clear')) return '#6A89CC';
    if (main.includes('cloud')) return '#90A4AE';
    if (main.includes('snow')) return '#B0C4DE';
    if (main.includes('thunderstorm')) return '#536878';
    if (main.includes('drizzle') || main.includes('mist')) return '#8AA3A9';
    return '#ECEFF1';
  };
  const getTextColor = () => {
    const background = getBackgroundColor();
    return (background === '#ECEFF1' || background === '#B0C4DE') ? '#37474F' : '#FFFFFF';
  };

  const textColor = getTextColor();
  const dynamicStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: getBackgroundColor() },
    title: { color: textColor },
    button: { backgroundColor: textColor === '#FFFFFF' ? '#37474F' : '#4A90E2' },
    city: { color: textColor },
    temp: { color: textColor },
    description: { color: textColor },
    detailText: { color: textColor, fontSize: 16, marginBottom: 5 },
    weatherContainer: {
      backgroundColor: textColor === '#FFFFFF' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
      borderWidth: 1,
      borderColor: textColor === '#FFFFFF' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.1)',
    }
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={dynamicStyles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.contentWrapper}>
          <Text style={[styles.title, dynamicStyles.title]}>☀️ Weather Forecast</Text>
          <TextInput
            style={styles.input}
            placeholder="Shkruaj emrin e qytetit..."
            placeholderTextColor="#90A4AE"
            value={city}
            onChangeText={setCity}
            onSubmitEditing={() => fetchWeather(city)}
          />
          <TouchableOpacity
            style={[styles.button, dynamicStyles.button]}
            onPress={() => fetchWeather(city)}
            disabled={loading}
          >
            {loading ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.buttonText}>Kërko Motin</Text>}
          </TouchableOpacity>

          {weather && (
            <View style={[styles.weatherContainer, dynamicStyles.weatherContainer]}>
              <Text style={[styles.city, dynamicStyles.city]}>{weather.name}, {weather.sys.country}</Text>
              <View style={styles.mainInfo}>
                <Image style={styles.icon} source={{ uri: `https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png` }} />
                <View style={styles.tempGroup}>
                  <Text style={[styles.temp, dynamicStyles.temp]}>{Math.round(weather.main.temp)}°C</Text>
                  <Text style={[styles.description, dynamicStyles.description]}>{weather.weather[0].description}</Text>
                </View>
              </View>
              <View style={styles.details}>
                <Text style={dynamicStyles.detailText}>🌡️ Maks/Min: {Math.round(weather.main.temp_max)}°C / {Math.round(weather.main.temp_min)}°C</Text>
                <Text style={dynamicStyles.detailText}>💧 Lagështia: {weather.main.humidity}%</Text>
                <Text style={dynamicStyles.detailText}>💨 Shpejtësia e Erës: {weather.wind.speed} m/s</Text>
                <Text style={dynamicStyles.detailText}>🧭 Presioni: {weather.main.pressure} hPa</Text>
              </View>
            </View>
          )}

          {/* --- 5-Day Forecast --- */}
          {forecast.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 20 }}>
              {forecast.map((day, index) => (
                <View key={index} style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  marginRight: 15,
                  padding: 15,
                  borderRadius: 12,
                  alignItems: 'center',
                  width: 120
                }}>
                  <Text style={{ color: textColor, fontWeight: '600' }}>
                    {new Date(day.dt_txt).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })}
                  </Text>
                  <Image
                    source={{ uri: `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png` }}
                    style={{ width: 50, height: 50 }}
                  />
                  <Text style={{ color: textColor, fontWeight: 'bold', fontSize: 18 }}>
                    {Math.round(day.main.temp)}°C
                  </Text>
                  <Text style={{ color: textColor, fontSize: 14, textAlign: 'center' }}>
                    {day.weather[0].description}
                  </Text>
                </View>
              ))}
            </ScrollView>
          )}

          {!weather && !loading && city.length > 0 && (
            <Text style={{ color: textColor, marginTop: 20 }}>Shkruaj një qytet dhe shtyp "Kërko Motin"</Text>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  contentWrapper: { alignItems: 'center', padding: 30 },
  title: { fontSize: 32, fontWeight: '800', marginBottom: 40, letterSpacing: 1.5 },
  input: { borderWidth: 1, borderColor: '#CFD8DC', borderRadius: 8, width: '100%', padding: 15, marginBottom: 15, backgroundColor: '#FFFFFF', fontSize: 16 },
  button: { padding: 15, borderRadius: 8, marginBottom: 30, width: '100%', alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  weatherContainer: { marginTop: 20, alignItems: 'center', padding: 25, borderRadius: 15, width: '100%' },
  city: { fontSize: 26, fontWeight: '600', marginBottom: 10, textAlign: 'center' },
  mainInfo: { flexDirection: 'row', alignItems: 'center', marginVertical: 15, width: '100%', justifyContent: 'space-around' },
  tempGroup: { alignItems: 'flex-start' },
  temp: { fontSize: 60, fontWeight: '900', lineHeight: 60 },
  description: { fontSize: 18, fontStyle: 'italic', textTransform: 'capitalize', textAlign: 'left', marginTop: 5 },
  icon: { width: 120, height: 120 },
  details: { marginTop: 20, width: '100%', padding: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.4)', alignItems: 'flex-start' },
});
