import type {
	ILoadOptionsFunctions,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	ISupplyDataFunctions,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { supplyModel } from '@n8n/ai-node-sdk';

const DEFAULT_BASE_URL = 'https://inference-api.worldrouter.ai/v1';

// WorldRouter's model list also includes image, video and embedding models, which a chat
// model node cannot use. The list has no task field, so they are recognised by their IDs.
const NON_CHAT_MARKERS = ['image', 'video', 'embedding', 'tts', 'whisper'];

type ModelOptions = {
	maxTokens?: number;
	temperature?: number;
	timeout?: number;
	topP?: number;
};

export class WorldRouterChatModel implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'WorldRouter Chat Model',
		name: 'worldRouterChatModel',
		icon: {
			light: 'file:../../icons/worldrouter.svg',
			dark: 'file:../../icons/worldrouter.dark.svg',
		},
		group: ['transform'],
		version: [1],
		subtitle: '={{$parameter["model"]}}',
		description: 'Use Claude, Gemini, GPT, DeepSeek and GLM models through WorldRouter',
		defaults: {
			name: 'WorldRouter Chat Model',
		},
		codex: {
			categories: ['AI'],
			subcategories: {
				AI: ['Language Models', 'Root Nodes'],
				'Language Models': ['Chat Models (Recommended)'],
			},
			resources: {
				primaryDocumentation: [
					{ url: 'https://github.com/Opgeek-1/n8n-nodes-worldrouter?tab=readme-ov-file' },
				],
			},
		},

		inputs: [],

		outputs: [NodeConnectionTypes.AiLanguageModel],
		outputNames: ['Model'],
		credentials: [
			{
				name: 'worldRouterApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Model Name or ID',
				name: 'model',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getModels' },
				default: 'claude-sonnet-5-5',
				description:
					'The model which will generate the completion. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
			},
			{
				displayName: 'Options',
				name: 'options',
				placeholder: 'Add Option',
				description: 'Additional options to add',
				type: 'collection',
				default: {},
				options: [
					{
						displayName: 'Maximum Number of Tokens',
						name: 'maxTokens',
						default: -1,
						description:
							'The maximum number of tokens to generate in the completion. Use -1 for the model default.',
						type: 'number',
					},
					{
						displayName: 'Sampling Temperature',
						name: 'temperature',
						default: 0.7,
						typeOptions: { maxValue: 2, minValue: 0, numberPrecision: 1 },
						description:
							'Controls randomness: Lowering results in less random completions. As the temperature approaches zero, the model will become deterministic and repetitive.',
						type: 'number',
					},
					{
						displayName: 'Timeout',
						name: 'timeout',
						default: 60000,
						description: 'Maximum amount of time a request is allowed to take in milliseconds',
						type: 'number',
					},
					{
						displayName: 'Top P',
						name: 'topP',
						default: 1,
						typeOptions: { maxValue: 1, minValue: 0, numberPrecision: 1 },
						description:
							'Controls diversity via nucleus sampling: 0.5 means half of all likelihood-weighted options are considered',
						type: 'number',
					},
				],
			},
		],
	};

	methods = {
		loadOptions: {
			async getModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const credentials = await this.getCredentials('worldRouterApi');
				const baseUrl = ((credentials.url as string) || DEFAULT_BASE_URL).replace(/\/+$/, '');
				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'worldRouterApi',
					{ method: 'GET', url: `${baseUrl}/models`, json: true },
				)) as { data?: Array<{ id?: unknown }> };

				return (response.data ?? [])
					.map((model) => model.id)
					.filter((id): id is string => typeof id === 'string' && id.length > 0)
					.filter((id) => !NON_CHAT_MARKERS.some((marker) => id.toLowerCase().includes(marker)))
					.sort()
					.map((id) => ({ name: id, value: id }));
			},
		},
	};

	async supplyData(this: ISupplyDataFunctions, itemIndex: number) {
		const credentials = await this.getCredentials('worldRouterApi');
		const modelName = this.getNodeParameter('model', itemIndex) as string;
		const options = this.getNodeParameter('options', itemIndex, {}) as ModelOptions;

		return supplyModel(this, {
			type: 'openai',
			baseUrl: ((credentials.url as string) || DEFAULT_BASE_URL).replace(/\/+$/, ''),
			apiKey: credentials.apiKey as string,
			model: modelName,
			// Identifies n8n traffic to WorldRouter, the same way OpenRouter-style gateways attribute apps.
			defaultHeaders: { 'X-Title': 'n8n' },
			maxTokens: options.maxTokens === undefined || options.maxTokens < 0 ? undefined : options.maxTokens,
			temperature: options.temperature,
			timeout: options.timeout,
			topP: options.topP,
		});
	}
}
