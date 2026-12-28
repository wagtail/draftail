import express from "express";
import puppeteer from "puppeteer";
import { once } from "node:events";

let server;
beforeAll(async () => {
  server = express()
    .use(express.static("storybook-static"))
    .listen(0, "127.0.0.1");
  await once(server, "listening");
  global.ROOT = `http://127.0.0.1:${server.address().port}/iframe.html`;
  if (!process.env.BOMBADIL) global.BROWSER = await puppeteer.launch();
});
afterAll(async () => {
  await global.BROWSER?.close();
  server.close();
});
