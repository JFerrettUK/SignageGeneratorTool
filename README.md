# Contacta Signage Generator Tool

This repository contains two parts:

- The source Vite/React app at the repo root
- A WordPress plugin wrapper in `runthings-contacta-signage-generator-tool/`

The plugin wrapper exposes the app as:

- A shortcode: `[contacta_signage_generator_tool]`
- A WPBakery element: `Signage Generator Tool`

## Main Commands

Install dependencies:

```bash
npm install
```

Run the app locally for frontend development:

```bash
npm run dev
```

Build the WordPress plugin assets only:

```bash
npm run build:plugin
```

Build a ready-to-deploy plugin zip (also builds the WordPress plugin):

First bump the version number in:

  - runthings-contacta-signage-generator-tool/runthings-contacta-signage-generator-tool.php
     - meta snippet at top of file
     - VERSION const in class
  - package.json

```bash
npm run build:release
```

This creates:

```text
build/runthings-contacta-signage-generator-tool.zip
```

## How It Is Structured

- `src/` contains the React app source
- `runthings-contacta-signage-generator-tool/` contains the WordPress plugin files
- `runthings-contacta-signage-generator-tool/assets/` is generated build output
- `build/` contains the final deployment zip

`runthings-contacta-signage-generator-tool/assets/` and `build/` are generated and are ignored by git.

## WordPress Handoff

For a deployment or client handoff:

1. Run `npm run build:release`
2. Take the zip file from `build/`
3. Upload that zip in WordPress as a plugin
4. Use the shortcode or WPBakery element on the target page

## WordPress Development

If you are working on the plugin and want to quickly push the changes live, then you also have the option of doing a build only, and pushing it up via FTP:

1. Run `npm run build:plugin`
2. Use FTP to sync the `./runthings-contacta-signage-generator-tool/` folder up to `./wp-content/plugins/runthings-contacta-signage-generator-tool`

## Notes

- The Vite app stays at repo root on purpose
- The WordPress plugin is a wrapper around the built frontend app
- If plugin assets are missing, rebuild with `npm run build:plugin` or `npm run build:release`
