<p align="center">
  <img
    src=".github/assets/form0-icon.svg"
    alt="form0 icon"
    width="100"
  />
</p>

<h1 align="center">form0 React Native + Expo Template</h1>

<p align="center">
  A React Native and Expo starter for building offline-capable, schema-driven mobile forms.
</p>

<p align="center">
  <a href="https://github.com/paqu-io/form0-mobile-tmpl-react-native-expo/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/paqu-io/form0-mobile-tmpl-react-native-expo/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://docs.form0.dev"><img alt="Documentation" src="https://img.shields.io/badge/docs-docs.form0.dev-2563eb"></a>
  <a href="https://form0.dev"><img alt="Website" src="https://img.shields.io/badge/site-form0.dev-0f172a"></a>
  <a href="./LICENSE"><img alt="MIT License" src="https://img.shields.io/github/license/paqu-io/form0-mobile-tmpl-react-native-expo"></a>
</p>

> [!NOTE]
> form0 is in active development and is available to use today. Its schema format and core
> concepts are stable in practice, but releases before 1.0 may include breaking changes. Pin your
> versions and review the release notes when upgrading. A formally stable release is coming.

A maintained React Native and Expo starter for building an offline-capable mobile form application
with [form0-react-native](https://github.com/paqu-io/form0-react-native). It includes example
schemas, native field renderers, theming, supporting images, and on-device SQLite persistence.

## 🚀 Create a project with `form0-cli`

[`form0-cli`](https://github.com/paqu-io/form0-cli) is the canonical way to create a form0 project:

```bash
npm install -g form0-cli
form0
```

Run `init`, choose **Mobile app**, and select the React Native and Expo template. Then enter the
generated directory and start Expo:

```bash
npm install
npm start
```

Use an Expo development build to open the application on a device or emulator. Expo Go remains a
convenient learning and evaluation client when a compatible SDK build is available for your target
platform, but development builds are the recommended environment for production-oriented work.

You can also create a repository from this starter with GitHub's **Use this template** button. The
CLI remains the recommended route because it guides project selection and local setup.

## What is included

- Expo and React Native
- form0-core and form0-react-native
- Platform-native default field renderers
- Light, dark, and system theme support
- Example form selection and rendering screens
- Generated supporting-image registry
- Offline-first storage with `expo-sqlite`
- Photo and video capture with `expo-image-picker`
- The building plan in 3D with `expo-gl`
- form0-cli application-server integration

## Project layout

```text
.
├── app.json
├── form0.config.js       # theme, schemas, storage, and dev-server integration
├── assets/               # app icons and supporting images
├── scripts/              # supporting-image registry generation
└── src/
    ├── components/       # application and form components
    ├── forms/            # form schemas
    ├── pages/            # home and form screens
    └── supporting-images/
```

## Configure form0

Edit `form0.config.js` to control the application theme, form behavior, supporting images, local
storage, and the Expo development server. Keep environment-specific public URLs in `.env.local`,
which is ignored by Git.

To add a supporting image:

1. Place the asset in `assets/supporting-images`.
2. Run `npm run generate-images`.
3. Commit the asset and the regenerated registry under `src/supporting-images`.

The start scripts generate the registry automatically before launching Expo.

## Expo app development server

`form0 serve --app` reads the Expo app-server configuration from `form0.config.js`. The template
defaults to LAN hosting. To advertise the server through a tunnel, add a public URL locally:

```dotenv
FORM0_APP_PUBLIC_URL=https://your-assigned-name.ngrok-free.app
```

Start the tunnel separately, then run `form0 serve --app`. For a one-off override:

```bash
form0 serve --app --public-url https://your-assigned-name.ngrok-free.app
```

Expo clients must be able to reach the manifest, JavaScript bundle, assets, and WebSocket endpoint
without a browser interstitial or access challenge. A stable development domain is therefore
preferable to a tunnel that inserts an HTML warning page.

## Local SQLite storage

Offline-first local persistence is enabled by default through `expo-sqlite`:

- Database name: `form0.db`
- Main table: `form0_submissions`
- Storage location: the platform-specific application sandbox

Change these values or disable local persistence in `form0.config.js`. Treat exported database
files as sensitive user data and define application-appropriate retention and synchronization
rules before production use.

## Photos and videos

`PhotoField` and `VideoField` take photos and videos with the camera or choose them from the
library, through `src/lib/media-picker.js` (`expo-image-picker`), which `Form0Form` passes to
`FormRenderer` as `mediaPicker`. Picked files are copied into the app's documents folder under
`form0-media/`, because the picker's own copies are temporary, and records store their local
`file://` URL with `upload_status: 'local'`. Nothing is uploaded: send the files to your backend
when you sync records. Removing an item from a record does not delete its file.

The permission messages for development and store builds are set in `app.json`; Expo Go uses its
own.

## The building plan in 3D

`Form0Form` passes `expo-gl`'s `GLView` to `FormRenderer` as `buildingPlanGLView`, which draws the
plan's 3D view. An app without building plans can leave out both the prop and the package.

## Connector behavior

Node.js connector packages such as `form0-connector-pg` and `form0-connector-sqlite` are not React
Native modules. `form0-cli` detects React Native and Expo projects and blocks installing those
packages into this template. Use the built-in `expo-sqlite` storage locally and connect to remote
services through an application API designed for mobile clients.

## Available scripts

- `npm start` — generate supporting-image metadata and start Expo.
- `npm run android` — start Expo and open Android.
- `npm run ios` — start Expo and open iOS.
- `npm run web` — start the Expo web target.
- `npm run generate-images` — regenerate the supporting-image registry.

## ✅ Requirements

- Expo SDK 58, React Native 0.88 and React 19.3 (versions are coordinated in the lockfile)
- A supported Node.js 22 (22.13+) or 24 (24.3+) release
- Android 7 or newer, or iOS 16.4 or newer
- Xcode 26.4 or newer for local iOS builds
- A supported Expo development environment; use a development build for production-oriented work

Expo Go must match SDK 58. For Expo's built-in tunnel, run `npx expo login` locally, then
`npm start -- --tunnel`. SDK 58 uses an Expo-account tunnel by default. The legacy ngrok provider
remains available through `npm start -- --tunnel ngrok` with `@expo/ngrok` installed. This is
separate from the public URL configured for `form0 serve --app`.

## 📚 Documentation

- [form0 quickstart](https://docs.form0.dev/getting-started/quickstart)
- [Starter apps overview](https://docs.form0.dev/starter-apps/overview)
- [Create and run the React Native and Expo starter](https://docs.form0.dev/starter-apps/react-native-expo/create-run)
- [React Native and Expo project structure and configuration](https://docs.form0.dev/starter-apps/react-native-expo/project-structure-configuration)
- [Local storage and submissions](https://docs.form0.dev/starter-apps/react-native-expo/local-storage-submissions)
- [React Native binding documentation](https://docs.form0.dev/bindings/react-native/install-render)
- [Full form0 documentation](https://docs.form0.dev)
- [form0-react-native](https://github.com/paqu-io/form0-react-native)
- [form0-core](https://github.com/paqu-io/form0-core)

## 🔒 Security

Schema expressions are evaluated by `form0-core`. Only use schemas from trusted authors and review
the [form0-core security policy](https://github.com/paqu-io/form0-core/blob/main/SECURITY.md).
Report vulnerabilities according to this repository's [security policy](./SECURITY.md).

## 🤝 Support and contributing

See [SUPPORT.md](https://github.com/paqu-io/form0-mobile-tmpl-react-native-expo/blob/main/SUPPORT.md) for help and
[CONTRIBUTING.md](https://github.com/paqu-io/form0-mobile-tmpl-react-native-expo/blob/main/CONTRIBUTING.md) to contribute.

If you find form0 ecosystem useful, a ⭐ on GitHub or a mention
in your project would be greatly appreciated.
It helps others discover the project!

## 📄 License

[MIT](./LICENSE)

## Record lifecycle and saving

The starter's demonstration routes explicitly open new records. When adapting the common
Form0Form wrapper for a saved record, pass `recordKind="existing"`; prefilled values alone do not
select the lifecycle. Existing engineOptions are preserved. The current bindings default lifecycle
and supported input focus/blur/click on; use explicit lifecycle:false or fieldInteractions:[] for
an opt-out. Upgrade the binding and its required core dependency together.

Submission logs remain host-owned. Successful callbacks acknowledge the intended persistence;
failed writes must reject, keeping editor work available for retry. The web starter reports full
and partial connector failures; the mobile starter propagates SQLite failures before invoking the
host's success callback. Adding retention or durable drafts to a production host also requires
persisting/restoring the matching freshness companion outside saved record values.

## Starter schema review

The starter includes **Nature Observation** (simple), **Equipment Checkout** (intermediate), and **Building Condition Survey** (advanced). These schemas are identical between web and mobile. See the [manual walkthrough](docs/starter-schema-review.md) for field interactions, event alerts, contact copying, and validation examples.

Original schemas and their assets remain under `archive/starter-schemas/2026-10-31/` for reference and are excluded from npm packages and CLI-generated projects.

## BuildingPlan units and language

Set `schema.form.measurement_system` to `si` (default) or `imperial`. System lengths display
in metres/feet and wall/plaster thicknesses in millimetres/inches; canonical system answers
and geometry remain in metres.

Pass your application's current language directly to the wrapper:

```jsx
<Form0Form schema={schema} locale={applicationLanguage} />
```

The `locale` prop is dynamic: EN/FR/IT/ES system labels, descriptions and preset choice display
labels update while open drafts and engine sessions remain active. Regional variants are accepted;
unsupported languages use English. Choice values and existing saved label snapshots stay stable.
Custom authored labels retain their authored text. Plaster properties are collected per wall face;
plaster drawing is deferred.
