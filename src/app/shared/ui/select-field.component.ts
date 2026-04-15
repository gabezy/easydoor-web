import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectFieldOption {
  value: number | string;
  label: string;
}

@Component({
  selector: 'app-select-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './select-field.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectFieldComponent),
      multi: true,
    },
  ],
})
export class SelectFieldComponent implements ControlValueAccessor {
  label = input.required<string>();
  placeholder = input('Selecione uma opcao');
  options = input<SelectFieldOption[]>([]);
  appearance = input<'light' | 'dark'>('light');
  valueType = input<'string' | 'number'>('string');

  protected value = '';
  protected disabled = false;

  private onChange: (value: number | string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: number | string | null): void {
    this.value = value === null || value === undefined ? '' : String(value);
  }

  registerOnChange(fn: (value: number | string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  protected handleChange(value: string): void {
    this.value = value;
    this.onChange(this.valueType() === 'number' ? Number(value) : value);
  }

  protected handleBlur(): void {
    this.onTouched();
  }
}
