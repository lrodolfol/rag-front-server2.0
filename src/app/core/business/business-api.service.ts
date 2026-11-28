import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponseDto } from '../api/api-response.dto';
import { API_BASE_URL } from '../config/api-base-url.token';
import { BusinessRequestDto } from './business-request.dto';
import {
  BusinessResponseDataDto,
  ClientBusinessResponseDataDto,
} from './business-response-data.dto';

/**
 * Único ponto HTTP do recurso de negócio (contracts/business-api.md da feature 006 e
 * contracts/business-registration-api.md). O cabeçalho `Authorization` é incluído pelo
 * `authTokenInterceptor`; erros são propagados sem tratamento e sem timeout (fica nos stores).
 */
@Injectable({ providedIn: 'root' })
export class BusinessApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getClientBusiness(clientId: number): Observable<ApiResponseDto<ClientBusinessResponseDataDto>> {
    return this.http.get<ApiResponseDto<ClientBusinessResponseDataDto>>(
      this.businessUrl(clientId),
    );
  }

  registerBusiness(
    clientId: number,
    request: BusinessRequestDto,
  ): Observable<ApiResponseDto<BusinessResponseDataDto>> {
    return this.http.post<ApiResponseDto<BusinessResponseDataDto>>(
      this.businessUrl(clientId),
      request,
    );
  }

  /**
   * Atualização do negócio do cliente (contracts/business-update-api.md da feature 010): mesmo corpo
   * do `POST`, sempre completo.
   */
  updateClientBusiness(
    clientId: number,
    request: BusinessRequestDto,
  ): Observable<ApiResponseDto<BusinessResponseDataDto>> {
    return this.http.put<ApiResponseDto<BusinessResponseDataDto>>(
      this.businessUrl(clientId),
      request,
    );
  }

  /** Exclusão do negócio do cliente (contracts/business-deletion-api.md da feature 009). Sem corpo. */
  deleteClientBusiness(clientId: number): Observable<ApiResponseDto<null>> {
    return this.http.delete<ApiResponseDto<null>>(this.businessUrl(clientId));
  }

  private businessUrl(clientId: number): string {
    return `${this.baseUrl}/${clientId}/business`;
  }
}
