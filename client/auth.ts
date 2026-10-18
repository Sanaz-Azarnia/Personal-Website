import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { JWT } from "next-auth/jwt";
import type { User } from "next-auth";

 
const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
const REFRESH_BUFFER_MS = 60 * 1000;

let refreshPromise: Promise<JWT> | null = null;

async function refreshAccessToken(token: JWT): Promise<JWT> {
  if (refreshPromise) {
    console.log("[Auth] Refresh already in progress, waiting...");
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      console.log("[Auth] refresh token present?", !!token.refreshToken);
      console.log("[Auth] Refreshing access token...");

      const res = await fetch(`${process.env.BACKEND_URL}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: token.refreshToken }),
      });

      console.log("[Auth] refresh response status:", res.status);

      if (!res.ok) {
        const errorText = await res.text();
        console.error("[Auth] Refresh failed:", errorText);
        return { ...token, error: "RefreshAccessTokenError" as const };
      }

      const data = await res.json();
      console.log("[Auth] refresh response body:", data);
      console.log("[Auth] Token refreshed ✓");

      return {
        ...token,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken ?? token.refreshToken,
        accessTokenExpires: Date.now() + ACCESS_TOKEN_TTL_MS,
        error: undefined,
      };
    } catch (error) {
      console.error("[Auth] Refresh exception:", error);
      return { ...token, error: "RefreshAccessTokenError" as const };
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<User | null> {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          const res = await fetch(`${process.env.BACKEND_URL}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          if (!res.ok) {
            console.error("[Login] failed:", res.status, await res.text());
            return null;
          }

          const user = await res.json();
          console.log("[Auth][login] backend response keys:", Object.keys(user));
          console.log("[Auth][login] refreshToken exists?", !!user.refreshToken);

          return {
            id: user.userId.toString(),
            userId: user.userId,
            token: user.accessToken,
            refreshToken: user.refreshToken,
            firstname: user.firstName ?? "",
            lastname: user.lastName ?? "",
            role: user.role,
            email: user.email,
          } as User;
        } catch (error) {
          console.error("[Login] exception:", error);
          return null;
        }
      },
    }),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    async jwt({ token, user }): Promise<JWT> {
      if (user) {
        const u = user as User;
        return {
          ...token,
          accessToken: u.token,
          refreshToken: u.refreshToken,
          userId: u.userId,
          role: u.role,
          firstname: u.firstname,
          lastname: u.lastname,
          email: u.email,
          accessTokenExpires: Date.now() + ACCESS_TOKEN_TTL_MS,
          error: undefined,
        };
      }

      if (token.error === "RefreshAccessTokenError") {
        return token;
      }

      if (!token.accessToken) {
        return token;
      }

      if (
        token.accessTokenExpires &&
        Date.now() < token.accessTokenExpires - REFRESH_BUFFER_MS
      ) {
        return token;
      }

      if (!token.refreshToken) {
        return { ...token, error: "RefreshAccessTokenError" };
      }

      return await refreshAccessToken(token);
    },

    async session({ session, token }) {
      if (token.userId) session.user.id = token.userId;
      if (token.firstname) session.user.firstname = token.firstname;
      if (token.lastname) session.user.lastname = token.lastname;
      if (token.role) session.user.role = token.role;
      if (token.email) session.user.email = token.email;
      if (token.accessToken) session.accessToken = token.accessToken;
      if (token.error) session.error = token.error;
      return session;
    },
  },
});