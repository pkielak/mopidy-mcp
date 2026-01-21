import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import axios from "axios";
async function callMopidyRpcMethod(method) {
    try {
        const url = "http://localhost:6680/mopidy/rpc";
        const body = {
            jsonrpc: "2.0",
            id: 1,
            method,
        };
        const response = await axios.post(url, body, {
            headers: { "Content-Type": "application/json" },
            timeout: 5000,
        });
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(response.data),
                },
            ],
        };
    }
    catch (err) {
        if (axios.isAxiosError(err)) {
            const axiosError = err;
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
const PlaybackGetStateRequestSchema = z.object({
    method: z.literal("playback_get_state"),
});
const mcpServer = new McpServer({
    name: "mopidy-node",
    version: "0.0.1",
}, {
    capabilities: {
        logging: {},
    },
});
mcpServer.registerTool("playback_get_state", {
    description: "Get the current playback state from Mopidy",
    inputSchema: PlaybackGetStateRequestSchema.shape,
}, async () => callMopidyRpcMethod("core.playback.get_state"));
async function main() {
    const transport = new StdioServerTransport();
    await mcpServer.connect(transport);
    console.log("Mopidy MCP server started");
}
try {
    await main();
}
catch (error) {
    console.error("Server error:", error);
    process.exit(1);
}
