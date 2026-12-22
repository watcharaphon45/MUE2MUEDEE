import { NumberComponent } from './number.component';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

describe('NumberComponent currency precision', () => {
  it('keeps an out-of-range value so its validation error can be shown', () => {
    const component = TestBed.createComponent(NumberComponent).componentInstance;
    component.min = 10;
    let formValue: number | null = null;
    component.registerOnChange((value: number | null) => formValue = value);
    const input = document.createElement('input');
    input.value = '0';
    component.onInput({ target: input } as unknown as Event);
    expect(formValue).toBe(0);
    expect(component.validate(new FormControl(formValue))).toEqual({ min: { min: 10, actual: 0 } });
  });

  it('keeps the form value and the two-decimal display consistent', () => {
    const component = TestBed.createComponent(NumberComponent).componentInstance;
    component.currency = true;
    let formValue: number | null = null;
    component.registerOnChange((value: number | null) => formValue = value);
    const input = document.createElement('input');
    input.value = '1,234.567';
    component.onInput({ target: input } as unknown as Event);
    component.onBlur();
    expect(formValue).toBe(1234.56);
    expect(component.displayValue).toBe('1,234.56');
  });

  it('preserves a trailing decimal point when writeValue receives the same number while focused', () => {
    const component = TestBed.createComponent(NumberComponent).componentInstance;
    component.currency = true;
    const input = document.createElement('input');
    input.value = '100.';
    component.onFocus({ target: input } as unknown as FocusEvent);
    component.onInput({ target: input } as unknown as Event);
    component.writeValue(100);
    expect(component.numericValue).toBe(100);
    expect(component.displayValue).toBe('100.');
  });

  it('updates with a raw unformatted value when writeValue clamps while focused', () => {
    const component = TestBed.createComponent(NumberComponent).componentInstance;
    component.currency = true;
    const input = document.createElement('input');
    input.value = '1500';
    component.onFocus({ target: input } as unknown as FocusEvent);
    component.onInput({ target: input } as unknown as Event);
    component.writeValue(1000);
    expect(component.numericValue).toBe(1000);
    expect(component.displayValue).toBe('1000');
  });

  it('selects the input value on focus when the numeric value is 0', () => {
    const component = TestBed.createComponent(NumberComponent).componentInstance;
    component.currency = true;
    component.writeValue(0);
    const input = document.createElement('input');
    input.value = '0.00';
    let selected = false;
    input.select = () => { selected = true; };
    component.onFocus({ target: input } as unknown as FocusEvent);
    expect(input.value).toBe('0');
    expect(selected).toBe(true);
  });

  it('updates the rendered DOM input immediately on programmatic writeValue', () => {
    const fixture = TestBed.createComponent(NumberComponent);
    fixture.componentInstance.currency = true;
    fixture.detectChanges();
    fixture.componentInstance.writeValue(500);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('500.00');
  });
});
