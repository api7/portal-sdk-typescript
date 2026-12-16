import { AxiosError, AxiosResponse } from 'axios';
import { type DcrBridgeErrorResponse } from './generated/index.js';

type ResponseNormal<TData> = AxiosResponse<TData> & { error: undefined };
type ResponseAbnormal<TError> = AxiosError<TError> & {
  data: undefined;
  error: TError;
};
type Response<TData, TError> = ResponseNormal<TData> | ResponseAbnormal<TError>;

type ErrorDetails = Pick<
  DcrBridgeErrorResponse,
  'error' | 'error_description' | 'errors'
>;

// The developer portal API carries its error text in `message`. The label
// and system settings endpoints still answer errors in the dashboard's
// `error_msg` shape.
type ErrorBody = Partial<DcrBridgeErrorResponse> & { error_msg?: string };

export class APIError extends Error {
  readonly #raw: AxiosError;

  /**
   * The RFC 7591 error code a DCR provider returned, passed through by the API.
   */
  public readonly error?: DcrBridgeErrorResponse['error'];
  /**
   * The error description a DCR provider returned, passed through by the API.
   */
  public readonly error_description?: DcrBridgeErrorResponse['error_description'];
  /**
   * The field-level errors a DCR provider returned, passed through by the API.
   */
  public readonly errors?: DcrBridgeErrorResponse['errors'];

  constructor(
    public override message: string,
    public status: number,
    public method: string,
    public url: string,
    raw: AxiosError,
    details?: ErrorDetails,
  ) {
    super(message);
    this.stack = undefined;
    this.#raw = raw;
    this.error = details?.error;
    this.error_description = details?.error_description;
    this.errors = details?.errors;
  }

  static fromAxiosError = <TError>(error: ResponseAbnormal<TError>) => {
    const body =
      typeof error.error === 'object' && error.error !== null
        ? (error.error as ErrorBody)
        : undefined;
    const errorMsg = body?.message || body?.error_msg;

    return new APIError(
      `Request failed: ${
        errorMsg
          ? errorMsg
          : error.status
            ? `with status code ${error.status}`
            : error.message
      }`,
      error.status ?? 0,
      error.config?.method?.toUpperCase() ?? '',
      error.config?.url ?? '',
      error,
      {
        error: body?.error,
        error_description: body?.error_description,
        errors: body?.errors,
      },
    );
  };

  /**
   * Check if the given error is an instance of APIError.
   * @param error The error to check.
   * @returns True if the error is an instance of APIError, false otherwise.
   */
  static isAPIError = (error: unknown): error is APIError =>
    error instanceof APIError;

  /**
   * Get the original raw Axios error.
   * @returns {AxiosError} The original Axios error.
   */
  public rawError(): AxiosError {
    return this.#raw;
  }
}

export const transformResponse = <TData, TError>(
  resp: Response<TData, TError>,
) => {
  if (resp.error || (resp.status && resp.status >= 400))
    throw APIError.fromAxiosError(resp as ResponseAbnormal<TError>);
  return resp.data as TData;
};
