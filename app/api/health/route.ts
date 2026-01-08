export async function GET() {
  return Response.json({
    status: "Online",
    data_sources: 4,
    api_latency_ms: Math.floor(Math.random() * 200) + 50,
    last_sync: new Date().toISOString(),
  })
}
