// app/api/has-new-deploy/route.ts
import { NextApiRequest, NextApiResponse } from "next";
import { APIRoute } from "next-deploy-notifications/api";

export async function GET(request: any) {
  // Create mock req/res objects that mimic the Pages Router format
  const mockReq = {} as NextApiRequest;
  
  let responseBody;
  let statusCode = 200;
  
  const mockRes = {
    status: (code: number) => {
      statusCode = code;
      return mockRes;
    },
    json: (body: any) => {
      responseBody = body;
    }
  } as NextApiResponse;

  // Call the original APIRoute with our mock objects
  await APIRoute(mockReq, mockRes);
  
  // Return a standard Response object for the App Router
  return new Response(JSON.stringify(responseBody), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}