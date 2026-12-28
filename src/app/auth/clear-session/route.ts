import { NextResponse } from "next/server";

// El navegador solo comparte esta cookie con la API si usan el mismo host.
export function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return new NextResponse(null, { status: 403 });
  }

  const response = new NextResponse(null, { status: 204 });
  response.cookies.delete("auth_token");
  return response;
}
