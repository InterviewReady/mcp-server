# mcp-server

An MCP server for InterviewReady.

1. **GET ACTIONS**: Exposes APIs to fetch the most relevant content from InterviewReady including blogs, resources and course materials.
2. **UPDATE ACTIONS**: Allows adding notes to a user's notepad, setting google reminders for future classes, and tracking learning progress.

Please feel free to add / change capabilities of this repo.

If you have doubts, please post them in discussions. If there are any problems/issues, please create an issue.

Please self-review any PR before making a contribution.

The repo is open for change!

---

## Setup and run the server

1. Clone the repo
2. Run `pnpm install`
3. Run `pnpm run build`

---

## Environment Variables

Create a `.env` file in the project root:

```
BASE_URL=https://interviewready.io
API_URL=https://api.interviewready.io/api
```

These values must also be provided in the MCP client configuration.

---

## Setup with Claude Desktop

1. Edit the config file for claude desktop `claude_desktop_config.json`
2. Add the following to the config file:

```json
{
    "interviewready-mcp-server": {
            "command": "node",
            "args": [
                "{path-to-repo}/mcp-server/build/index.js"
            ]
        }
} 
```
---

## Setup with Cursor

1. Go to Cursor > Settings > Cursor Settings
2. Go to the `MCP` tab
3. Add the following to the config file:

```json
{
  "interviewready-mcp-server": {
    "command": "node",
    "args": [
      "{path-to-repo}/mcp-server/build/index.js"
    ],
    "env": {
      "BASE_URL": "https://interviewready.io",
      "API_URL": "https://api.interviewready.io/api"
    }
  }
}
```

4. Use in agent mode. For some reason, MCP is not working in Ask mode.

---

## Reminder Tools

* **create-reminder**: Set a reminder for an upcoming class or deadline.
* **get-reminders**: Fetch all reminders.

Use these tools from any MCP-compatible client (such as Cursor or Claude Desktop).

---

## Progress Tracking Tools

Track completion progress, study streaks and learning goals.

---

### `set-learning-goals`

Set weekly and monthly learning targets for a user.

#### Parameters

* `userId` — string
* `weekly` — number (optional)
* `monthly` — number (optional)

#### Example Output

```json
{
  "completed": [],
  "goals": { "weekly": 5, "monthly": 20 },
  "streakDays": 0
}
```

---

### `mark-content-completed`

Mark a piece of content (blog/resource/course) as completed.

#### Parameters

* `userId` — string
* `contentId` — string
* `type` — "blog" | "resource" | "course"

#### Example Output

```json
{
  "completed": [
    { "contentId": "blog-1", "type": "blog", "timestamp": 1767572472955 }
  ],
  "goals": { "weekly": 5, "monthly": 20 },
  "streakDays": 1,
  "lastActivityDate": "Mon Jan 05 2026"
}
```

---

### `get-progress`

Fetch a user's current learning progress.

#### Parameters

* `userId` — string

#### Example Output

```json
{
  "completed": [
    { "contentId": "blog-1", "type": "blog", "timestamp": 1767572472955 }
  ],
  "goals": { "weekly": 5, "monthly": 20 },
  "streakDays": 1,
  "lastActivityDate": "Mon Jan 05 2026"
}
```

---