import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, finalize } from 'rxjs';
import { LoadingService } from '../loading/loading.service';
import { SILENT_HTTP_REQUEST } from '../http/http-context';

export const loadingInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.context.get(SILENT_HTTP_REQUEST)) {
    return next(request);
  }
  const loading = inject(LoadingService);
  return defer(() => {
    const finish = loading.begin();
    return defer(() => next(request)).pipe(finalize(finish));
  });
};
