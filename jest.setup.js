/* global jest */
// Reanimated's Jest setup asks Worklets for the UI runtime, which the web build used under Jest
// does not provide. Returning undefined keeps the rest of the mock working.
jest.mock('react-native-worklets', () => {
  const actual = jest.requireActual('react-native-worklets');
  return { ...actual, getUIRuntimeHolder: () => undefined };
});
// Skia needs a native module under Jest. Components render as Views and runtime effects
// compile to a plain object, unless the source asks to fail.
jest.mock('@shopify/react-native-skia', () => {
  const { View } = jest.requireActual('react-native');
  return new Proxy(
    {
      Skia: {
        RuntimeEffect: {
          Make: (source) => (source.includes('FAIL') ? null : { source }),
        },
      },
    },
    { get: (target, prop) => (prop in target ? target[prop] : View) }
  );
});
require('react-native-reanimated').setUpTests();
