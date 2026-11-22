module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['./jest.setup.js'],
  // bundled audio (Dhyana loops) resolves to a number in RN; any stub works in tests
  moduleNameMapper: { '\\.(mp3|m4a|wav)$': '<rootDir>/__mocks__/fileMock.js' },
  transformIgnorePatterns: [
    'node_modules/(?!(?:.pnpm/)?(' +
      [
        '@react-native',
        'react-native',
        '@react-navigation',
        'react-native-gesture-handler',
        'react-native-reanimated',
        'react-native-screens',
        'react-native-safe-area-context',
        'react-native-vector-icons',
        'react-native-tts',
        'react-native-url-polyfill',
      ].join('|') +
      ')/)',
  ],
};
