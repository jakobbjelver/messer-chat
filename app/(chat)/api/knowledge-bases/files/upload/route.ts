import { auth } from "@/app/(auth)/auth";
import { DEFAULT_EMBEDDING_NAME } from "@/lib/ai/models";
import { insertChunks } from "@/lib/db/queries";
import { Chunk } from "@/lib/db/schema";
import { getPdfContentFromUrl, getTextContentFromUrl, sanitizeContent } from "@/lib/utils/pdf";
import { google } from "@ai-sdk/google";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { put, PutBlobResult } from "@vercel/blob";
import { Embedding, embedMany } from "ai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const knowledgeBaseId = searchParams.get("knowledgeBaseId") as string | null;

    let session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { user } = session;

    if (!knowledgeBaseId) {
      return NextResponse.json({ error: 'Knowledge base ID is required' }, { status: 400 });
    }

    // Process the uploaded file
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate file size and type directly
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size should be less than 50MB' }, { status: 400 });
    }

    if (!['application/pdf', 'text/plain'].includes(file.type)) {
      return NextResponse.json({ error: 'File type should be PDF or TXT' }, { status: 400 });
    }

    const fileBuffer = await file.arrayBuffer();
    let data: PutBlobResult;

    try {
      data = await put(`${user.email}/${knowledgeBaseId}/${file.name}`, fileBuffer, {
        access: "public",
      });
    } catch (error) {
      console.error("Error uploading blob", error);
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }

    // Process the content after successful upload
    try {
      let content: string;

      if (file.type === 'application/pdf') {
        content = await getPdfContentFromUrl(data.downloadUrl);
      } else if (file.type === 'text/plain') {
        content = await getTextContentFromUrl(data.downloadUrl);
      } else {
        throw new Error('Unsupported file type');
      }
      
      // Process in smaller chunks to avoid memory issues
      const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200, // Add some overlap for better context
      });
      const chunkedContent = await textSplitter.createDocuments([content]);

      console.log("Processing", chunkedContent.length, "chunks");

      // Process batches of 50 for better performance
      const BATCH_SIZE = 50;
      const batches = [];
      for (let i = 0; i < chunkedContent.length; i += BATCH_SIZE) {
        batches.push(chunkedContent.slice(i, i + BATCH_SIZE));
      }

      // Process each batch and collect embeddings
      const allChunks: Chunk[] = [];
      
      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        console.log(`Processing batch ${i+1}/${batches.length} (${batch.length} chunks)`);
        
        const { embeddings } = await embedMany({
          model: google.textEmbeddingModel(DEFAULT_EMBEDDING_NAME),
          values: batch.map(chunk => chunk.pageContent),
        });
        
        // Create chunks with embeddings
        const batchChunks = batch.map((chunk, j) => ({
          id: `${user.email}/${knowledgeBaseId}/${file.name}/${i * BATCH_SIZE + j}`,
          knowledgeBaseId: knowledgeBaseId,
          filePath: `${user.email}/${knowledgeBaseId}/${file.name}`,
          content: sanitizeContent(chunk.pageContent),
          embedding: embeddings[j],
        })) as Chunk[];
        
        allChunks.push(...batchChunks);
      }

      // Insert all chunks at once
      await insertChunks({ chunks: allChunks });
      console.log("Successfully processed and inserted", allChunks.length, "chunks");

    } catch (error) {
      console.error("Failed to process file content:", error);
      // We still return the blob data since the upload succeeded
      // The frontend can show a warning that processing failed but the file was uploaded
      return NextResponse.json({
        ...data,
        warning: 'File was uploaded but content processing failed'
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to upload file:", error);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}
