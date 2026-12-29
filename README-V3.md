# IQ Scanner V3

V3 adds a testable M1 strategy and paper-accounting engine to the existing Android WebView scanner.

## Data and execution

The app's existing data source is Deriv's public WebSocket market feed. It is not IQ Option data and can differ from quotes or candle boundaries shown by other providers. The app does not authenticate to IQ Option, submit broker orders, or support an authorized broker demo API. Treat all calculated signals as experimental. No passwords or broker credentials are used.

## Engine

`engine.js` provides:
- Previous-candle direction signals, configurable doji handling, normal/flipped direction, candle-open timing checks, duplicate keys, and missed-entry status.
- The existing EMA/RSI/Momentum scanner, with adjustable periods and direction flip.
- Binary simulated recovery sizing and Forex simulated lot sizing with limits.
- Independent binary and Forex loss ledgers. Unresolved outcomes do not change accounting.

The Android UI remains the original manual, single-asset scanner. Continuous automatic scanning, trade history/dashboard controls, in-app recovery settings, simulated settlement, and Forex execution are not yet connected to this engine. No real execution is available.

## Verification and APK

Run engine tests with `node tests/engine.test.js`. GitHub Actions runs these tests and builds a debug APK, then uploads an artifact named `IQ-Scanner-V3-APK` on workflow completion. Install only a successful workflow artifact; download the artifact from the Actions run, unzip it, then install the APK on an Android device. Android may ask you to allow installation from the browser or file manager.

Debug APKs are unsigned for release distribution and should be used for testing. No performance or profitability claim is made.
