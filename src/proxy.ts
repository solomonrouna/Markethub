import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/convexAuth";

const privatePages = ["/finish-profile", "/edit-profile", "/business", "/create-store", "/edit-store", "/start-selling", "/start-shopping"];

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const isPrivate = privatePages.includes(request.nextUrl.pathname);
  if (isPrivate && !(await isAuthenticated())) {
    return nextjsProxyRedirect(request, "/login");
  }
});

export const config = {
  matcher: ["/((?!auth/|_next/static|_next/image|favicon.ico).*)"],
};