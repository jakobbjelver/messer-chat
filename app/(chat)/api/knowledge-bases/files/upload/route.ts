import { auth } from "@/app/(auth)/auth";
import { DEFAULT_EMBEDDING_NAME } from "@/lib/ai/models";
import { insertChunks } from "@/lib/db/queries";
import { Chunk } from "@/lib/db/schema";
import { getPdfContentFromUrl, sanitizeContent } from "@/lib/utils/pdf";
import { google } from "@ai-sdk/google";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { put, PutBlobResult } from "@vercel/blob";
import { embedMany } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";

// Use Blob instead of File since File is not available in Node.js environment
const FileSchema = z.object({
  file: z
    .instanceof(Blob)
    .refine((file) => file.size <= 10 * 1024 * 1024, {
      message: 'File size should be less than 10MB',
    })
    // Update the file type based on the kind of files you want to accept
    .refine((file) => ['application/pdf'].includes(file.type), {
      message: 'File type should be PNG',
    }),
});

export async function POST(request: Request) {

  try {
    const { searchParams } = new URL(request.url);
    const knowledgeBaseId = searchParams.get("knowledgeBaseId") as string | null;

    let session = await auth();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { user } = session;

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (knowledgeBaseId === null) {
      return NextResponse.json({ error: 'Request body or knowledge base ID is null' }, { status: 401 });
    }

    let data: PutBlobResult;
    let filename: string;

    try {
      const formData = await request.formData();
      const file = formData.get('file') as Blob;
      filename = (formData.get('file') as File).name; // Correctly get filename

      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }

      const validatedFile = FileSchema.safeParse({ file });

      if (!validatedFile.success) {
        const errorMessage = validatedFile.error.errors
          .map((error) => error.message)
          .join(', ');

        return NextResponse.json({ error: errorMessage }, { status: 400 });
      }

      const fileBuffer = await file.arrayBuffer();

      try {
        data = await put(`${user.email}/${knowledgeBaseId}/${filename}`, fileBuffer, {
          access: "public",
        });


      } catch (error) {
        console.error("Error uploading blob", error)
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
      }
    } catch (error) {
      console.error("Error processing request", error)
      return NextResponse.json(
        { error: 'Failed to process request' },
        { status: 500 },
      );
    }

    try {

      const content = await getPdfContentFromUrl(data.downloadUrl);
      const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
      });
      const chunkedContent = await textSplitter.createDocuments([content]);

      const { embeddings } = await embedMany({
        model: google.textEmbeddingModel(DEFAULT_EMBEDDING_NAME),
        values: chunkedContent.map((chunk) => chunk.pageContent),
      });

      await insertChunks({
        chunks: chunkedContent.map((chunk, i) => ({
          id: `${user.email}/${knowledgeBaseId}/${filename}/${i}`,
          knowledgeBaseId: knowledgeBaseId,
          filePath: `${user.email}/${knowledgeBaseId}/${filename}`,
          content: sanitizeContent(chunk.pageContent), // Sanitize here
          embedding: embeddings[i],
        })) as Chunk[],
      });

    } catch (error) {
      console.error("Failed to chunk file: ", error)
      return NextResponse.json(
        { error: 'Failed to chunk file' },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to upload file: ", error)
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });

  }

}