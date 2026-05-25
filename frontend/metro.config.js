const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// react-native-maps ships .js files with JSX — include it in the Babel transform pass.
// The pattern below is Expo's default but extended with react-native-maps.
config.transformer.getTransformOptions = async () => ({
  transform: { inlineRequires: true },
});

config.transformIgnorePatterns = [
  'node_modules/(?!' + [
    '(jest-)?react-native',
    '@react-native(-community)?',
    'expo(nent)?',
    '@expo(nent)?/.*',
    '@expo-google-fonts/.*',
    'react-navigation',
    '@react-navigation/.*',
    '@unimodules/.*',
    'unimodules',
    'sentry-expo',
    'native-base',
    'react-native-svg',
    'react-native-maps',
    // @supabase ships dynamic import() which old Hermes can't compile — transform it
    '@supabase/supabase-js',
    '@supabase/auth-js',
    '@supabase/realtime-js',
    '@supabase/storage-js',
    '@supabase/postgrest-js',
    '@supabase/functions-js',
  ].join('|') + ').*',
];

module.exports = config;
