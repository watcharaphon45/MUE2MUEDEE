import { HttpContextToken } from '@angular/common/http';

/** Marks background telemetry/tracking requests so global loading and toast interceptors ignore them. */
export const SILENT_HTTP_REQUEST = new HttpContextToken<boolean>(() => false);
