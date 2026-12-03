export async function onRequest() {
  return new Response(
    JSON.stringify({
      ok: true,
      status: "healthy",
      platform: "cloudflare-pages",
      timestamp: new Date().toISOString(),
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}
