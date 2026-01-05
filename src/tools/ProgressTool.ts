import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { withError } from "../middleware/withError.js";

import {
  markCompleted,
  getProgress,
  setGoals
} from "../storage/progressStore.js";

export class ProgressTool {
  constructor(private readonly server: McpServer) {
    this.server = server;
    this.registerTools();
  }

  private registerTools() {

    // 1. mark completed
    this.server.tool(
      "mark-content-completed",
      "Mark a blog/resource/course as completed",
      {
        userId: z.string(),
        contentId: z.string(),
        type: z.enum(["blog", "resource", "course"])
      },
      withError(async ({ userId, contentId, type }) => {
        const data = markCompleted(userId, contentId, type);

        return {
          content: [
            { type: "text", text: JSON.stringify(data) }
          ]
        };
      })
    );

    // 2. get progress
    this.server.tool(
      "get-progress",
      "Get learning progress & streak",
      {
        userId: z.string(),
      },
      withError(async ({ userId }) => {
        const data = getProgress(userId);

        return {
          content: [
            { type: "text", text: JSON.stringify(data) }
          ]
        };
      })
    );

    // 3. set goals
    this.server.tool(
      "set-learning-goals",
      "Set weekly/monthly learning goals",
      {
        userId: z.string(),
        weekly: z.number().optional(),
        monthly: z.number().optional(),
      },
      withError(async ({ userId, weekly, monthly }) => {
        const data = setGoals(userId, { weekly, monthly });

        return {
          content: [
            { type: "text", text: JSON.stringify(data) }
          ]
        };
      })
    );
  }
}
