This is a [Next.js](https://nextjs.org) project with Keycloak authentication using Auth.js (`next-auth`).

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create `/.env.local` with your Keycloak configuration:

```bash
AUTH_SECRET=replace-with-a-long-random-string
AUTH_KEYCLOAK_ID=your-client-id
AUTH_KEYCLOAK_SECRET=your-client-secret
AUTH_KEYCLOAK_ISSUER=http://localhost:8080/realms/your-realm
```

3. In Keycloak, set your client redirect URI to:

```text
http://localhost:4000/api/auth/callback/keycloak
```

4. Run the app:

```bash
npm run dev
```

Open [http://localhost:4000](http://localhost:4000) and use the **Sign in with Keycloak** button.

## Notes

- Auth endpoints are handled by [app/api/auth/[...nextauth]/route.ts](app/api/auth/[...nextauth]/route.ts).
- Auth configuration is in [auth.ts](auth.ts).

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# itsm-web1
