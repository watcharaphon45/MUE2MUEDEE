import { ChangeDetectorRef, Component, ElementRef, forwardRef, inject, Input, OnChanges, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator, Validators } from '@angular/forms';
import { FormField } from '../../forms/form-field';

@Component({
  selector: 'app-number',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './number.component.html',
  styleUrl: './number.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberComponent),
      multi: true
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NumberComponent),
      multi: true
    }
  ]
})
export class NumberComponent extends FormField implements ControlValueAccessor, Validator, OnChanges {
  /**
   * If true or passed as attribute `<app-number currency>`, formats as financial money (THB, decimals, commas).
   * If omitted, accepts strict integer / numeric input.
   */
  @Input() set currency(val: boolean | '' | string) {
    this._currency = val === '' || val === true || val === 'true';
  }
  get isCurrencyMode(): boolean {
    return this._currency;
  }
  private _currency: boolean = false;

  @Input() placeholder?: string;
  @Input() prefix: string = '฿';
  @Input() icon?: string;
  @Input() min?: number;
  @Input() max?: number;
  @Input() hint?: string;
  @Input() disabled: boolean = false;

  private readonly cdr = inject(ChangeDetectorRef);
  @ViewChild('inputEl') private inputEl?: ElementRef<HTMLInputElement>;

  numericValue: number | null = null;
  private readonly _displayValue = signal<string>('');
  get displayValue(): string {
    return this._displayValue();
  }
  set displayValue(value: string) {
    this._displayValue.set(value);
  }
  isFocused: boolean = false;

  onChange: (val: number | null) => void = () => {};
  onTouched: () => void = () => {};
  private onValidatorChange: () => void = () => {};

  validate(control: AbstractControl): ValidationErrors | null {
    const minError = this.min === undefined ? null : Validators.min(Number(this.min))(control);
    const maxError = this.max === undefined ? null : Validators.max(Number(this.max))(control);
    return minError || maxError;
  }

  registerOnValidatorChange(fn: () => void): void { this.onValidatorChange = fn; }
  ngOnChanges(): void { this.onValidatorChange(); }

  writeValue(val: any): void {
    if (val !== null && val !== undefined && !isNaN(Number(val))) {
      const next = Number(val);
      if (this.isFocused && this.numericValue === next) {
        return;
      }
      this.numericValue = next;
      this.displayValue = this.isFocused ? next.toString() : this.formatDisplay(next);
    } else {
      this.numericValue = null;
      this.displayValue = '';
    }
    if (this.inputEl) {
      this.inputEl.nativeElement.value = this.displayValue;
    }
    this.cdr.markForCheck();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let raw = input.value;

    if (this.isCurrencyMode) {
      // Allow numbers and one decimal point
      raw = raw.replace(/[^0-9.]/g, '');
      const parts = raw.split('.');
      if (parts.length > 1) {
        raw = parts[0] + '.' + parts.slice(1).join('').slice(0, 2);
      }
    } else {
      // Strictly digits
      raw = raw.replace(/[^0-9]/g, '');
    }

    this.displayValue = raw;
    if (input.value !== raw) {
      input.value = raw;
    }

    if (raw === '' || raw === '.') {
      this.numericValue = null;
    } else {
      this.numericValue = Number(raw);
    }

    this.onChange(this.numericValue);
  }

  onFocus(event?: FocusEvent): void {
    this.isFocused = true;
    if (this.numericValue !== null) {
      // Show unformatted raw value for easy editing
      this.displayValue = this.numericValue.toString();
      if (this.numericValue === 0) {
        const input = event?.target as HTMLInputElement | null;
        if (input) {
          input.value = this.displayValue;
          input.select?.();
        }
      }
    }
  }

  onBlur(): void {
    this.isFocused = false;
    this.onTouched();
    if (this.numericValue !== null) {
      this.displayValue = this.formatDisplay(this.numericValue);
    } else {
      this.displayValue = '';
    }
  }

  private formatDisplay(val: number): string {
    if (this.isCurrencyMode) {
      return val.toLocaleString('th-TH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    }
    return val.toLocaleString('th-TH');
  }
}
