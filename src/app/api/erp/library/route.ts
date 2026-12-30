import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const where = auth.session.schoolId ? { schoolId: auth.session.schoolId } : {};

  const [books, issues, inventory, vendors] = await Promise.all([
    prisma.libraryBook.findMany({ where, orderBy: { title: "asc" } }),
    prisma.bookIssue.findMany({
      where: { book: where },
      include: {
        book: { select: { title: true, isbn: true } },
        student: { select: { name: true } },
      },
      orderBy: { issuedAt: "desc" },
    }),
    prisma.inventoryItem.findMany({ where, orderBy: { name: "asc" } }),
    prisma.vendor.findMany({ where, orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ books, issues, inventory, vendors });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school context" }, { status: 400 });

  const body = await req.json();
  if (body.type === "BOOK") {
    const copies = Number(body.totalCopies || 5);
    const book = await prisma.libraryBook.create({
      data: {
        schoolId,
        title: body.title,
        author: body.author,
        isbn: body.isbn,
        category: body.category || "General",
        totalCopies: copies,
        availableCopies: copies,
      },
    });
    return NextResponse.json({ book }, { status: 201 });
  }

  if (body.type === "ISSUE") {
    const issue = await prisma.bookIssue.create({
      data: {
        bookId: body.bookId,
        studentId: body.studentId,
        dueDate: new Date(Date.now() + 14 * 86400000),
      },
    });
    await prisma.libraryBook.update({
      where: { id: body.bookId },
      data: { availableCopies: { decrement: 1 } },
    });
    return NextResponse.json({ issue }, { status: 201 });
  }

  if (body.type === "INVENTORY") {
    const item = await prisma.inventoryItem.create({
      data: {
        schoolId,
        name: body.name,
        category: body.category || "General",
        quantity: Number(body.quantity || 1),
        unit: body.unit || "pcs",
        minStock: Number(body.minStock || 5),
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid library/inventory action" }, { status: 400 });
}
