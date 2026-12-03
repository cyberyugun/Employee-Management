import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { SearchableDropdownComponent } from
  './searchable-dropdown.component';

describe('SearchableDropdownComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchableDropdownComponent],
    }).compileComponents();
  });

  it('should create the searchable dropdown', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should open the dropdown and display its search input', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.componentRef.setInput('options', ['Engineering', 'Finance']);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        'input[aria-label="Search dropdown options"]',
      ),
    ).not.toBeNull();
  });

  it('should filter options using the search query', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.componentRef.setInput('options', [
      'Engineering',
      'Finance',
      'Marketing',
    ]);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector(
      'input[aria-label="Search dropdown options"]',
    ) as HTMLInputElement;

    searchInput.value = 'fin';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll(
      '[role="option"]',
    ) as NodeListOf<HTMLElement>;

    expect(options.length).toBe(1);
    expect(options[0].textContent).toContain('Finance');
  });

  it('should write and display the selected value', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.componentRef.setInput('options', ['Engineering', 'Finance']);
    fixture.detectChanges();

    fixture.componentInstance.writeValue('Engineering');
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    expect(trigger.textContent).toContain('Engineering');
  });

  it('should propagate the exact selected string value', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.componentRef.setInput('options', ['Engineering', 'Finance']);
    fixture.detectChanges();

    const onChange = vi.fn<(value: string) => void>();
    fixture.componentInstance.registerOnChange(onChange);

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const optionButtons = fixture.nativeElement.querySelectorAll(
      '[role="option"]',
    ) as NodeListOf<HTMLButtonElement>;

    const financeOption = Array.from(optionButtons).find(
      option => option.textContent?.includes('Finance'),
    );

    expect(financeOption).toBeTruthy();
    financeOption?.click();
    fixture.detectChanges();

    expect(onChange).toHaveBeenCalledWith('Finance');
    expect(typeof onChange.mock.calls[0][0]).toBe('string');
  });

  it('should show the clear option when allowClear is enabled', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.componentRef.setInput('options', ['Engineering', 'Finance']);
    fixture.componentRef.setInput('allowClear', true);
    fixture.componentRef.setInput('clearLabel', 'All groups');
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const optionButtons = fixture.nativeElement.querySelectorAll(
      '[role="option"]',
    ) as NodeListOf<HTMLButtonElement>;

    const clearOption = Array.from(optionButtons).find(
      option => option.textContent?.includes('All groups'),
    );

    expect(clearOption).toBeTruthy();
  });

  it('should render the panel inline when inline mode is selected', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.componentRef.setInput('options', ['Engineering', 'Finance']);
    fixture.componentRef.setInput('panelMode', 'inline');
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        '.searchable-dropdown__panel--inline',
      ),
    ).not.toBeNull();
  });

  it('should open upwards when there is not enough room below', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.componentRef.setInput('options', [
      'Engineering',
      'Product Management',
      'UI/UX Design',
      'Human Resources',
      'Finance',
      'Marketing',
      'Sales',
      'Operations',
    ]);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector(
      '.searchable-dropdown__panel',
    ) as HTMLElement;

    const triggerRect = {
      x: 0, y: 600, top: 600, bottom: 640, left: 0, right: 240,
      width: 240, height: 40, toJSON: () => ({}),
    } as DOMRect;
    const panelRect = {
      x: 0, y: 0, top: 0, bottom: 280, left: 0, right: 240,
      width: 240, height: 280, toJSON: () => ({}),
    } as DOMRect;

    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(700);
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(triggerRect);
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(panelRect);

    fixture.componentInstance.updatePanelPosition();
    fixture.detectChanges();

    expect(panel.classList).toContain('searchable-dropdown__panel--above');
    expect(panel.style.getPropertyValue('--dropdown-options-max-height')).not.toBe('');
    fixture.componentInstance.closeDropdown();
  });

  it('should stay below when there is enough room in the viewport', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.componentRef.setInput('options', ['Engineering', 'Finance']);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector(
      '.searchable-dropdown__panel',
    ) as HTMLElement;

    const triggerRect = {
      x: 0, y: 100, top: 100, bottom: 140, left: 0, right: 240,
      width: 240, height: 40, toJSON: () => ({}),
    } as DOMRect;
    const panelRect = {
      x: 0, y: 0, top: 0, bottom: 160, left: 0, right: 240,
      width: 240, height: 160, toJSON: () => ({}),
    } as DOMRect;

    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(700);
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(triggerRect);
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(panelRect);

    fixture.componentInstance.updatePanelPosition();
    fixture.detectChanges();

    expect(panel.classList).not.toContain('searchable-dropdown__panel--above');
    fixture.componentInstance.closeDropdown();
  });

  it('should not open when disabled', () => {
    const fixture = TestBed.createComponent(SearchableDropdownComponent);
    fixture.detectChanges();

    fixture.componentInstance.setDisabledState(true);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    expect(trigger.disabled).toBe(true);

    trigger.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.isOpen()).toBe(false);
  });
});
