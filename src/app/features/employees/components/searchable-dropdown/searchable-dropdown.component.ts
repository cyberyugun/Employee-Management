import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  EventEmitter,
  OnDestroy,
  forwardRef,
  HostListener,
  inject,
  Input,
  Output,
  signal,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';

@Component({
  selector: 'app-searchable-dropdown',
  standalone: true,
  templateUrl: './searchable-dropdown.component.html',
  styleUrl: './searchable-dropdown.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableDropdownComponent),
      multi: true,
    },
  ],
})
export class SearchableDropdownComponent
  implements ControlValueAccessor, OnDestroy
{
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  private readonly optionItems = signal<readonly string[]>([]);

  @Input()
  set options(value: readonly string[]) {
    this.optionItems.set(value ?? []);
  }
  @Input() placeholder = 'Select an option';
  @Input() searchPlaceholder = 'Search options...';
  @Input() allowClear = false;
  @Input() clearLabel = 'Clear selection';
  @Input() emptyMessage = 'No matching options found.';
  @Input() invalid = false;
  @Input() panelMode: 'overlay' | 'inline' = 'overlay';

  @Output() readonly selectionChange = new EventEmitter<string>();

  readonly isOpen = signal(false);
  readonly searchQuery = signal('');
  readonly selectedValue = signal('');
  readonly isDisabled = signal(false);
  readonly opensAbove = signal(false);

  private positionFrame: number | null = null;
  private positionTimer: number | null = null;

  readonly selectedLabel = computed(() => {
    const value = this.selectedValue();
    return this.optionItems().find(option => option === value) ?? '';
  });

  readonly filteredOptions = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();

    if (!query) {
      return this.optionItems();
    }

    return this.optionItems().filter(option =>
      option.toLocaleLowerCase().includes(query),
    );
  });

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: string | null | undefined): void {
    this.selectedValue.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);

    if (isDisabled) {
      this.closeDropdown();
    }
  }

  toggleDropdown(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.isOpen()) {
      this.closeDropdown();
      return;
    }

    this.searchQuery.set('');
    this.opensAbove.set(false);
    this.isOpen.set(true);
    this.schedulePositionUpdate();
  }

  closeDropdown(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.opensAbove.set(false);
      this.cancelScheduledPositionUpdate();
      this.onTouched();
    }
  }

  updateSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
    this.schedulePositionUpdate();
  }

  selectOption(value: string): void {
    this.selectedValue.set(value);
    this.onChange(value);
    this.selectionChange.emit(value);
    this.closeDropdown();
    this.searchQuery.set('');
  }

  selectFirstMatch(event: KeyboardEvent): void {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();

    const firstOption = this.filteredOptions()[0];

    if (firstOption !== undefined) {
      this.selectOption(firstOption);
    } else if (this.allowClear && !this.searchQuery().trim()) {
      this.selectOption('');
    }
  }

  /**
   * Recalculates the panel direction after it has been rendered.
   * The panel opens above the trigger when it cannot fit below and
   * there is more usable room above the trigger.
   */
  updatePanelPosition(): void {
    if (
      !this.isOpen() ||
      this.panelMode === 'inline' ||
      typeof window === 'undefined'
    ) {
      this.opensAbove.set(false);
      return;
    }

    const root = this.elementRef.nativeElement;
    const trigger = root.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLElement | null;

    const panel = root.querySelector(
      '.searchable-dropdown__panel',
    ) as HTMLElement | null;

    if (!trigger || !panel) {
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const panelHeight = panel.getBoundingClientRect().height;
    const viewportHeight =
      window.visualViewport?.height || window.innerHeight;
    const safeSpace = 12;

    const spaceBelow = Math.max(
      0,
      viewportHeight - triggerRect.bottom - safeSpace,
    );
    const spaceAbove = Math.max(0, triggerRect.top - safeSpace);
    const shouldOpenAbove =
      panelHeight > spaceBelow && spaceAbove > spaceBelow;

    const availableSpace = shouldOpenAbove ? spaceAbove : spaceBelow;
    const optionsMaxHeight = Math.max(40, Math.min(220, availableSpace - 76));

    panel.style.setProperty(
      '--dropdown-options-max-height',
      `${optionsMaxHeight}px`,
    );
    panel.style.setProperty(
      '--dropdown-panel-max-height',
      `${Math.max(100, availableSpace)}px`,
    );

    this.opensAbove.set(shouldOpenAbove);
  }

  private schedulePositionUpdate(): void {
    if (!this.isOpen() || typeof window === 'undefined') {
      return;
    }

    this.cancelScheduledPositionUpdate();

    const update = (): void => {
      this.positionFrame = null;
      this.positionTimer = null;
      this.updatePanelPosition();
    };

    if (typeof window.requestAnimationFrame === 'function') {
      this.positionFrame = window.requestAnimationFrame(update);
      return;
    }

    // jsdom and some embedded browsers do not expose requestAnimationFrame.
    this.positionTimer = window.setTimeout(update, 0);
  }

  private cancelScheduledPositionUpdate(): void {
    if (typeof window === 'undefined') {
      return;
    }

    if (this.positionFrame !== null) {
      window.cancelAnimationFrame(this.positionFrame);
      this.positionFrame = null;
    }

    if (this.positionTimer !== null) {
      window.clearTimeout(this.positionTimer);
      this.positionTimer = null;
    }
  }

  ngOnDestroy(): void {
    this.cancelScheduledPositionUpdate();
  }

  @HostListener('window:resize')
  onViewportResize(): void {
    this.schedulePositionUpdate();
  }

  @HostListener('window:scroll')
  onViewportScroll(): void {
    this.schedulePositionUpdate();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target;

    if (
      target instanceof Node &&
      !this.elementRef.nativeElement.contains(target)
    ) {
      this.closeDropdown();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeDropdown();
  }
}
