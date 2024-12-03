import { auth } from "@/app/(auth)/auth";
import { deleteChunksByFilePaths } from "@/lib/db/queries";
import { head, del } from "@vercel/blob";
import { NextResponse } from "next/server";

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);

  let session = await auth();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { user } = session;

  if (!user || !user.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (request.body === null) {
    return NextResponse.json({ error: 'Request is empty' }, { status: 400 });
  }

  const fileUrlsString = searchParams.get("fileUrls") || '';
  const fileUrls = JSON.parse(fileUrlsString) as string[]

  if (fileUrls === null) {
    return NextResponse.json({ error: 'File URL or knowledge base ID not provided' }, { status: 400 });
  }

  const headPromises = fileUrls.map((url) => head(url))

  const pathnames = (await Promise.all(headPromises)).map((head) => head.pathname)

  const allStartWithEmail = pathnames.every(pathname => pathname.startsWith(user.email!));

  if (!allStartWithEmail) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await del(fileUrls);
  await deleteChunksByFilePaths({ filePaths: pathnames });

  return NextResponse.json({});
}