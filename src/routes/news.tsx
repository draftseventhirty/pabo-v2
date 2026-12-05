import { Hono } from "hono";
import { parseRssFeed } from "feedsmith";
import type { FC } from "hono/jsx";
import newsFeeds from "../newsfeeds.json";

const news = new Hono();

export default news;

const FeedList: FC = () => {
  return (
    <ul>
      {newsFeeds.map(([title, url]) => (
        <li key={url}>
          <a
            href={`/news/articles?feed=${url}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
};

news.get("/", (c) => {
  return c.render(
    <main>
      <FeedList />
    </main>,
    { pageTitle: "news" },
  );
});

news.get("/articles", async (c) => {
  const feedUrl = c.req.query("feed") ?? "nothing";
  const response = await fetch(feedUrl);
  const xml = await response.text();
  const feed = parseRssFeed(xml);

  return c.render(
    <main>
      <ul>
        {feed.items?.map((item) => (
          <li key={item.guid ?? item.link}>
            <a href={`/news/reader?url=${item.link}`}>
              {item.title ?? item.link}
            </a>
          </li>
        ))}
      </ul>
      <a href="/news">back to all feeds</a>
    </main>,
    { pageTitle: feed.title },
  );
});
