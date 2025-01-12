import { auth } from "@/app/(auth)/auth";
import { DEFAULT_EMBEDDING_NAME } from "@/lib/ai/models";
import { insertChunks } from "@/lib/db/queries";
import { Chunk } from "@/lib/db/schema";
import { getPdfContentFromUrl, sanitizeContent } from "@/lib/utils/pdf";
import { google } from "@ai-sdk/google";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { put, PutBlobResult } from "@vercel/blob";
import { Embedding, embedMany } from "ai";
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

      console.log("Chunks: ", chunkedContent.length)

      // Function to split an array into smaller batches
      function splitIntoBatches(array: Array<Record<string, any>>, batchSize: number) {
        const batches = [];
        for (let i = 0; i < array.length; i += batchSize) {
          batches.push(array.slice(i, i + batchSize));
        }
        return batches;
      }

      // Split chunkedContent into batches of 100
      const batches = splitIntoBatches(chunkedContent, 100);

      // Array to hold all embeddings
      const allEmbeddings: Embedding[] = [];

      // Process each batch
      for (const batch of batches) {
        const { embeddings } = await embedMany({
          model: google.textEmbeddingModel(DEFAULT_EMBEDDING_NAME),
          values: batch.map((chunk) => chunk.pageContent),
        });
        allEmbeddings.push(...embeddings); // Collect all embeddings
      }

      // Now allEmbeddings contains the embeddings for all chunks

      await insertChunks({
        chunks: chunkedContent.map((chunk, i) => ({
          id: `${user.email}/${knowledgeBaseId}/${filename}/${i}`,
          knowledgeBaseId: knowledgeBaseId,
          filePath: `${user.email}/${knowledgeBaseId}/${filename}`,
          content: sanitizeContent(chunk.pageContent), // Sanitize here
          embedding: allEmbeddings[i],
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