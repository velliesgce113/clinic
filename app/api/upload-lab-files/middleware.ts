import { NextResponse } from "next/server";

export const config = {
    matcher: "/api/upload-lab-files",
};

export function middleware(request: Request) {
    return NextResponse.next({
        request: {
            body: {
                sizeLimit: "10mb", // allow 10MB uploads
            },
        },
    });
}
