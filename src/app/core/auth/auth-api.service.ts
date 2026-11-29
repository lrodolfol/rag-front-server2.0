import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ConfirmationLink } from '../../features/email-confirmation/models/confirmation-link';
import { EmailConfirmationResponseDataDto } from '../../features/email-confirmation/models/email-confirmation-response-data.dto';
import { LoginRequestDto } from '../../features/login/models/login-request.dto';
import { LoginResponseDataDto } from '../../features/login/models/login-response-data.dto';
import { RegisterRequestDto } from '../../features/register/models/register-request.dto';
import { RegisterResponseDataDto } from '../../features/register/models/register-response-data.dto';
import { ApiResponseDto } from '../api/api-response.dto';
import { API_BASE_URL } from '../config/api-base-url.token';
import { AUTH_API_URL } from '../config/auth-api-url.token';
import { PUBLIC_REQUEST } from './public-request.context';

/**
 * Único ponto HTTP do serviço de autenticação (cadastro, login e confirmação de e-mail).
 * Erros são propagados sem tratamento.
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(AUTH_API_URL);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  register(request: RegisterRequestDto): Observable<ApiResponseDto<RegisterResponseDataDto>> {
    return this.http.post<ApiResponseDto<RegisterResponseDataDto>>(
      `${this.baseUrl}/register`,
      request,
    );
  }

  login(request: LoginRequestDto): Observable<ApiResponseDto<LoginResponseDataDto>> {
    return this.http.post<ApiResponseDto<LoginResponseDataDto>>(`${this.baseUrl}/login`, request);
  }

  confirmEmail(
    link: ConfirmationLink,
  ): Observable<ApiResponseDto<EmailConfirmationResponseDataDto>> {
    const clientSegment = encodeURIComponent(link.clientIdentificationHash);
    const keySegment = encodeURIComponent(link.keyHash);
    return this.http.get<ApiResponseDto<EmailConfirmationResponseDataDto>>(
      `${this.apiBaseUrl}/client/${clientSegment}/confirmation-register/${keySegment}`,
      { context: new HttpContext().set(PUBLIC_REQUEST, true) },
    );
  }
}
