import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    
    console.log("Analytics Payload:", data);

    const { error } = await supabase
      .from('visitors')
      .insert([
        {
          name: data.name || 'Guest',
          location: data.location || 'Unknown',
          device: data.device || 'Unknown',
          browser: data.browser || 'Unknown',
          os: data.os || 'Unknown',
          screen_resolution: data.screen || 'Unknown',
          path: data.path || '/',
          query_params: data.query || {}
        }
      ]);

    if (error) {
      console.error("Supabase Error:", error);
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    console.log("Analytics stored successfully");
    return new Response(JSON.stringify({ success: true }));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
