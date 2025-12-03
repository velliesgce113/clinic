import { NextResponse } from "next/server";
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
    region: process.env.AWS_REGION!,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    }
});

// 🔥 Extract key from ANY S3 URL pattern
function extractKey(url: string) {
    const match = url.match(/https?:\/\/[^/]+\/(.+)/);
    return match ? match[1] : null;
}

export async function POST(req: Request) {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ success: false });

    const bucket = process.env.AWS_S3_BUCKET!;
    const key = extractKey(url);

    if (!key) {
        return NextResponse.json({ success: false, message: "Invalid URL" });
    }

    console.log("Deleting:", { bucket, key });

    try {
        await s3.send(
            new DeleteObjectCommand({
                Bucket: bucket,
                Key: key,
            })
        );

        return NextResponse.json({ success: true });

    } catch (error) {
        console.log("Delete error:", error);
        return NextResponse.json({ success: false, message: "Delete failed" });
    }
}
