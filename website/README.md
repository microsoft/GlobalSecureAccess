# Website

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

### Installation

```
$ npm ci --ignore-scripts
```

### Local Development

```
$ yarn start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

### Build

```
$ npm --ignore-scripts run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

### CI dependency security

The Pages workflow installs locked dependencies with `npm ci --ignore-scripts`
to disable dependency installation hooks. It also uses
`npm --ignore-scripts run build` to run the explicit build script without
automatic `prebuild` or `postbuild` hooks.

These controls reduce the CWE-829 installation-script attack surface. The build
still executes Docusaurus and its plugins, so they do not establish that every
dependency or the generated Pages content is trustworthy. Changes to dependencies
and the lockfile still require review, and closure of the finding requires a new
ScanWorld scan.

### Deployment

Using SSH:

```
$ USE_SSH=true yarn deploy
```

Not using SSH:

```
$ GIT_USER=<Your GitHub username> yarn deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.
