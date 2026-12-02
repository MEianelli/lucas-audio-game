import { NextApiRequest, NextApiResponse } from "next";
import { type User } from "@/types/types";
import { JSONParse } from "@/utils/json";
import { getRankData } from "@/lib/rankData";

async function Rank(req: NextApiRequest, res: NextApiResponse) {
  const { id }: User = JSONParse(req.body);

  const data = await getRankData(id);

  if (!data) {
    return res.status(200).json({ error: "no rank data", data: null });
  }

  res.status(200).json({ data });
}

export default Rank;
