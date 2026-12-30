import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "edupulse_session";

function getSecretKey() {
  const secret =
    process.env.AUTH_SECRET || "dev-school-ai-super-secret-jwt-key-change-in-production";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
  schoolId: string | null;
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role as Role,
      schoolId: payload.schoolId ? String(payload.schoolId) : null,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function requireAuth(allowedRoles?: Role[]) {
  const session = await getSession();
  if (!session) {
    return { error: "Unauthorized", status: 401 as const, session: null };
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return { error: "Forbidden: insufficient permissions", status: 403 as const, session: null };
  }

  // Verify user still exists and is active
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      schoolId: true,
      isActive: true,
      teacherProfile: { select: { id: true } },
      parentProfile: { select: { id: true } },
      studentProfile: { select: { id: true } },
    },
  });

  if (!user || !user.isActive) {
    return { error: "Account inactive or not found", status: 401 as const, session: null };
  }

  return {
    error: null,
    status: 200 as const,
    session: {
      ...session,
      teacherId: user.teacherProfile?.id ?? null,
      parentId: user.parentProfile?.id ?? null,
      studentId: user.studentProfile?.id ?? null,
    },
  };
}
