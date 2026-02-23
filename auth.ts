import type { NextAuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";
import KeycloakProvider from "next-auth/providers/keycloak";

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length < 2) {
    return null;
  }

  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = payload.padEnd(Math.ceil(payload.length / 4) * 4, "=");
    const decoded = Buffer.from(padded, "base64").toString("utf8");
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function refreshAccessToken(token: JWT) {
  try {
    if (!token.refreshToken || !process.env.KEYCLOAK_ISSUER) {
      throw new Error("Missing refresh token or issuer");
    }

    const issuer = process.env.KEYCLOAK_ISSUER;
    const tokenUrl = `${issuer}/protocol/openid-connect/token`;

    const response = await fetch(tokenUrl, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.KEYCLOAK_CLIENT_ID!,
        client_secret: process.env.KEYCLOAK_CLIENT_SECRET!,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
      }),
      method: "POST",
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      expiresAt: Math.floor(Date.now() / 1000) + refreshedTokens.expires_in,
      idToken: refreshedTokens.id_token,
    };
  } catch (error) {
    console.error("Token refresh error:", error);
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    KeycloakProvider({
      clientId: process.env.KEYCLOAK_CLIENT_ID!,
      clientSecret: process.env.KEYCLOAK_CLIENT_SECRET!,
      issuer: process.env.KEYCLOAK_ISSUER!,
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        const payload = account.access_token
          ? decodeJwtPayload(account.access_token)
          : null;

        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
        token.idToken = account.id_token;
        token.userTyCode = (payload?.userTyCode as string) || token.userTyCode;
        return token;
      }

      if (token.expiresAt && Date.now() < (token.expiresAt as number) * 1000) {
        return token;
      }

      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      if (token.error) {
        throw new Error("Token refresh failed");
      }
      session.accessToken = token.accessToken;
      session.user.id = token.sub;
      session.user.userTyCode = token.userTyCode as string | undefined;
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  events: {
    async signOut({ token }) {
      if (!token?.idToken || !process.env.KEYCLOAK_ISSUER) {
        return;
      }

      const issuer = process.env.KEYCLOAK_ISSUER;
      const logoutUrl = new URL(`${issuer}/protocol/openid-connect/logout`);

      logoutUrl.searchParams.set("id_token_hint", token.idToken as string);

      if (process.env.KEYCLOAK_CLIENT_ID) {
        logoutUrl.searchParams.set("client_id", process.env.KEYCLOAK_CLIENT_ID);
      }

      if (process.env.NEXTAUTH_URL) {
        logoutUrl.searchParams.set(
          "post_logout_redirect_uri",
          `${process.env.NEXTAUTH_URL}/login`,
        );
      }

      try {
        await fetch(logoutUrl.toString());
      } catch {}
    },
  },
};
