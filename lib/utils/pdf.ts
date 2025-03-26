import pdf from "pdf-parse";

export async function getPdfContentFromUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.statusText}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const data = await pdf(buffer, {
      // Options to handle problematic PDFs better
      max: 0, // No page limit
    });
    
    return data.text || '';
  } catch (error: any) {
    console.error("Error parsing PDF:", error);
    throw new Error(`Failed to extract PDF content: ${error.message}`);
  }
}

export async function getTextContentFromUrl(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch text file: ${response.statusText}`);
  }
  return await response.text();
}

export function sanitizeContent(content: string): string {
  if (!content) return '';
  
  // More robust content sanitization
  return content
    .replace(/\0/g, '') // Remove null bytes
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '') // Remove control characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim(); // Remove leading/trailing whitespace
}