import { Hono } from "hono";
import { html, raw } from "hono/html";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";

const news = new Hono();

export default news;

export async function getArticle(url: string) {
  const response = await fetch(url);
  const html = await response.text();

  // parseHTML returns a standard DOM document compatible with Readability
  const { document } = parseHTML(html);
  document
    .querySelectorAll(
      "img, picture, source, svg, video, audio, iframe, object, embed, pre",
    )
    .forEach((el) => el.remove());

  // Optional: set base URL so relative links/images resolve properly
  const base = document.createElement("base");
  base.href = url;
  document.head.appendChild(base);

  const reader = new Readability(document);
  return reader.parse();
}

news.get("/", (c) => {
  const articleContent = c.req.query("article");
  return c.render(
    <div>
      <form method="post" action="/news/fetch">
        <input type="text" name="url"></input>
        <button>fetch</button>
      </form>
      {/*<article id="info">{articleContent ?? "article content appears here..."}</article>*/}
    </div>,
    { pageTitle: "news" },
  );
});

news.post("/fetch", async (c) => {
  const form = await c.req.parseBody();
  const url: string = form["url"].toString();

  if (url === "") {
    return c.redirect("/");
  }

  return c.redirect(
    `/news/reader?url=${encodeURIComponent(url)}`,
  );
});
