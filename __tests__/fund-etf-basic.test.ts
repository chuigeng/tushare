import { afterEach, expect, it, jest } from "@jest/globals";
import axios from "axios";
import TuShare from "../src";

afterEach(() => {
  jest.restoreAllMocks();
});

it("requests etflof separately from the investment channel", async () => {
  const post = jest.spyOn(axios, "post").mockResolvedValue({
    status: 200,
    data: {
      code: 0,
      data: {
        fields: ["ts_code", "etf_type", "etflof"],
        items: [
          ["510300.SH", "境内", "ETF"],
          ["501045.SH", "境内", "LOF"],
        ],
      },
    },
  });

  const tushare = new TuShare("test-token", 200);
  const rows = await tushare.fund.etfBasic({ list_status: "L" }, ["ts_code", "etf_type", "etflof"]);

  expect(post).toHaveBeenCalledWith(
    expect.any(String),
    expect.objectContaining({ api_name: "etf_basic", params: { list_status: "L" }, fields: "ts_code,etf_type,etflof" }),
    expect.any(Object),
  );
  expect(rows).toEqual([
    { ts_code: "510300.SH", etf_type: "境内", etflof: "ETF" },
    { ts_code: "501045.SH", etf_type: "境内", etflof: "LOF" },
  ]);
});

it("leaves etflof out of the default fields", async () => {
  const post = jest.spyOn(axios, "post").mockResolvedValue({
    status: 200,
    data: { code: 0, data: { fields: ["ts_code"], items: [["510300.SH"]] } },
  });

  const tushare = new TuShare("test-token", 200);
  const rows = await tushare.fund.etfBasic({ ts_code: "510300.SH" });

  expect(post.mock.calls[0][1]).toMatchObject({ fields: undefined });
  expect(rows[0]).not.toHaveProperty("etflof");
});
