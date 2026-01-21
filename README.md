# Mopidy MCP Server

A Node.js MCP (Model Context Protocol) server for controlling a Mopidy music server instance.

## Features

- Implements MCP server with `@modelcontextprotocol/sdk`
- Exposes MCP tools for Mopidy control (e.g., get playback state)
- Communicates with Mopidy's HTTP JSON-RPC endpoint (`http://localhost:6680/mopidy/rpc`)
- Uses standard input/output (stdio) transport for MCP communication

## Development

Build the project with:

```bash
npm run build
```

## Usage

```json
{
  "mcpServers": {
    ...
    "mopidy-mcp": {
      "command": "node",
      "args": ["/<path-to-project>/mopidy-mcp/build/index.js"],
      "env": {}
    }
  }
}
```

## License

MIT License. See the LICENSE file for details.
