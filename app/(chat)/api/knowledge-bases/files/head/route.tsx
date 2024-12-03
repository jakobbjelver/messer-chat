import { auth } from "@/app/(auth)/auth";
import { head, list } from "@vercel/blob";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const fileUrlsString = searchParams.get("fileUrls");

    console.log("fileUrlsString", fileUrlsString)

    let session = await auth();

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { user } = session;

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!fileUrlsString) {
        return NextResponse.json({ error: 'No file urls specified' }, { status: 401 });
    }

    const fileUrls = JSON.parse(fileUrlsString) as string[]

    const headPromises = fileUrls.map(url => head(url))

    const blobDetails = await Promise.all(headPromises)

    return NextResponse.json(
        blobDetails
    );
}