# n8n-nodes-worldrouter

This is an n8n community node. It lets you use [WorldRouter](https://www.worldrouter.ai) models in your n8n AI workflows.

WorldRouter is an OpenAI-compatible API gateway that serves Claude, Gemini, GPT, DeepSeek and GLM models through one API key, billed per token.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

- [Installation](#installation)
- [Operations](#operations)
- [Credentials](#credentials)
- [Compatibility](#compatibility)
- [Usage](#usage)
- [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation and install `n8n-nodes-worldrouter`.

## Operations

The package provides one node:

- **WorldRouter Chat Model**: a chat model sub-node. Connect it to the **Model** input of an AI Agent, Basic LLM Chain, Question and Answer Chain or any other node that accepts a chat model.

Options:

- **Model**: loaded from your WorldRouter account. Image, video and embedding models are filtered out. Defaults to `claude-sonnet-5-5`.
- **Maximum Number of Tokens**, **Sampling Temperature**, **Top P** and **Timeout**.

Tool calling works with models that support it, so the node can drive an AI Agent with tools.

## Credentials

1. Create an API key at [worldrouter.ai/dashboard/api-keys](https://www.worldrouter.ai/dashboard/api-keys) and add credit to your account.
2. In n8n, create a **WorldRouter API** credential and paste the key.
3. Leave **Base URL** at `https://inference-api.worldrouter.ai/v1` unless you were given a different endpoint.

n8n checks the key against `GET /models` when you save the credential.

## Compatibility

Requires an n8n version that supports AI sub-nodes from community packages (`@n8n/ai-node-sdk`).

## Usage

1. Add an **AI Agent** node to a workflow.
2. Click the **Chat Model** input and choose **WorldRouter Chat Model**.
3. Select your WorldRouter credential and a model, for example `claude-sonnet-5-5`, `gemini-4-neon` or `deepseek-v4-flash`.
4. Run the workflow from the chat panel.

Requests include an `X-Title: n8n` header so WorldRouter can attribute traffic to n8n.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [WorldRouter quickstart](https://www.worldrouter.ai/docs/quickstart)
- [WorldRouter model catalog](https://www.worldrouter.ai/models)
- Source repository: https://github.com/Opgeek-1/n8n-nodes-worldrouter
- Contact: support@worldclaw.ai
