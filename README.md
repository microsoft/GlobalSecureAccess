# Welcome to the Global Secure Access Community Resources Hub

The content on this repo is maintained by the Microsoft Entra Customer Experience Engineering team and is best browsed using the website here:

## [aka.ms/GlobalSecureAccessCommunity](https://aka.ms/GlobalSecureAccessCommunity)

## GitHub Pages workflow permissions

The Pages workflow denies token permissions by default (CWE-250 hardening).
Pull request and main-branch builds receive only `contents: read`, and checkout
does not persist Git credentials. Deployment remains restricted to `main` and
receives only `pages: write` and `id-token: write`.
