
# UT-VL Mobile Engineering Instructions

This is a production-focused Expo / React Native application.

Prioritize mobile-first architecture, performance, accessibility, security, maintainability, and cross-platform compatibility (Android, iOS, and Web).

Do not introduce unnecessary dependencies, duplicate functionality, disconnected code, or speculative architecture changes.

## 1. Expo SDK and Documentation

Expo changes APIs and compatibility across SDK releases.

Before writing or modifying code involving Expo, EAS, React Native, or native modules:

1. Inspect `mobile/package.json` and identify the installed Expo SDK major version.
2. Check the project's package manager using its lockfile.
3. Read the matching versioned Expo documentation:
   `https://docs.expo.dev/versions/v<major>.0.0/`
4. For additional documentation, consult:
   `https://docs.expo.dev/llms.txt`
5. Follow the relevant official documentation and verify API compatibility.

Never assume an API exists based only on previous knowledge.

## 2. Package Management

Use the package manager already established by the project.

- `bun.lock` or `bun.lockb`: Bun.
- `package-lock.json`: npm.
- `yarn.lock`: Yarn.
- `pnpm-lock.yaml`: pnpm.

For Expo dependencies, always use Expo's compatibility-aware installer.

Examples:

```bash
npx expo install <package>
```

For Bun projects:

```bash
bunx expo install <package>
```

Do not introduce a second package manager.

## 3. Development and Validation

Use the appropriate commands for the project's package manager.

```bash
npx expo start
npx expo lint
npx tsc --noEmit
npx expo-doctor
```

For Bun projects, use the corresponding `bunx` commands.

Before declaring a task complete:

- Run lint.
- Run TypeScript checks.
- Run Expo Doctor.
- Resolve errors introduced by the changes.
- Check platform compatibility.
- Verify that existing functionality remains intact.

Never claim a build or test passed unless it was actually executed successfully.

## 4. Navigation and Routing

Use Expo Router consistently.

- Routes belong inside `mobile/src/app/`.
- `_layout.tsx` defines navigation layouts.
- Components, hooks, services, and utilities belong outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.

Do not create competing navigation systems or duplicate routes.

Preserve existing route names unless a migration is explicitly planned.

Documentation:
https://docs.expo.dev/router/introduction.md

## 5. Native Application Architecture

Use Continuous Native Generation (CNG).

If `ios/` and `android/` directories are absent, do not create them manually.

Configure native behavior through:

- `app.json` or `app.config.ts`
- Expo config plugins
- Supported Expo APIs

After installing a native dependency, determine whether a new development build is required.

Expo Go does not contain every native module.

## 6. EAS Build and Deployment

Use EAS for cloud builds, signing, and submission.

For npm projects:

```bash
npx eas-cli@latest build
npx eas-cli@latest submit
npx eas-cli@latest update
```

For Bun projects:

```bash
bunx eas-cli build
bunx eas-cli submit
bunx eas-cli update
```

Use the appropriate build profiles from `eas.json`.

Do not claim an application is production-ready merely because a development build succeeds.

Documentation:
https://docs.expo.dev/eas/index.md

## 7. Security

- Never expose Supabase service-role keys in client-side code.
- Never commit secrets or private API keys.
- Use environment-specific configuration.
- Keep authentication and session handling secure.
- Validate user input.
- Apply appropriate database access controls and Row Level Security.
- Never treat client-side authorization as sufficient security.

## 8. Code Modification Rules

Before modifying an existing file:

1. Understand its current purpose.
2. Inspect its imports and dependencies.
3. Check where the component or function is used.
4. Preserve existing working functionality.
5. Modify only what the task requires.

Avoid:

- Unnecessary full-file rewrites.
- Duplicate Supabase clients.
- Unnecessary packages.
- Breaking existing navigation.
- Hardcoded credentials.
- Unverified API usage.
- Claiming untested code works.

When replacing a file, provide its complete replacement and explain the important changes.

## 9. Engineering Standard

UT-VL is intended to be a substantial, production-grade platform.

Prioritize:

- Reliable architecture.
- Scalable backend integration.
- Maintainable components.
- Efficient rendering.
- Secure authentication.
- Consistent Android, iOS, and Web behavior.
- Thorough testing.
- Clear separation of responsibilities.

Build real application functionality, not disconnected demonstrations.
