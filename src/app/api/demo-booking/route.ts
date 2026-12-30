import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bookingSchema = z.object({
  fullName: z.string().min(2),
  schoolName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  studentBand: z.string().optional(),
  preferredAt: z.string().optional(),
  message: z.string().optional(),
  type: z.enum(["DEMO", "CONTACT"]).default("DEMO"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please fill all required fields" }, { status: 400 });
    }

    const booking = await prisma.demoBooking.create({
      data: {
        fullName: parsed.data.fullName,
        schoolName: parsed.data.schoolName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        studentBand: parsed.data.studentBand || "500-1500",
        preferredAt: parsed.data.preferredAt || null,
        message: parsed.data.message || null,
        type: parsed.data.type,
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    console.error("Demo booking error:", err);
    return NextResponse.json({ error: "Failed to submit request" }, { status: 500 });
  }
}
