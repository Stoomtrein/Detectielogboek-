export default async (_req, context) => {
  context.cookies.delete("auth", { path: "/" });
  return Response.redirect("/login", 302);
};
