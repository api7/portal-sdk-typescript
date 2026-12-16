import { Client } from './generated/client/types.gen.js';
import {
  type AllLabels,
  type DeveloperPortalLabelResourceType,
  type ListDcrProviderScopesResponses,
  type ListDcrProvidersData,
  type ListDcrProvidersResponses,
  getPublicAccessSettings,
  listDcrProviderScopes,
  listDcrProviders,
  listLabels,
} from './generated/index.js';
import { transformResponse } from './utils.js';

export class DCRProviderAPI {
  constructor(private readonly client: Client) {}

  /**
   * List all DCR providers.
   * @returns The list of DCR providers.
   * @throws {APIError} If the API request fails or network error occurs.
   * @since 3.9.0
   */
  public async list(
    query?: ListDcrProvidersData['query'],
  ): Promise<ListDcrProvidersResponses['200']> {
    return transformResponse(
      await listDcrProviders({ client: this.client, query }),
    );
  }

  /**
   * List the scopes a DCR provider offers to a new credential.
   * Only supported for `http_bridge` DCR providers.
   * @param dcrProviderId The DCR provider ID.
   * @returns The list of scopes.
   * @throws {APIError} If the API request fails or network error occurs.
   * @since 3.10.13
   */
  public async listScopes(
    dcrProviderId: string,
  ): Promise<ListDcrProviderScopesResponses['200']> {
    return transformResponse(
      await listDcrProviderScopes({
        client: this.client,
        path: { dcr_provider_id: dcrProviderId },
      }),
    );
  }
}

export class SystemSettingAPI {
  constructor(private readonly client: Client) {}

  /**
   * Get public access settings.
   * @returns Whether the developer portal is publicly accessible.
   * @throws {APIError} If the API request fails or network error occurs.
   * @since 3.9.0
   */
  public async getPublicAccess(): Promise<boolean> {
    return transformResponse(
      await getPublicAccessSettings({ client: this.client }),
    ).portal_public_access as boolean;
  }
}

export class MiscellaneousAPI {
  constructor(private readonly client: Client) {}

  /**
   * Get list of labels for a given resource type.
   * @param type The resource type.
   * @returns The list of labels.
   * @throws {APIError} If the API request fails or network error occurs.
   * @since 3.9.0
   */
  public async listLabels(
    type: DeveloperPortalLabelResourceType,
  ): Promise<AllLabels> {
    return transformResponse(
      await listLabels({ client: this.client, path: { resource_type: type } }),
    );
  }
}
