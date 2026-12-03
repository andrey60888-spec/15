export async function onRequestPost({ request, env }: any) {
  try {
    const body = await request.json();
    return new Response(
      JSON.stringify({
        ok: true,
        count: body?.localTransactions?.length || 0,
        message: "Синхронизировано через Cloudflare Pages Edge",
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: err.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
