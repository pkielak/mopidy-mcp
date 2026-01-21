import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import axios, { AxiosError } from "axios";

async function callMopidyRpcMethod(
  method: string,
  params?: object,
): Promise<CallToolResult> {
  try {
    const url = "http://localhost:6680/mopidy/rpc";
    const body: {
      jsonrpc: "2.0";
      id: number;
      method: string;
      params?: object;
    } = {
      jsonrpc: "2.0",
      id: 1,
      method,
    };
    if (params !== undefined) {
      body.params = params;
    }

    const response = await axios.post(url, body, {
      headers: { "Content-Type": "application/json" },
      timeout: 5000,
    });

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(response.data),
        },
      ],
    };
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const axiosError = err as AxiosError;
      const message = axiosError.response?.data
        ? JSON.stringify(axiosError.response?.data)
        : axiosError.message
          ? axiosError.message
          : "Unknown error while calling Mopidy RPC";
      console.error(`Error calling Mopidy RPC method ${method}:`, message);
      throw new Error(`Failed to call Mopidy RPC method ${method}: ${message}`);
    }
    const message = "Unknown error while calling Mopidy RPC";
    console.error(`Error calling Mopidy RPC method ${method}:`, message);
    throw new Error(`Failed to call Mopidy RPC method ${method}: ${message}`);
  }
}

const PlaybackPauseRequestSchema = z.object({
  method: z.literal("playback_pause"),
});

const PlaybackResumeRequestSchema = z.object({
  method: z.literal("playback_resume"),
});

const PlaybackGetCurrentTrackRequestSchema = z.object({
  method: z.literal("playback_get_current_track"),
});

const PlaybackNextRequestSchema = z.object({
  method: z.literal("playback_next"),
});

const PlaybackPreviousRequestSchema = z.object({
  method: z.literal("playback_previous"),
});

const MixerSetMuteRequestSchema = z.object({
  method: z.literal("mixer_set_mute"),
  params: z.object({
    mute: z.boolean(),
  }),
});

const MixerGetVolumeRequestSchema = z.object({
  method: z.literal("mixer_get_volume"),
});

const MixerSetVolumeRequestSchema = z.object({
  method: z.literal("mixer_set_volume"),
  params: z.object({
    volume: z.number(),
  }),
});

const mcpServer = new McpServer(
  {
    name: "mopidy-node",
    version: "0.0.1",
  },
  {
    capabilities: {
      logging: {},
    },
  },
);

mcpServer.registerTool(
  "playback_pause",
  {
    description: "Pause the current playback state in Mopidy",
    inputSchema: PlaybackPauseRequestSchema.shape,
  },
  async () => callMopidyRpcMethod("core.playback.pause"),
);

mcpServer.registerTool(
  "playback_resume",
  {
    description: "Resume the current playback state in Mopidy",
    inputSchema: PlaybackResumeRequestSchema.shape,
  },
  async () => callMopidyRpcMethod("core.playback.resume"),
);

mcpServer.registerTool(
  "playback_get_current_track",
  {
    description: "Get the current playing track in Mopidy",
    inputSchema: PlaybackGetCurrentTrackRequestSchema.shape,
  },
  async () => callMopidyRpcMethod("core.playback.get_current_track"),
);

mcpServer.registerTool(
  "playback_next",
  {
    description: "Skip to the next track in Mopidy",
    inputSchema: PlaybackNextRequestSchema.shape,
  },
  async () => callMopidyRpcMethod("core.playback.next"),
);

mcpServer.registerTool(
  "playback_previous",
  {
    description: "Skip to the previous track in Mopidy",
    inputSchema: PlaybackPreviousRequestSchema.shape,
  },
  async () => callMopidyRpcMethod("core.playback.previous"),
);

mcpServer.registerTool(
  "mixer_set_mute",
  {
    description: "Set the mute state of the mixer in Mopidy",
    inputSchema: MixerSetMuteRequestSchema.shape,
  },
  async ({ params }) => {
    return callMopidyRpcMethod("core.mixer.set_mute", params);
  },
);

mcpServer.registerTool(
  "mixer_get_volume",
  {
    description: "Get the current volume of the mixer in Mopidy",
    inputSchema: MixerGetVolumeRequestSchema.shape,
  },
  async () => callMopidyRpcMethod("core.mixer.get_volume"),
);

mcpServer.registerTool(
  "mixer_set_volume",
  {
    description: "Set the volume of the mixer in Mopidy",
    inputSchema: MixerSetVolumeRequestSchema.shape,
  },
  async ({ params }) => {
    return callMopidyRpcMethod("core.mixer.set_volume", params);
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await mcpServer.connect(transport);
  console.log("Mopidy MCP server started");
}

try {
  await main();
} catch (error) {
  console.error("Server error:", error);
  process.exit(1);
}
