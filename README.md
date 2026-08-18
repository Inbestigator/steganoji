# Steganoji

A lightweight way to persist data between serverless interaction executions is to store it steganographically in the message itself.

Steganoji compresses and encodes text (such as JSON) into custom emoji names. This allows a surprisingly large amount of data to be embedded in a single emoji while using only one message component.

```ts
import { createMessage } from "@dressed/react";
import steganoji from "steganoji";

const data = { user: "John Doe", score: 123 };

createMessage("<CHANNEL_ID>", steganoji(JSON.stringify(data), "<EMOJI_ID>"));
// { "components": [{ "type": 10, "content": "<:1qSLXsQLSho8ztojM_ImwSoYWmYlFKvl7trjft0xPLUyQ24:<EMOJI_ID>>" }], flags: 32768 }
```

The encoded data is stored in the emoji's name, allowing it to persist across otherwise stateless serverless interaction executions without requiring an external database or storage service.
