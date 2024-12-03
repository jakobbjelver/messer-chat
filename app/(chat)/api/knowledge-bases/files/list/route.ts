import { auth } from "@/app/(auth)/auth";
import { list } from "@vercel/blob";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const knowledgeBaseId = searchParams.get("knowledgeBaseId");

    let session = await auth();

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { user } = session;

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!knowledgeBaseId) {
        return NextResponse.json({ error: 'No knowledge base specified' }, { status: 401 });
    }

    const { blobs } = await list({ prefix: `${user.email}/${knowledgeBaseId}` });

    return NextResponse.json(
        blobs.map((blob) => ({
            ...blob,
            pathname: blob.pathname.replace(`${user.email}/`, ""),
        })),
    );
}