import { redirect } from "next/navigation";

// /admin/posts was one list for articles, opinion and video. It is now three
// sections that mirror the public site; keep the old path working so a
// bookmark or an open tab lands somewhere sensible rather than on a 404.
export const instant = false;

export default function PostsRedirect() {
  redirect("/admin/articles");
}
