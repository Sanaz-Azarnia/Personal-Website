import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    error?: string;
    user: {
      id: string;
      role: string;
      firstname: string;
      lastname: string;
    } & DefaultSession["user"];
  }

  interface User {
    userId: string;
    token: string;
    refreshToken?: string;
    firstname: string;
    lastname: string;
    role: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    userId?: string;
    role?: string;
    firstname?: string;
    lastname?: string;
    error?: string;
  }
}