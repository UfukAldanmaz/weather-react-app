# Weather Forecast App

Live website: https://ufukaldanmaz.github.io/weather-react-app/

![Weather forecast](https://user-images.githubusercontent.com/61687476/161771001-b3eb9540-018e-41e0-add2-f4622c788296.png)

React 17 weather app built with Vite. Tests run with Vitest and React Testing Library.

## Requirements

Use Node.js 26 LTS (with npm), or a supported Node.js version matching `engines.node` in `package.json`.

Install the locked dependencies:

```sh
npm ci
```

On Windows PowerShell, use `npm.cmd` if `npm` resolves to a blocked PowerShell script.

## Development

Copy `.env.example` to `.env.local` and set your OpenWeather API key:

```dotenv
VITE_OPENWEATHER_API_KEY=your_api_key
```

The app uses OpenWeather's [One Call API daily timeline](https://openweathermap.org/api/one-call-4), endpoint `/data/4.0/onecall/timeline/1day`. Your account needs an active One Call API subscription; a regular free API key alone does not grant access to this product. Check the [OpenWeather FAQ](https://openweathermap.org/faq) for activation and account access details.

Restart the development server after changing `.env.local`. Missing credentials and rejected requests are displayed as messages without crashing the app.

For a production build or `npm run deploy`, set the same environment variable before building. Vite embeds `VITE_` variables in the browser bundle: `.env.local` keeps the key out of Git, but does not make it secret from visitors. Use a backend proxy if the key must remain private.

```sh
npm start
```

Open http://localhost:3000/weather-react-app/. `npm run dev` starts the same Vite server.
JSX components use the `.jsx` extension. Files in `public/` are served as static assets.

## Tests

```sh
npm test
```

Runs the tests once. Use `npm run test:watch` for watch mode. Tests mock weather API calls and do not require network access.

## Build and preview

```sh
npm run build
npm run preview
```

The production output is written to `build/`. Preview it at http://localhost:4173/weather-react-app/.

`vite.config.mjs` sets the base URL to `/weather-react-app/` for GitHub Pages. Update `base` there if the repository name or hosting path changes; Vite does not read the `homepage` field.

## Publish to GitHub Pages

```sh
npm run deploy
```

This builds the app and publishes `build/` to the `gh-pages` branch using the existing `gh-pages` command. Configure GitHub Pages to serve that branch at its root. Git must be installed, with credentials that can push to the repository.

## Dependency security

```sh
npm audit
```

Create React App (`react-scripts`) and its Webpack/Jest dependency chain have been replaced with Vite and Vitest. The former `npm run eject` command is no longer needed; the build configuration is in `vite.config.mjs`.
