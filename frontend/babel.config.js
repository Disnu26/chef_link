module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Transform dynamic import() to require() so Hermes can compile supabase-js and other packages
      // that use import() for optional peer dependencies (e.g. @opentelemetry/api)
      '@babel/plugin-transform-dynamic-import',
      'react-native-reanimated/plugin',
    ],
  };
};
