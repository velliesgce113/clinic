import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";

export const config = {
    api: {
        bodyParser: false,
        sizeLimit: "10mb",
    },
};

const s3 = new S3Client({
    region: process.env.AWS_REGION!,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
});

export async function POST(req: Request) {
    try {
        console.log("UPLOADING...");

        console.log({
            AWS_REGION: process.env.AWS_REGION,
            AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
            AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
            AWS_S3_BUCKET: process.env.AWS_S3_BUCKET,
        });

        const form = await req.formData();
        const file = form.get("file") as File;

        if (!file)
            return NextResponse.json({ error: "No file" }, { status: 400 });

        const buffer = Buffer.from(await file.arrayBuffer());
        const fileName = `${randomUUID()}-${file.name}`;
        try {
            await s3.send(
                new PutObjectCommand({
                    Bucket: process.env.AWS_S3_BUCKET!,
                    Key: fileName,
                    Body: buffer,
                    ContentType: file.type,
                })
            );

        } catch (error) {

            console.log({ error });
        }

        const url = `https://${process.env.AWS_S3_BUCKET}.s3.amazonaws.com/${fileName}`;

        return NextResponse.json({ url });
    } catch (error) {
        console.error("Upload Error:", error);
        return NextResponse.json({ error: "Upload failed" }, { status: 500 });
    }
}
