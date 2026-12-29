const baseConfig = require('./app.json');

const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

module.exports = () => {
  const plugins = [...(baseConfig.expo.plugins || [])];
  if (googleMapsApiKey) {
    plugins.push([
      'react-native-maps',
      {
        androidGoogleMapsApiKey: googleMapsApiKey,
        iosGoogleMapsApiKey: googleMapsApiKey,
      },
    ]);
  } else {
    plugins.push('react-native-maps');
  }

  return {
    ...baseConfig.expo,
    plugins,
  };
};
