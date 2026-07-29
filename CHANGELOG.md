# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

### Changed

### Fixed

### Removed

## [0.2.0] - 2026-07-29

### Changed
- `--help` now lists each command's own options under `Options:`, above a
  dedicated `Global Options:` heading (`--profile`, `--help`, `--version`),
  instead of interleaving global and local flags. Positionals remain first.

### Added
- Regression test (`tests/help-ordering.test.js`) asserting the help heading
  order across command shapes.

## [0.1.0] - 2026-07-28

### Added
- Initial release of the highlyreco CLI (`@highlyreco/cli`) — command-line
  client for the highlyreco API.
- `config profiles` commands: `add`, `list`, `current`, `use`, `remove`,
  `refresh` for managing named credential profiles.
- `reviews` commands: `list`, `get`, `create`, `update`, `delete`, `upvote`,
  `bookmark`.
- `users` commands: `list`, `get`, `reviews`.
- `whoami` to show the account the current key belongs to.
- `--profile` global override, `--json` output on read commands, and pagination
  options on list commands.
