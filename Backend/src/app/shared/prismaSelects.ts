import { Prisma } from "../../generated/prisma/client";

export const safeUserSelect = {
    id: true,
    name: true,
    email: true,
    image: true,
    universityId: true,
    phone: true,
    department: true,
    designation: true,
    role: true,
} satisfies Prisma.UserSelect;
