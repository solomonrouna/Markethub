import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/convexAuth";

const privatePages = ["/finish-profile", "/edit-profile", "/business", "/create-store", "/edit-store", "/start-selling", "/start-shopping", "/add-product"];
const privatePrefixes = ["/edit-product/"];
const authPages = ["/login", "/signup"];

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const path = request.nextUrl.pathname;
  const isPrivate =
    privatePages.includes(path) || privatePrefixes.some((prefix) => path.startsWith(prefix));
  const isAuthPage = authPages.includes(path);

  if (isPrivate && !(await isAuthenticated())) {
    return nextjsProxyRedirect(request, "/login");
  }
  if (isAuthPage && (await isAuthenticated())) {
    return nextjsProxyRedirect(request, "/");
  }
});

export const config = {
  matcher: ["/((?!auth/|_next/static|_next/image|favicon.ico).*)"],
};