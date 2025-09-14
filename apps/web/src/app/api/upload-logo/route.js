import { upload } from "@/app/api/utils/upload";

export async function POST(request) {
  try {
    const body = await request.json();
    const { url } = body;
    
    if (!url) {
      return Response.json({ error: "URL is required" }, { status: 400 });
    }

    const result = await upload({ url });
    
    if (result.error) {
      return Response.json({ error: result.error }, { status: 400 });
    }

    return Response.json({ 
      success: true, 
      uploadedUrl: result.url,
      mimeType: result.mimeType 
    });
  } catch (error) {
    console.error('Logo upload error:', error);
    return Response.json({ error: 'Failed to upload logo' }, { status: 500 });
  }
}