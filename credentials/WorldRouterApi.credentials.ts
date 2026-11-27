import type {
	ICredentialDataDecryptedObject,
	ICredentialTestRequest,
	ICredentialType,
	IHttpRequestOptions,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class WorldRouterApi implements ICredentialType {
	name = 'worldRouterApi';

	displayName = 'WorldRouter API';

	documentationUrl = 'https://www.worldrouter.ai/docs/quickstart';

	icon: Icon = {
		light: 'file:../icons/worldrouter.svg',
		dark: 'file:../icons/worldrouter.dark.svg',
	};

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Create a key at https://www.worldrouter.ai/dashboard/api-keys',
		},
		{
			displayName: 'Base URL',
			name: 'url',
			type: 'string',
			default: 'https://inference-api.worldrouter.ai/v1',
			description: 'The WorldRouter OpenAI-compatible API endpoint',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials?.url}}',
			url: '/models',
		},
	};

	async authenticate(
		credentials: ICredentialDataDecryptedObject,
		requestOptions: IHttpRequestOptions,
	): Promise<IHttpRequestOptions> {
		requestOptions.headers ??= {};

		requestOptions.headers['Authorization'] = `Bearer ${credentials.apiKey}`;

		return requestOptions;
	}
}
